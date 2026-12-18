/* Aengchat Studio v20 */
(() => {
  'use strict';

  const B = window.StudioBridge;
  if (!B) return;

  const DEFAULT_CLEANER_SYMBOLS = [
    { symbol: '*', enabled: true },
    { symbol: '_', enabled: true },
    { symbol: '-', enabled: false },
    { symbol: '##', enabled: false },
    { symbol: '#', enabled: false },
    { symbol: '~', enabled: false },
    { symbol: '>', enabled: false },
    { symbol: '「」', enabled: false },
    { symbol: '『』', enabled: false },
    { symbol: '【】', enabled: false }
  ];

  const PAIRED_TOKENS = new Set(['「」', '『』', '【】', '()', '[]', '{}', '<>', '""', "''", '《》', '〈〉', '“”', '‘’']);

  let modalEl = null;
  let undoStack = [];

  function injectStyles() {
    if (document.getElementById('tool-cleaner-styles')) return;
    const style = document.createElement('style');
    style.id = 'tool-cleaner-styles';
    style.textContent = `
      .cl-modal-wide { max-width: 820px !important; }
      .cl-stats-bar {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        padding: 9px 11px;
        background: var(--surface-sub);
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        margin-bottom: 10px;
      }
      .cl-btn-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }
      .cl-sym-box {
        margin-top: 10px;
        padding: 10px 12px;
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        background: var(--surface-sub);
      }
      .cl-sym-chip-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
        margin-top: 7px;
      }
      .cl-sym-chip {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface);
        overflow: hidden;
        transition: border-color 0.12s, background 0.12s;
      }
      .cl-sym-chip.active {
        background: var(--primary);
        border-color: var(--primary);
      }
      .cl-sym-chip-btn {
        border: none;
        background: transparent;
        padding: 3px 6px 3px 10px;
        font-size: 12px;
        font-weight: 700;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        color: var(--text-sub);
        border-radius: 0;
      }
      .cl-sym-chip-btn:hover { background: var(--surface-hover); }
      .cl-sym-chip.active .cl-sym-chip-btn { color: var(--primary-contrast, #fff); }
      .cl-sym-chip.active .cl-sym-chip-btn:hover { background: transparent; opacity: 0.92; }
      .cl-sym-chip-del {
        border: none;
        background: transparent;
        padding: 3px 7px 3px 3px;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        border-radius: 0;
      }
      .cl-sym-chip-del:hover { color: var(--danger); background: transparent; }
      .cl-sym-chip.active .cl-sym-chip-del { color: var(--primary-contrast, #fff); opacity: 0.85; }
      .cl-sym-chip.active .cl-sym-chip-del:hover { opacity: 1; color: #fecaca; }
      .cl-sym-add {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .cl-sym-add input {
        width: 108px;
        padding: 4px 9px;
        font-size: 12px;
        border-radius: 999px;
      }
      .cl-replace-bar {
        display: grid;
        grid-template-columns: 1fr 1fr auto;
        gap: 8px;
        align-items: center;
      }
      .cl-rules-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin-top: 8px;
        max-height: 170px;
        overflow-y: auto;
      }
      .cl-rule-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 10px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface-sub);
        font-size: 12.5px;
      }
      .cl-rule-main {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        flex: 1;
        flex-wrap: wrap;
      }
      .cl-code-chip {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 5px;
        padding: 1px 6px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 12px;
      }
      @media (max-width: 640px) {
        .cl-replace-bar { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureRules() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.cleanerRules)) st.pluginData.cleanerRules = [];
    return st.pluginData.cleanerRules;
  }

  function ensureCustomSymbols() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.cleanerSymbols)) {
      st.pluginData.cleanerSymbols = DEFAULT_CLEANER_SYMBOLS.map((x) => ({ ...x }));
    }
    return st.pluginData.cleanerSymbols;
  }

  function escapeRegExp(str) {
    return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function stripSelectedSymbols(text, activeSymbols) {
    let out = String(text || '').replace(/\r\n/g, '\n');
    const ordered = [...activeSymbols].sort((a, b) => b.length - a.length);
    for (const sym of ordered) {
      if (!sym) continue;
      if (sym.length === 2 && PAIRED_TOKENS.has(sym)) {
        const openCh = sym[0];
        const closeCh = sym[1];
        out = out.split(openCh).join('');
        if (closeCh !== openCh) out = out.split(closeCh).join('');
        continue;
      }
      if (/^#+$/.test(sym)) {
        const reLine = new RegExp(`^[ \\t]*${escapeRegExp(sym)}[ \\t]*`, 'gm');
        out = out.replace(reLine, '');
        out = out.split(sym).join('');
        continue;
      }
      if (sym === '-' || sym === '>') {
        const reLine = new RegExp(`^[ \\t]*${escapeRegExp(sym)}[ \\t]+`, 'gm');
        out = out.replace(reLine, '');
        out = out.split(sym).join('');
        continue;
      }
      out = out.split(sym).join('');
    }
    return out;
  }

  function estimateTokens(text) {
    if (!text) return 0;
    const ko = (text.match(/[가-힣]/g) || []).length;
    const rest = text.length - ko;
    return Math.ceil(ko * 1.15 + rest * 0.35);
  }

  function pushUndo(text) {
    if (undoStack.length > 0 && undoStack[undoStack.length - 1] === text) return;
    undoStack.push(text);
    if (undoStack.length > 25) undoStack.shift();
    updateUndoBtn();
  }

  function updateUndoBtn() {
    if (!modalEl) return;
    const btn = modalEl.querySelector('#clUndoBtn');
    if (btn) btn.disabled = undoStack.length === 0;
  }

  function updateStats() {
    if (!modalEl) return;
    const text = modalEl.querySelector('#clTextInput').value || '';
    const withSpace = text.length;
    const noSpace = text.replace(/\s/g, '').length;
    const lines = text ? text.split('\n').length : 0;
    const bytes = new TextEncoder().encode(text).length;
    const tokens = estimateTokens(text);
    const forbidden = B.detectForbiddenSymbols(text);

    modalEl.querySelector('#clStatWithSpace').textContent = `공백포함 ${withSpace.toLocaleString()}자`;
    modalEl.querySelector('#clStatNoSpace').textContent = `공백제외 ${noSpace.toLocaleString()}자`;
    modalEl.querySelector('#clStatLines').textContent = `${lines.toLocaleString()}줄`;
    modalEl.querySelector('#clStatTokens').textContent = `~${tokens.toLocaleString()} tok`;
    modalEl.querySelector('#clStatBytes').textContent = `${bytes.toLocaleString()} B`;

    const symEl = modalEl.querySelector('#clStatSymbols');
    if (forbidden.length === 0) {
      symEl.className = 'badge ok';
      symEl.textContent = '✅ 금지기호 없음';
    } else {
      symEl.className = 'badge warn';
      symEl.textContent = `⚠️ ${forbidden.join(', ')}`;
    }
  }

  function renderSymbolChips() {
    if (!modalEl) return;
    const syms = ensureCustomSymbols();
    const row = modalEl.querySelector('#clSymChipRow');
    if (!row) return;
    const activeCount = syms.filter((s) => s.enabled).length;
    const runBtn = modalEl.querySelector('#clStripCustomSymBtn');
    if (runBtn) {
      runBtn.textContent = activeCount > 0 ? `✨ 선택 기호 제거 (${activeCount})` : '✨ 선택 기호 제거';
    }
    if (syms.length === 0) {
      row.innerHTML = '<span style="font-size:12px;color:var(--text-muted);">등록된 기호 칩이 없습니다. 오른쪽 입력칸에서 기호를 추가하거나 기본 기호를 복원하세요.</span>';
      return;
    }
    row.innerHTML = syms.map((item, idx) => `
      <div class="cl-sym-chip ${item.enabled ? 'active' : ''}">
        <button type="button" class="cl-sym-chip-btn" data-cl-sym-toggle="${idx}" title="클릭해 제거 대상 선택/해제">${B.escapeHtml(item.symbol)}</button>
        <button type="button" class="cl-sym-chip-del" data-cl-sym-del="${idx}" title="'${B.escapeHtml(item.symbol)}' 기호 칩 삭제">×</button>
      </div>
    `).join('');
  }

  function renderRules() {
    if (!modalEl) return;
    const rules = ensureRules();
    const listEl = modalEl.querySelector('#clRulesList');
    if (rules.length === 0) {
      listEl.innerHTML = '<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:10px;">자주 치환하는 AI 말버릇이나 오타를 위에서 [+ 규칙 저장]으로 등록해 두면 버튼 하나로 한꺼번에 정리됩니다.</div>';
      return;
    }
    listEl.innerHTML = rules.map((r) => `
      <div class="cl-rule-item">
        <div class="cl-rule-main">
          <input type="checkbox" data-cl-rule-toggle="${r.id}" ${r.enabled !== false ? 'checked' : ''} style="width:auto;margin:0;accent-color:var(--primary);" />
          <span class="cl-code-chip">${B.escapeHtml(r.find)}</span>
          <span style="color:var(--text-muted);">→</span>
          <span class="cl-code-chip">${r.replace ? B.escapeHtml(r.replace) : '(삭제)'}</span>
          ${r.regex ? '<span class="badge">정규식</span>' : ''}
        </div>
        <button type="button" class="btn-xs btn-danger-soft" data-cl-rule-del="${r.id}">삭제</button>
      </div>
    `).join('');
  }

  function applyTransform(fn, successMsg) {
    const box = modalEl.querySelector('#clTextInput');
    const prev = box.value;
    if (!prev.trim()) return B.showToast('정리할 텍스트가 비어 있습니다.', 'error');
    const next = fn(prev);
    if (next === prev) {
      B.showToast('변경할 항목이 없습니다.');
      return;
    }
    pushUndo(prev);
    box.value = next;
    updateStats();
    B.showToast(successMsg, 'success');
  }

  function createModal() {
    if (modalEl) return;
    injectStyles();
    modalEl = document.createElement('div');
    modalEl.id = 'cleanerToolModal';
    modalEl.className = 'modal-overlay plugin-modal-overlay hidden';
    modalEl.innerHTML = `
      <div class="modal cl-modal-wide">
        <div class="modal-header">
          <h3 class="modal-title">🧹 앵챗 텍스트 클리너 &amp; 글자 수/토큰 계산기</h3>
          <button id="clCloseBtn" type="button" class="icon-btn" style="font-size:16px;">✕</button>
        </div>
        <div class="modal-body">
          <!-- Stats -->
          <div class="cl-stats-bar">
            <span id="clStatWithSpace" class="badge">공백포함 0자</span>
            <span id="clStatNoSpace" class="badge">공백제외 0자</span>
            <span id="clStatLines" class="badge">0줄</span>
            <span id="clStatTokens" class="badge ok">~0 tok</span>
            <span id="clStatBytes" class="badge">0 B</span>
            <span id="clStatSymbols" class="badge ok">✅ 금지기호 없음</span>
          </div>

          <!-- Quick Import / Control Bar -->
          <div class="field-header" style="margin-bottom:8px;">
            <div class="cl-btn-row">
              <button id="clPullStep2Btn" type="button" class="btn-xs">📥 STEP 2 불러오기</button>
              <button id="clPullStep3Btn" type="button" class="btn-xs">📥 STEP 3 불러오기</button>
              <button id="clPushStep3Btn" type="button" class="btn-xs btn-soft" title="정리된 텍스트를 STEP 3 결과창에 바로 적용">📤 STEP 3에 적용</button>
            </div>
            <div class="cl-btn-row">
              <button type="button" class="btn-xs" data-expand-target="clTextInput">↕️ 넓게 보기</button>
              <button id="clUndoBtn" type="button" class="btn-xs btn-warn-soft" disabled>↩️ 직전 복구</button>
              <button id="clClearBtn" type="button" class="btn-xs">비우기</button>
              <button id="clCopyBtn" type="button" class="btn-xs btn-success">📋 복사</button>
            </div>
          </div>

          <textarea id="clTextInput" rows="10" placeholder="채팅 로그, 유저노트, 페르소나 등 정리하거나 글자 수를 잴 텍스트를 여기에 붙여넣으세요."></textarea>

          <!-- One-Click Cleaning Actions -->
          <div class="cl-btn-row" style="margin-top:10px;">
            <button id="clCleanForbiddenBtn" type="button" class="btn-sm btn-primary">🧹 금지 기호 일괄 세탁</button>
            <button id="clStripOocBtn" type="button" class="btn-sm">💬 OOC 지시문 제거</button>
            <button id="clTrimSpacesBtn" type="button" class="btn-sm">📏 빈 줄·여백 정리</button>
            <button id="clTrimPeriodBtn" type="button" class="btn-sm">🔹 줄 끝 마침표 제거</button>
          </div>

          <!-- Custom Symbol Picker & Remover -->
          <div class="cl-sym-box">
            <div class="field-header" style="margin-bottom:0;">
              <span class="field-label" style="font-size:12.5px;">✨ 커스텀 기호 선택 제거 <span style="font-weight:500;color:var(--text-muted);font-size:11.5px;">(클릭해 켜고 끄기 · 클라우드 동기화)</span></span>
              <div class="cl-btn-row">
                <button id="clResetSymBtn" type="button" class="btn-xs" title="기본 기호 칩(*, _, -, ##, #, ~, >, 「」, 『』, 【】) 복원">↩️ 기본 기호</button>
                <button id="clClearSymSelBtn" type="button" class="btn-xs">선택 해제</button>
                <button id="clStripCustomSymBtn" type="button" class="btn-xs btn-soft">✨ 선택 기호 제거</button>
              </div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:6px;">
              <div id="clSymChipRow" class="cl-sym-chip-row" style="margin-top:0;flex:1;"></div>
              <div class="cl-sym-add">
                <input id="clNewSymInput" type="text" placeholder="기호 추가" maxlength="10" />
                <button id="clAddSymBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
              </div>
            </div>
          </div>

          <hr style="border:none;border-top:1px solid var(--border);margin:14px 0 12px;" />

          <!-- Find & Replace -->
          <div class="field-header">
            <span class="field-label">🔁 반복 말버릇 · 단어 일괄 치환</span>
            <label style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;cursor:pointer;">
              <input id="clRegexChk" type="checkbox" style="width:auto;margin:0;" />
              <span>정규식(Regex) 사용</span>
            </label>
          </div>

          <div class="cl-replace-bar">
            <input id="clFindInput" type="text" placeholder="찾을 단어 (예: 미묘한 침묵)" />
            <input id="clReplaceInput" type="text" placeholder="바꿀 단어 (비우면 삭제)" />
            <div class="cl-btn-row">
              <button id="clRunReplaceBtn" type="button" class="btn-sm btn-soft">바꾸기</button>
              <button id="clSaveRuleBtn" type="button" class="btn-sm">+ 규칙 저장</button>
            </div>
          </div>

          <div class="field-header" style="margin-top:12px;">
            <span style="font-size:12.5px;font-weight:700;color:var(--text-sub);">저장된 내 치환 규칙 (클라우드 동기화)</span>
            <button id="clApplyAllRulesBtn" type="button" class="btn-xs btn-primary">⚡ 체크된 규칙 전체 일괄 적용</button>
          </div>
          <div id="clRulesList" class="cl-rules-list"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modalEl);

    /* Event Bindings */
    modalEl.addEventListener('click', (e) => {
      if (e.target === modalEl) modalEl.classList.add('hidden');
    });
    modalEl.querySelector('#clCloseBtn').addEventListener('click', () => modalEl.classList.add('hidden'));

    const textBox = modalEl.querySelector('#clTextInput');
    textBox.addEventListener('input', updateStats);

    modalEl.querySelector('#clPullStep2Btn').addEventListener('click', () => {
      const src = document.getElementById('currentNoteInput')?.value || '';
      if (!src.trim()) return B.showToast('STEP 2 유저노트가 비어 있습니다.', 'error');
      if (textBox.value) pushUndo(textBox.value);
      textBox.value = src;
      updateStats();
      B.showToast('STEP 2 유저노트를 불러왔습니다.');
    });

    modalEl.querySelector('#clPullStep3Btn').addEventListener('click', () => {
      const src = document.getElementById('resultNoteInput')?.value || '';
      if (!src.trim()) return B.showToast('STEP 3 결과창이 비어 있습니다.', 'error');
      if (textBox.value) pushUndo(textBox.value);
      textBox.value = src;
      updateStats();
      B.showToast('STEP 3 결과를 불러왔습니다.');
    });

    modalEl.querySelector('#clPushStep3Btn').addEventListener('click', () => {
      if (!textBox.value.trim()) return B.showToast('STEP 3에 적용할 내용이 비어 있습니다.', 'error');
      if (typeof B.applyToStep3 === 'function') {
        B.applyToStep3(textBox.value);
      } else {
        const dst = document.getElementById('resultNoteInput');
        if (dst) {
          dst.value = textBox.value;
          dst.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
      modalEl.classList.add('hidden');
      B.showToast('정리된 텍스트를 STEP 3 결과창에 적용했습니다!', 'success');
    });

    modalEl.querySelector('#clUndoBtn').addEventListener('click', () => {
      if (undoStack.length === 0) return;
      textBox.value = undoStack.pop();
      updateUndoBtn();
      updateStats();
      B.showToast('직전 상태로 복구했습니다.');
    });

    modalEl.querySelector('#clClearBtn').addEventListener('click', () => {
      if (textBox.value) pushUndo(textBox.value);
      textBox.value = '';
      updateStats();
    });

    modalEl.querySelector('#clCopyBtn').addEventListener('click', async () => {
      if (!textBox.value.trim()) return B.showToast('복사할 내용이 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(textBox.value);
      B.showToast(ok ? '정리된 텍스트를 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    // One-click cleaning buttons
    modalEl.querySelector('#clCleanForbiddenBtn').addEventListener('click', () => {
      applyTransform((t) => B.cleanForbiddenSymbols(t), '금지 기호와 마침표를 일괄 세탁했습니다!');
    });

    const stripOocBlocksFlexible = (text) => {
      const src = String(text || '');
      const startRe = /(\[|\()\s*OOC(?:\s*[:：]|\s+)/gi;
      let out = '';
      let lastPos = 0;
      let m;
      while ((m = startRe.exec(src)) !== null) {
        if (m.index < lastPos) continue;
        const openCh = m[1];
        const closeCh = openCh === '[' ? ']' : ')';
        let depth = 0;
        let endIdx = -1;
        for (let i = m.index; i < src.length; i++) {
          if (src[i] === openCh) depth += 1;
          else if (src[i] === closeCh) {
            depth -= 1;
            if (depth === 0) {
              endIdx = i + 1;
              break;
            }
          }
        }
        if (endIdx !== -1) {
          out += src.slice(lastPos, m.index);
          lastPos = endIdx;
          startRe.lastIndex = endIdx;
        }
      }
      out += src.slice(lastPos);
      return out.replace(/\n{3,}/g, '\n\n').trim();
    };

    modalEl.querySelector('#clStripOocBtn').addEventListener('click', () => {
      applyTransform(stripOocBlocksFlexible, 'OOC 지시문 블록을 제거했습니다!');
    });

    modalEl.querySelector('#clTrimSpacesBtn').addEventListener('click', () => {
      applyTransform((t) => t
        .replace(/\r\n/g, '\n')
        .split('\n')
        .map((line) => line.replace(/[ \t]{2,}/g, ' ').trim())
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim(), '연속 공백과 빈 줄을 깔끔하게 정리했습니다!');
    });

    modalEl.querySelector('#clTrimPeriodBtn').addEventListener('click', () => {
      applyTransform((t) => t
        .split('\n')
        .map((line) => line.replace(/[ \t]+$/g, '').replace(/([^.\d])\.$/, '$1'))
        .join('\n'), '각 줄 끝 마침표를 제거했습니다!');
    });

    // Custom symbol chips events
    modalEl.querySelector('#clSymChipRow').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-cl-sym-del]');
      if (delBtn) {
        e.stopPropagation();
        const idx = parseInt(delBtn.dataset.clSymDel, 10);
        const syms = ensureCustomSymbols();
        if (idx >= 0 && idx < syms.length) {
          const removed = syms.splice(idx, 1)[0];
          B.saveState(false, 'immediate');
          renderSymbolChips();
          B.showToast(`'${removed.symbol}' 기호 칩을 삭제했습니다.`);
        }
        return;
      }
      const togBtn = e.target.closest('[data-cl-sym-toggle]');
      if (togBtn) {
        const idx = parseInt(togBtn.dataset.clSymToggle, 10);
        const syms = ensureCustomSymbols();
        if (idx >= 0 && idx < syms.length) {
          syms[idx].enabled = !syms[idx].enabled;
          B.saveState(false, 'immediate');
          renderSymbolChips();
        }
      }
    });

    const addCustomSym = () => {
      const inp = modalEl.querySelector('#clNewSymInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 기호를 입력해 주세요. (예: ★, (), •)', 'error');
      const syms = ensureCustomSymbols();
      const existing = syms.find((s) => s.symbol === val);
      if (existing) {
        existing.enabled = true;
        inp.value = '';
        B.saveState(false, 'immediate');
        renderSymbolChips();
        return B.showToast(`'${val}' 기호가 이미 있어 선택 상태로 켰습니다.`);
      }
      syms.push({ symbol: val, enabled: true });
      inp.value = '';
      B.saveState(false, 'immediate');
      renderSymbolChips();
      B.showToast(`'${val}' 기호 칩을 추가했습니다!`, 'success');
    };

    modalEl.querySelector('#clAddSymBtn').addEventListener('click', addCustomSym);
    modalEl.querySelector('#clNewSymInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addCustomSym();
    });

    modalEl.querySelector('#clClearSymSelBtn').addEventListener('click', () => {
      ensureCustomSymbols().forEach((s) => { s.enabled = false; });
      B.saveState(false, 'immediate');
      renderSymbolChips();
    });

    modalEl.querySelector('#clResetSymBtn').addEventListener('click', () => {
      const syms = ensureCustomSymbols();
      DEFAULT_CLEANER_SYMBOLS.forEach((def) => {
        if (!syms.some((s) => s.symbol === def.symbol)) {
          syms.push({ ...def });
        }
      });
      B.saveState(false, 'immediate');
      renderSymbolChips();
      B.showToast('기본 기호 칩을 복원했습니다.');
    });

    modalEl.querySelector('#clStripCustomSymBtn').addEventListener('click', () => {
      const active = ensureCustomSymbols().filter((s) => s.enabled).map((s) => s.symbol);
      if (active.length === 0) return B.showToast('먼저 제거할 기호 칩을 하나 이상 클릭해 선택해 주세요.', 'error');
      applyTransform(
        (t) => stripSelectedSymbols(t, active),
        `선택한 기호(${active.join(' ')})를 깔끔하게 제거했습니다!`
      );
    });

    // Single Find & Replace
    modalEl.querySelector('#clRunReplaceBtn').addEventListener('click', () => {
      const find = modalEl.querySelector('#clFindInput').value;
      const rep = modalEl.querySelector('#clReplaceInput').value;
      const isRegex = modalEl.querySelector('#clRegexChk').checked;
      if (!find) return B.showToast('찾을 단어를 입력해 주세요.', 'error');

      try {
        const pattern = isRegex ? new RegExp(find, 'g') : null;
        applyTransform((t) => (isRegex ? t.replace(pattern, rep) : t.split(find).join(rep)), '치환을 완료했습니다!');
      } catch (err) {
        B.showToast(`정규식 오류: ${err.message}`, 'error');
      }
    });

    // Save custom rule
    modalEl.querySelector('#clSaveRuleBtn').addEventListener('click', () => {
      const find = modalEl.querySelector('#clFindInput').value;
      const replace = modalEl.querySelector('#clReplaceInput').value;
      const regex = modalEl.querySelector('#clRegexChk').checked;
      if (!find) return B.showToast('저장할 [찾을 단어]를 먼저 입력해 주세요.', 'error');

      if (regex) {
        try { new RegExp(find, 'g'); } catch (err) { return B.showToast(`정규식 오류: ${err.message}`, 'error'); }
      }
      const rules = ensureRules();
      rules.push({ id: B.uid('cr'), find, replace, regex, enabled: true });
      B.saveState(false, 'immediate');
      renderRules();
      modalEl.querySelector('#clFindInput').value = '';
      modalEl.querySelector('#clReplaceInput').value = '';
      B.showToast('치환 규칙을 저장했습니다!', 'success');
    });

    // Rules list delegation
    modalEl.querySelector('#clRulesList').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-cl-rule-del]');
      if (delBtn) {
        const id = delBtn.dataset.clRuleDel;
        B.getState().pluginData.cleanerRules = ensureRules().filter((r) => r.id !== id);
        B.saveState(false, 'immediate');
        renderRules();
      }
    });

    modalEl.querySelector('#clRulesList').addEventListener('change', (e) => {
      const chk = e.target.closest('[data-cl-rule-toggle]');
      if (chk) {
        const rule = ensureRules().find((r) => r.id === chk.dataset.clRuleToggle);
        if (rule) {
          rule.enabled = chk.checked;
          B.saveState(false, 'immediate');
        }
      }
    });

    // Apply all enabled rules
    modalEl.querySelector('#clApplyAllRulesBtn').addEventListener('click', () => {
      const rules = ensureRules().filter((r) => r.enabled !== false);
      if (rules.length === 0) return B.showToast('적용할 활성화된 치환 규칙이 없습니다.', 'error');
      applyTransform((t) => {
        let out = t;
        for (const r of rules) {
          try {
            if (r.regex) out = out.replace(new RegExp(r.find, 'g'), r.replace || '');
            else out = out.split(r.find).join(r.replace || '');
          } catch {}
        }
        return out;
      }, `치환 규칙 ${rules.length}개를 일괄 적용했습니다!`);
    });
  }

  window.addEventListener('studio-archive-updated', () => {
    if (modalEl) {
      renderSymbolChips();
      renderRules();
    }
  });

  function openCleanerModal() {
    createModal();
    renderSymbolChips();
    renderRules();
    updateStats();
    modalEl.classList.remove('hidden');
  }

  /* ---------- Register Topbar Tool Button ---------- */
  B.registerTopTool({
    id: 'openCleanerToolBtn',
    label: '🧹 클리너',
    title: '앵챗 텍스트 클리너 & 글자 수/토큰 계산기',
    onClick: openCleanerModal
  });
})();
