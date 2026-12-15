(() => {
  'use strict';

  const B = window.StudioBridge;
  if (!B) return;

  const DEFAULT_SITE_CATEGORIES = ['주력', '가끔', '대기'];

  let siteFilter = 'all';
  let siteCatFilter = '전체';
  let siteSearch = '';
  let editingSiteId = null;
  let rootEl = null;

  function ensureSiteData() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.siteList)) st.pluginData.siteList = [];
    if (!Array.isArray(st.pluginData.siteCategories)) {
      st.pluginData.siteCategories = [...DEFAULT_SITE_CATEGORIES];
    }
    return st.pluginData;
  }

  function ensureSiteList() {
    return ensureSiteData().siteList;
  }

  function ensureSiteCategories() {
    return ensureSiteData().siteCategories;
  }

  function populateSiteCatSelect(selectEl, cats, selectedValue = '') {
    if (!selectEl) return;
    const opts = ['미분류', ...cats.filter((c) => c !== '미분류')];
    if (selectedValue && !opts.includes(selectedValue)) opts.push(selectedValue);
    selectEl.innerHTML = opts.map((c) => `<option value="${B.escapeHtml(c)}">${c === '미분류' ? '분류: 미분류' : B.escapeHtml(c)}</option>`).join('');
    selectEl.value = selectedValue && opts.includes(selectedValue) ? selectedValue : '미분류';
  }

  function injectStyles() {
    if (document.getElementById('tab-sites-styles')) return;
    const style = document.createElement('style');
    style.id = 'tab-sites-styles';
    style.textContent = `
      .st-wrap { width: 100%; }
      .st-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      .st-card {
        border: 1px solid var(--border);
        border-radius: 11px;
        background: var(--surface-sub);
        padding: 11px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .st-card.keep { border-left: 3.5px solid var(--success, #16a34a); }
      .st-card.no { border-left: 3.5px solid var(--danger, #dc2626); }
      .st-card.unknown { border-left: 3.5px solid var(--warn, #d97706); }
      .st-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .st-badges {
        display: flex;
        gap: 5px;
        flex-wrap: wrap;
        align-items: center;
      }
      .st-note {
        font-size: 12px;
        color: var(--text-sub);
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 7px;
        padding: 6px 8px;
        word-break: break-word;
      }
      .st-chip-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }
      .st-cat-row {
        display: flex;
        gap: 6px;
        align-items: center;
        flex-wrap: wrap;
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px dashed var(--border);
      }
      .st-cat-chip {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface-sub);
        overflow: hidden;
        transition: border-color 0.12s, background 0.12s;
      }
      .st-cat-chip.active {
        background: var(--primary);
        border-color: var(--primary);
      }
      .st-cat-chip-btn {
        border: none;
        background: transparent;
        padding: 3px 6px 3px 9px;
        font-size: 12px;
        font-weight: 700;
        color: var(--text-sub);
        border-radius: 0;
      }
      .st-cat-chip-btn:hover { background: var(--surface-hover); }
      .st-cat-chip.active .st-cat-chip-btn { color: var(--primary-contrast, #fff); }
      .st-cat-chip.active .st-cat-chip-btn:hover { background: transparent; opacity: 0.92; }
      .st-cat-chip-del {
        border: none;
        background: transparent;
        padding: 3px 7px 3px 3px;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        border-radius: 0;
      }
      .st-cat-chip-del:hover { color: var(--danger); background: transparent; }
      .st-cat-chip.active .st-cat-chip-del { color: var(--primary-contrast, #fff); opacity: 0.85; }
      .st-cat-chip.active .st-cat-chip-del:hover { opacity: 1; color: #fecaca; }
      .st-cat-add {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .st-cat-add input {
        width: 116px;
        padding: 4px 9px;
        font-size: 12px;
        border-radius: 999px;
      }
      .st-empty {
        text-align: center;
        color: var(--text-muted);
        padding: 28px 12px;
        font-size: 13px;
        border: 1px dashed var(--border-strong);
        border-radius: 10px;
        grid-column: 1 / -1;
      }
    `;
    document.head.appendChild(style);
  }

  function keepBadgeHtml(kp) {
    if (kp === 'keep') return '<span class="badge ok">원본 ⭕</span>';
    if (kp === 'no') return '<span class="badge danger">원본 ❌</span>';
    return '<span class="badge warn">미확인</span>';
  }

  function renderSkeleton(panelEl) {
    rootEl = panelEl;
    panelEl.innerHTML = `
      <div class="st-wrap">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">SITES</span>
              <div>
                <h2 class="step-title">AI 채팅 사이트 관리</h2>
                <p class="step-desc">페르소나 원본 유지 여부(⭕/❌), 출첵 유무, 커스텀 분류와 플랫폼별 수정 주의사항을 한눈에 확인합니다. (전 작품 공용 · 동기화)</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="stToggleFormBtn" type="button" class="btn-primary btn-sm">+ 새 사이트 추가</button>
              <button id="stImportArchiveBtn" type="button" class="btn-soft btn-sm">📥 노션 JSON 가져오기</button>
              <button id="stExportArchiveBtn" type="button" class="btn-sm">📤 보관함 백업</button>
            </div>
          </div>

          <div id="stFormBox" class="hidden" style="padding:14px;margin-bottom:14px;border:1px solid var(--primary-border);border-radius:11px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:10px;">
              <span id="stFormTitle" class="field-label">➕ 새 사이트 등록</span>
              <button id="stCancelFormBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 155px 145px 1fr;gap:8px;margin-bottom:8px;">
              <input id="stNameInput" type="text" placeholder="사이트 이름 (예: 멜팅, 티팟, 블룸)" />
              <select id="stKeepInput">
                <option value="keep">페르소나 원본 ⭕</option>
                <option value="no">페르소나 원본 ❌</option>
                <option value="unknown">원본 유지 미확인</option>
              </select>
              <select id="stCatInput"></select>
              <input id="stUrlInput" type="url" placeholder="바로가기 URL (선택 · https://...)" />
            </div>
            <input id="stNoteInput" type="text" placeholder="수정 주의사항 / 메모 (예: 현재에서 수정, 글로벌 저장 금지, 팝업 뜸)" />
            <div class="action-row" style="margin-top:8px;">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;">
                <input id="stNoCheckinInput" type="checkbox" style="width:auto;" />
                <span>출석체크 없는 사이트</span>
              </label>
              <div style="flex:1;"></div>
              <button id="stSaveBtn" type="button" class="btn-primary btn-sm">💾 저장</button>
            </div>
          </div>

          <!-- Row 1: Persona Keep Status Filter & Search -->
          <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div id="stFilterBar" class="st-chip-row"></div>
            <input id="stSearchInput" type="text" placeholder="🔍 사이트 이름, 메모 검색..." style="max-width:240px;padding:6px 10px;font-size:13px;" />
          </div>

          <!-- Row 2: Custom Site Categories (Add / Delete -> 미분류) -->
          <div class="st-cat-row">
            <span style="font-size:12px;font-weight:700;color:var(--text-muted);">내 분류:</span>
            <div id="stCatFilterBar" class="st-chip-row"></div>
            <div class="st-cat-add">
              <input id="stNewCatInput" type="text" placeholder="분류 추가" maxlength="20" />
              <button id="stAddCatBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
            </div>
          </div>

          <div id="stGrid" class="st-grid"></div>
        </section>
      </div>
    `;
  }

  function renderSites() {
    if (!rootEl) return;
    const list = ensureSiteList();
    const cats = ensureSiteCategories();
    const catSet = new Set(cats);

    const catSelect = rootEl.querySelector('#stCatInput');
    populateSiteCatSelect(catSelect, cats, catSelect ? catSelect.value : '미분류');

    const cntAll = list.length;
    const cntKeep = list.filter((x) => x.keepPersona === 'keep').length;
    const cntNo = list.filter((x) => x.keepPersona === 'no').length;
    const cntUnk = list.filter((x) => x.keepPersona !== 'keep' && x.keepPersona !== 'no').length;
    const cntNoChk = list.filter((x) => Boolean(x.noCheckin)).length;

    const filters = [
      { id: 'all', label: `전체 (${cntAll})` },
      { id: 'keep', label: `원본 ⭕ (${cntKeep})` },
      { id: 'no', label: `원본 ❌ (${cntNo})` },
      { id: 'unknown', label: `미확인 (${cntUnk})` },
      { id: 'noCheckin', label: `출첵 없음 (${cntNoChk})` }
    ];

    rootEl.querySelector('#stFilterBar').innerHTML = filters.map((f) => `
      <button type="button" class="btn-xs ${siteFilter === f.id ? 'btn-primary' : ''}" data-st-filter="${f.id}">${f.label}</button>
    `).join('');

    // Custom Category Filter Row
    const uncatCount = list.filter((x) => !x.category || !catSet.has(x.category)).length;
    if (siteCatFilter !== '전체' && siteCatFilter !== '미분류' && !catSet.has(siteCatFilter)) {
      siteCatFilter = '전체';
    }
    if (siteCatFilter === '미분류' && uncatCount === 0) {
      siteCatFilter = '전체';
    }

    let catHtml = `<button type="button" class="btn-xs ${siteCatFilter === '전체' ? 'btn-primary' : ''}" data-st-cat="전체">전체 (${list.length})</button>`;
    catHtml += cats.map((cat) => {
      const count = list.filter((x) => x.category === cat).length;
      const active = siteCatFilter === cat;
      return `
        <div class="st-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="st-cat-chip-btn" data-st-cat="${B.escapeHtml(cat)}">${B.escapeHtml(cat)} (${count})</button>
          <button type="button" class="st-cat-chip-del" data-st-del-cat="${B.escapeHtml(cat)}" title="'${B.escapeHtml(cat)}' 분류 삭제">×</button>
        </div>
      `;
    }).join('');
    if (uncatCount > 0) {
      catHtml += `<button type="button" class="btn-xs ${siteCatFilter === '미분류' ? 'btn-primary' : ''}" data-st-cat="미분류">미분류 (${uncatCount})</button>`;
    }
    rootEl.querySelector('#stCatFilterBar').innerHTML = catHtml;

    const q = siteSearch.trim().toLowerCase();
    const filtered = list.filter((item) => {
      if (siteFilter === 'keep' && item.keepPersona !== 'keep') return false;
      if (siteFilter === 'no' && item.keepPersona !== 'no') return false;
      if (siteFilter === 'unknown' && (item.keepPersona === 'keep' || item.keepPersona === 'no')) return false;
      if (siteFilter === 'noCheckin' && !item.noCheckin) return false;
      if (siteCatFilter === '미분류' && item.category && catSet.has(item.category)) return false;
      if (siteCatFilter !== '전체' && siteCatFilter !== '미분류' && item.category !== siteCatFilter) return false;
      if (q && !`${item.name} ${item.note || ''} ${item.category || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const grid = rootEl.querySelector('#stGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="st-empty">표시할 사이트가 없습니다.<br>[📥 노션 JSON 가져오기]로 28개 사이트를 한 번에 불러오거나 [+ 새 사이트 추가]로 등록해 보세요.</div>';
      return;
    }

    grid.innerHTML = filtered.map((item) => {
      const kpClass = item.keepPersona === 'keep' ? 'keep' : item.keepPersona === 'no' ? 'no' : 'unknown';
      const safeUrl = (item.url || '').trim();
      const validUrl = /^https?:\/\//i.test(safeUrl) ? safeUrl : '';
      const hasCustomCat = item.category && item.category !== '미분류' && catSet.has(item.category);
      return `
        <div class="st-card ${kpClass}">
          <div class="st-head">
            <strong style="font-size:14px;">${B.escapeHtml(item.name)}</strong>
            <div style="display:flex;gap:3px;">
              ${validUrl ? `<a class="btn-xs btn-soft" href="${B.escapeHtml(validUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">↗ 열기</a>` : ''}
              <button type="button" class="icon-btn" data-st-action="edit" data-site-id="${item.id}" title="수정">✏️</button>
              <button type="button" class="icon-btn danger" data-st-action="delete" data-site-id="${item.id}" title="삭제">🗑️</button>
            </div>
          </div>
          <div class="st-badges">
            ${keepBadgeHtml(item.keepPersona)}
            ${hasCustomCat ? `<span class="badge">${B.escapeHtml(item.category)}</span>` : ''}
            ${item.noCheckin ? '<span class="badge">출첵 없음</span>' : ''}
          </div>
          ${item.note ? `<div class="st-note">${B.escapeHtml(item.note)}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  function bindEvents() {
    window.addEventListener('studio-archive-updated', () => renderSites());

    const openForm = (item = null) => {
      const box = rootEl.querySelector('#stFormBox');
      const cats = ensureSiteCategories();
      editingSiteId = item ? item.id : null;
      rootEl.querySelector('#stFormTitle').textContent = item ? '✏️ 사이트 정보 수정' : '➕ 새 사이트 등록';
      rootEl.querySelector('#stNameInput').value = item ? item.name : '';
      rootEl.querySelector('#stKeepInput').value = item ? (item.keepPersona || 'unknown') : 'keep';
      const defaultCat = item
        ? (item.category || '미분류')
        : (siteCatFilter !== '전체' && siteCatFilter !== '미분류' && cats.includes(siteCatFilter) ? siteCatFilter : '미분류');
      populateSiteCatSelect(rootEl.querySelector('#stCatInput'), cats, defaultCat);
      rootEl.querySelector('#stUrlInput').value = item ? (item.url || '') : '';
      rootEl.querySelector('#stNoteInput').value = item ? (item.note || '') : '';
      rootEl.querySelector('#stNoCheckinInput').checked = Boolean(item && item.noCheckin);
      box.classList.remove('hidden');
      rootEl.querySelector('#stNameInput').focus();
    };

    rootEl.querySelector('#stToggleFormBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#stFormBox');
      if (!box.classList.contains('hidden') && !editingSiteId) {
        box.classList.add('hidden');
      } else {
        openForm(null);
      }
    });

    rootEl.querySelector('#stCancelFormBtn').addEventListener('click', () => {
      editingSiteId = null;
      rootEl.querySelector('#stFormBox').classList.add('hidden');
    });

    rootEl.querySelector('#stSaveBtn').addEventListener('click', () => {
      const name = rootEl.querySelector('#stNameInput').value.trim();
      const keepPersona = rootEl.querySelector('#stKeepInput').value;
      const category = rootEl.querySelector('#stCatInput').value || '미분류';
      const url = rootEl.querySelector('#stUrlInput').value.trim();
      const note = rootEl.querySelector('#stNoteInput').value.trim();
      const noCheckin = rootEl.querySelector('#stNoCheckinInput').checked;
      if (!name) return B.showToast('사이트 이름을 입력해 주세요.', 'error');

      const list = ensureSiteList();
      if (editingSiteId) {
        const target = list.find((x) => x.id === editingSiteId);
        if (target) {
          target.name = name;
          target.keepPersona = keepPersona;
          target.category = category === '미분류' ? '' : category;
          target.url = url;
          target.note = note;
          target.noCheckin = noCheckin;
        }
        B.showToast(`"${name}" 정보를 수정했습니다.`, 'success');
      } else {
        list.unshift({ id: B.uid('site'), name, keepPersona, category: category === '미분류' ? '' : category, noCheckin, note, url });
        B.showToast(`"${name}" 사이트를 추가했습니다!`, 'success');
      }
      editingSiteId = null;
      rootEl.querySelector('#stFormBox').classList.add('hidden');
      B.saveState(false, 'immediate');
      renderSites();
    });

    rootEl.querySelector('#stFilterBar').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-st-filter]');
      if (!btn) return;
      siteFilter = btn.dataset.stFilter;
      renderSites();
    });

    const addSiteCategory = () => {
      const inp = rootEl.querySelector('#stNewCatInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 분류 이름을 입력해 주세요.', 'error');
      if (val === '전체' || val === '미분류') return B.showToast(`"${val}"은 예약된 이름입니다.`, 'error');
      const cats = ensureSiteCategories();
      if (cats.includes(val)) return B.showToast(`"${val}" 분류가 이미 있습니다.`, 'error');
      cats.push(val);
      inp.value = '';
      B.saveState(false, 'immediate');
      renderSites();
      B.showToast(`"${val}" 분류를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#stAddCatBtn').addEventListener('click', addSiteCategory);
    rootEl.querySelector('#stNewCatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addSiteCategory();
    });

    rootEl.querySelector('#stCatFilterBar').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-st-del-cat]');
      if (delBtn) {
        e.stopPropagation();
        const cat = delBtn.dataset.stDelCat;
        const list = ensureSiteList();
        const usedCount = list.filter((x) => x.category === cat).length;
        if (usedCount > 0) {
          const ok = await B.showConfirm(
            `"${cat}" 분류를 삭제할까요?\n(이 분류에 들어있던 사이트 ${usedCount}개는 지워지지 않고 '미분류'로 이동됩니다.)`,
            { title: '분류 삭제', okText: '삭제', danger: true }
          );
          if (!ok) return;
          list.forEach((x) => { if (x.category === cat) x.category = ''; });
        }
        ensureSiteData().siteCategories = ensureSiteCategories().filter((c) => c !== cat);
        if (siteCatFilter === cat) siteCatFilter = '전체';
        B.saveState(false, 'immediate');
        renderSites();
        B.showToast(`"${cat}" 분류를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-st-cat]');
      if (!btn) return;
      siteCatFilter = btn.dataset.stCat;
      renderSites();
    });

    rootEl.querySelector('#stSearchInput').addEventListener('input', (e) => {
      siteSearch = e.target.value;
      renderSites();
    });

    rootEl.querySelector('#stGrid').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-st-action]');
      if (!btn) return;
      const list = ensureSiteList();
      const item = list.find((x) => x.id === btn.dataset.siteId);
      if (!item) return;
      if (btn.dataset.stAction === 'edit') {
        openForm(item);
      } else if (btn.dataset.stAction === 'delete') {
        const ok = await B.showConfirm(`"${item.name}" 사이트를 목록에서 삭제할까요?`, { title: '사이트 삭제', okText: '삭제', danger: true });
        if (!ok) return;
        B.getState().pluginData.siteList = list.filter((x) => x.id !== item.id);
        B.saveState(false, 'immediate');
        renderSites();
        B.showToast('삭제했습니다.');
      }
    });

    rootEl.querySelector('#stImportArchiveBtn').addEventListener('click', () => {
      if (window.StudioArchiveIO) {
        window.StudioArchiveIO.promptImportArchiveJson(() => renderSites());
      } else {
        B.showToast('tab-persona.js가 먼저 로드되어야 합니다.', 'error');
      }
    });

    rootEl.querySelector('#stExportArchiveBtn').addEventListener('click', () => {
      if (window.StudioArchiveIO) {
        window.StudioArchiveIO.exportArchiveJson();
      }
    });
  }

  B.registerTab({
    id: 'sites',
    label: '🌐 사이트 관리',
    mount(panelEl) {
      injectStyles();
      renderSkeleton(panelEl);
      bindEvents();
      renderSites();
    },
    onActivate() {
      renderSites();
    },
    onWorkChange() {
      renderSites();
    },
    onStateReload() {
      renderSites();
    }
  });
})();
