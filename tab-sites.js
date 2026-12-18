/* Aengchat Studio v20 */
(() => {
  'use strict';

  const B = window.StudioBridge;
  if (!B) return;

  const DEFAULT_SITE_CATEGORIES = ['주력', '가끔', '대기'];
  const DEFAULT_SITE_STATUS_TAGS = ['원본 ⭕', '원본 ❌', '미확인', '출첵 없음'];

  let siteTagFilter = '전체';
  let siteCatFilter = '전체';
  let siteSearch = '';
  let editingSiteId = null;
  let siteSelectMode = false;
  let siteSortMode = false;
  const selectedSiteIds = new Set();
  let rootEl = null;

  function migrateSiteTagsIfNeeded(item) {
    if (!item || typeof item !== 'object') return [];
    if (Array.isArray(item.tags)) {
      item.tags = [...new Set(item.tags.map((t) => String(t || '').trim()).filter(Boolean))];
      return item.tags;
    }
    const tags = [];
    if (item.keepPersona === 'keep') tags.push('원본 ⭕');
    else if (item.keepPersona === 'no') tags.push('원본 ❌');
    else tags.push('미확인');
    if (item.noCheckin) tags.push('출첵 없음');
    item.tags = tags;
    return item.tags;
  }

  function ensureSiteData() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.siteList)) st.pluginData.siteList = [];
    if (!Array.isArray(st.pluginData.siteCategories)) {
      st.pluginData.siteCategories = [...DEFAULT_SITE_CATEGORIES];
    }
    if (!Array.isArray(st.pluginData.siteStatusTags)) {
      st.pluginData.siteStatusTags = [...DEFAULT_SITE_STATUS_TAGS];
    }
    st.pluginData.siteList.forEach(migrateSiteTagsIfNeeded);
    return st.pluginData;
  }

  function ensureSiteList() {
    return ensureSiteData().siteList;
  }

  function ensureSiteCategories() {
    return ensureSiteData().siteCategories;
  }

  function ensureSiteStatusTags() {
    return ensureSiteData().siteStatusTags;
  }

  function populateSiteCatSelect(selectEl, cats, selectedValue = '') {
    if (!selectEl) return;
    const opts = ['미분류', ...cats.filter((c) => c !== '미분류')];
    if (selectedValue && !opts.includes(selectedValue)) opts.push(selectedValue);
    selectEl.innerHTML = opts.map((c) => `<option value="${B.escapeHtml(c)}">${c === '미분류' ? '분류: 미분류' : B.escapeHtml(c)}</option>`).join('');
    selectEl.value = selectedValue && opts.includes(selectedValue) ? selectedValue : '미분류';
  }

  function tagBadgeHtml(tag) {
    if (/원본\s*⭕|⭕/.test(tag)) return `<span class="badge ok">${B.escapeHtml(tag)}</span>`;
    if (/원본\s*❌|❌/.test(tag)) return `<span class="badge danger">${B.escapeHtml(tag)}</span>`;
    if (tag === '미확인') return `<span class="badge warn">${B.escapeHtml(tag)}</span>`;
    return `<span class="badge">${B.escapeHtml(tag)}</span>`;
  }

  function normalizeSiteUrl(raw) {
    const s = String(raw || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(s)) return `https://${s}`;
    return '';
  }

  function cardAccentClass(tags) {
    if (tags.some((t) => /원본\s*⭕/.test(t))) return 'keep';
    if (tags.some((t) => /원본\s*❌/.test(t))) return 'no';
    if (tags.includes('미확인')) return 'unknown';
    return 'custom';
  }

  function injectStyles() {
    if (document.getElementById('tab-sites-styles')) return;
    const style = document.createElement('style');
    style.id = 'tab-sites-styles';
    style.textContent = `
      .st-wrap { width: 100%; }
      .st-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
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
      .st-card.keep { border-left: 3.5px solid var(--success); }
      .st-card.no { border-left: 3.5px solid var(--danger); }
      .st-card.unknown { border-left: 3.5px solid var(--warn); }
      .st-card.custom { border-left: 3.5px solid var(--primary); }
      .st-card.selectable { cursor: pointer; }
      .st-card.selected {
        border-color: var(--primary);
        background: var(--primary-soft);
        box-shadow: 0 0 0 1.5px var(--primary-border);
      }
      .st-bulk-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 10px;
        padding: 9px 12px;
        border-radius: 10px;
        background: var(--primary-soft);
        border: 1px solid var(--primary-border);
      }
      .st-bulk-group {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .st-bulk-bar select {
        width: auto;
        min-width: 115px;
        padding: 4px 8px;
        font-size: 12px;
        height: 28px;
      }
      .st-card-chk {
        width: 16px;
        height: 16px;
        margin: 0;
        accent-color: var(--primary);
        cursor: pointer;
        flex-shrink: 0;
      }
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
      .st-cat-chip-move {
        border: none;
        background: transparent;
        padding: 3px 4px;
        font-size: 10px;
        font-weight: 700;
        color: var(--text-muted);
        border-radius: 0;
      }
      .st-cat-chip-move:hover:not(:disabled) { color: var(--primary); background: transparent; }
      .st-cat-chip.active .st-cat-chip-move { color: var(--primary-contrast, #fff); opacity: 0.85; }
      .st-cat-chip.active .st-cat-chip-move:hover:not(:disabled) { opacity: 1; }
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
      .st-tag-check {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 4px 10px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface);
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        user-select: none;
        transition: border-color 0.12s, background 0.12s, color 0.12s;
      }
      .st-tag-check:hover { background: var(--surface-hover); }
      .st-tag-check.checked {
        background: var(--primary-soft);
        border-color: var(--primary-border);
        color: var(--primary);
      }
      .st-tag-check input { width: auto; margin: 0; accent-color: var(--primary); }
      .st-form-grid {
        display: grid;
        grid-template-columns: 1fr 160px 1fr;
        gap: 8px;
        margin-bottom: 8px;
      }
      @media (max-width: 720px) {
        .st-form-grid { grid-template-columns: 1fr; }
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

  function renderFormTagPills(selectedTags = []) {
    if (!rootEl) return;
    const allTags = ensureSiteStatusTags();
    const selSet = new Set(selectedTags);
    const extraSelected = selectedTags.filter((t) => !allTags.includes(t));
    const displayTags = [...allTags, ...extraSelected];
    const row = rootEl.querySelector('#stFormTagsRow');
    if (!row) return;

    if (displayTags.length === 0) {
      row.innerHTML = '<span style="font-size:12px;color:var(--text-muted);">등록된 특징 태그가 없습니다. 아래 [+ 추가]로 원하는 태그를 만들어 보세요.</span>';
      return;
    }

    row.innerHTML = displayTags.map((tag) => {
      const checked = selSet.has(tag);
      return `
        <label class="st-tag-check ${checked ? 'checked' : ''}">
          <input type="checkbox" data-st-form-tag="${B.escapeHtml(tag)}" ${checked ? 'checked' : ''} />
          <span>${B.escapeHtml(tag)}</span>
        </label>
      `;
    }).join('');
  }

  function getSelectedFormTags() {
    if (!rootEl) return [];
    const tags = [];
    rootEl.querySelectorAll('[data-st-form-tag]:checked').forEach((chk) => {
      tags.push(chk.dataset.stFormTag);
    });
    return tags;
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
                <p class="step-desc">원본 유지·출첵·특징 태그와 내 분류를 모두 자유롭게 커스텀하고, 플랫폼별 수정 주의사항을 한눈에 확인합니다. (전 작품 공용 · 동기화)</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="stToggleSortBtn" type="button" class="btn-sm">↕️ 순서</button>
              <button id="stToggleSelectBtn" type="button" class="btn-sm">☑️ 일괄 선택</button>
              <button id="stToggleFormBtn" type="button" class="btn-primary btn-sm">+ 새 사이트 추가</button>
              <button id="stExportArchiveBtn" type="button" class="btn-sm">📤 보관함 백업</button>
              <button id="stImportArchiveBtn" type="button" class="btn-sm">📥 보관함 불러오기</button>
            </div>
          </div>

          <div id="stFormBox" class="hidden" style="padding:14px;margin-bottom:14px;border:1px solid var(--primary-border);border-radius:11px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:10px;">
              <span id="stFormTitle" class="field-label">➕ 새 사이트 등록</span>
              <button id="stCancelFormBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div class="st-form-grid">
              <input id="stNameInput" type="text" placeholder="사이트 이름 (예: 멜팅, 티팟, 블룸)" />
              <select id="stCatInput"></select>
              <input id="stUrlInput" type="url" placeholder="바로가기 URL (선택 · https://...)" />
            </div>
            <div style="margin-bottom:8px;">
              <div style="font-size:12px;font-weight:700;color:var(--text-sub);margin-bottom:5px;">특징 태그 선택 (복수 선택 가능)</div>
              <div id="stFormTagsRow" class="st-chip-row"></div>
            </div>
            <input id="stNoteInput" type="text" placeholder="수정 주의사항 / 메모 (예: 현재에서 수정, 글로벌 저장 금지, 팝업 뜸)" />
            <div class="action-row" style="margin-top:8px;">
              <div style="flex:1;"></div>
              <button id="stSaveBtn" type="button" class="btn-primary btn-sm">💾 저장</button>
            </div>
          </div>

          <!-- Row 1: Custom Status/Feature Tags (Add / Delete just like Categories) & Search -->
          <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;min-width:220px;">
              <span style="font-size:12px;font-weight:700;color:var(--text-muted);">특징 태그:</span>
              <div id="stTagFilterBar" class="st-chip-row"></div>
              <div class="st-cat-add">
                <input id="stNewTagInput" type="text" placeholder="태그 추가" maxlength="20" />
                <button id="stAddTagBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
              </div>
            </div>
            <input id="stSearchInput" type="text" class="studio-search-input" placeholder="🔍 사이트 이름, 태그, 메모 검색..." />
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

          <!-- Sort Mode Banner -->
          <div id="stSortBanner" class="grid-sort-banner hidden">
            <span>⋮⋮ 드래그·▲▼로 사이트 순서 변경 / 태그·분류 ◀▶로 순서 변경</span>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button id="stSortAlphaBtn" type="button" class="btn-xs">🔤 가나다순</button>
              <button id="stExitSortBtn" type="button" class="btn-xs btn-primary">완료</button>
            </div>
          </div>

          <!-- Bulk Action Bar -->
          <div id="stBulkBar" class="st-bulk-bar hidden">
            <div class="st-bulk-group">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;user-select:none;">
                <input id="stSelectAllChk" type="checkbox" class="st-card-chk" />
                <span>현재 목록 전체 선택</span>
              </label>
              <span id="stSelectedCountBadge" class="badge ok">0개 선택</span>
            </div>
            <div class="st-bulk-group">
              <select id="stBulkCatSelect" title="변경할 내 분류"></select>
              <button id="stBulkApplyCatBtn" type="button" class="btn-xs btn-primary">분류 적용</button>
              <select id="stBulkTagSelect" title="추가/제거할 특징 태그"></select>
              <button id="stBulkAddTagBtn" type="button" class="btn-xs btn-soft">+ 태그 추가</button>
              <button id="stBulkRemoveTagBtn" type="button" class="btn-xs">- 태그 해제</button>
              <button id="stBulkDeleteBtn" type="button" class="btn-xs btn-danger-soft">🗑️ 선택 삭제</button>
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
    const statusTags = ensureSiteStatusTags();
    const tagSet = new Set(statusTags);
    const cats = ensureSiteCategories();
    const catSet = new Set(cats);

    const catSelect = rootEl.querySelector('#stCatInput');
    populateSiteCatSelect(catSelect, cats, catSelect ? catSelect.value : '미분류');

    // If form is open, keep its tag checkboxes synced with newly added/deleted tags
    const formBox = rootEl.querySelector('#stFormBox');
    if (formBox && !formBox.classList.contains('hidden')) {
      renderFormTagPills(getSelectedFormTags());
    }

    // Row 1: Custom Status/Feature Tags Filter Bar
    const untaggedCount = list.filter((x) => !Array.isArray(x.tags) || x.tags.filter((t) => tagSet.has(t)).length === 0).length;
    if (siteTagFilter !== '전체' && siteTagFilter !== '미지정' && !tagSet.has(siteTagFilter)) {
      siteTagFilter = '전체';
    }
    if (siteTagFilter === '미지정' && untaggedCount === 0) {
      siteTagFilter = '전체';
    }

    let tagHtml = `<button type="button" class="btn-xs ${siteTagFilter === '전체' ? 'btn-primary' : ''}" data-st-tag="전체">전체 (${list.length})</button>`;
    tagHtml += statusTags.map((tag, idx) => {
      const count = list.filter((x) => Array.isArray(x.tags) && x.tags.includes(tag)).length;
      const active = siteTagFilter === tag;
      return `
        <div class="st-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="st-cat-chip-btn" data-st-tag="${B.escapeHtml(tag)}">${B.escapeHtml(tag)} (${count})</button>
          ${siteSortMode
            ? `<button type="button" class="st-cat-chip-move" data-st-move-tag="left" data-tag-idx="${idx}" title="왼쪽으로 이동" ${idx === 0 ? 'disabled' : ''}>◀</button>
               <button type="button" class="st-cat-chip-move" data-st-move-tag="right" data-tag-idx="${idx}" title="오른쪽으로 이동" ${idx === statusTags.length - 1 ? 'disabled' : ''}>▶</button>`
            : `<button type="button" class="st-cat-chip-del" data-st-del-tag="${B.escapeHtml(tag)}" title="'${B.escapeHtml(tag)}' 태그 삭제">×</button>`}
        </div>
      `;
    }).join('');
    if (untaggedCount > 0) {
      tagHtml += `<button type="button" class="btn-xs ${siteTagFilter === '미지정' ? 'btn-primary' : ''}" data-st-tag="미지정">미지정 (${untaggedCount})</button>`;
    }
    rootEl.querySelector('#stTagFilterBar').innerHTML = tagHtml;

    // Row 2: Custom Category Filter Bar
    const uncatCount = list.filter((x) => !x.category || !catSet.has(x.category)).length;
    if (siteCatFilter !== '전체' && siteCatFilter !== '미분류' && !catSet.has(siteCatFilter)) {
      siteCatFilter = '전체';
    }
    if (siteCatFilter === '미분류' && uncatCount === 0) {
      siteCatFilter = '전체';
    }

    let catHtml = `<button type="button" class="btn-xs ${siteCatFilter === '전체' ? 'btn-primary' : ''}" data-st-cat="전체">전체 (${list.length})</button>`;
    catHtml += cats.map((cat, idx) => {
      const count = list.filter((x) => x.category === cat).length;
      const active = siteCatFilter === cat;
      return `
        <div class="st-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="st-cat-chip-btn" data-st-cat="${B.escapeHtml(cat)}">${B.escapeHtml(cat)} (${count})</button>
          ${siteSortMode
            ? `<button type="button" class="st-cat-chip-move" data-st-move-cat="left" data-cat-idx="${idx}" title="왼쪽으로 이동" ${idx === 0 ? 'disabled' : ''}>◀</button>
               <button type="button" class="st-cat-chip-move" data-st-move-cat="right" data-cat-idx="${idx}" title="오른쪽으로 이동" ${idx === cats.length - 1 ? 'disabled' : ''}>▶</button>`
            : `<button type="button" class="st-cat-chip-del" data-st-del-cat="${B.escapeHtml(cat)}" title="'${B.escapeHtml(cat)}' 분류 삭제">×</button>`}
        </div>
      `;
    }).join('');
    if (uncatCount > 0) {
      catHtml += `<button type="button" class="btn-xs ${siteCatFilter === '미분류' ? 'btn-primary' : ''}" data-st-cat="미분류">미분류 (${uncatCount})</button>`;
    }
    rootEl.querySelector('#stCatFilterBar').innerHTML = catHtml;

    const q = siteSearch.trim().toLowerCase();
    const filtered = list.filter((item) => {
      const itemTags = Array.isArray(item.tags) ? item.tags : [];
      if (siteTagFilter === '미지정' && itemTags.some((t) => tagSet.has(t))) return false;
      if (siteTagFilter !== '전체' && siteTagFilter !== '미지정' && !itemTags.includes(siteTagFilter)) return false;
      if (siteCatFilter === '미분류' && item.category && catSet.has(item.category)) return false;
      if (siteCatFilter !== '전체' && siteCatFilter !== '미분류' && item.category !== siteCatFilter) return false;
      if (q && !`${item.name} ${itemTags.join(' ')} ${item.note || ''} ${item.category || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });

    // Sync select mode UI & Bulk Action Bar
    const existingIds = new Set(list.map((x) => x.id));
    [...selectedSiteIds].forEach((id) => { if (!existingIds.has(id)) selectedSiteIds.delete(id); });

    const toggleSortBtn = rootEl.querySelector('#stToggleSortBtn');
    if (toggleSortBtn) {
      toggleSortBtn.classList.toggle('btn-soft', siteSortMode);
      toggleSortBtn.textContent = siteSortMode ? '✓ 완료' : '↕️ 순서';
    }
    const sortBanner = rootEl.querySelector('#stSortBanner');
    if (sortBanner) sortBanner.classList.toggle('hidden', !siteSortMode);

    const toggleSelBtn = rootEl.querySelector('#stToggleSelectBtn');
    if (toggleSelBtn) {
      toggleSelBtn.classList.toggle('btn-soft', siteSelectMode);
      toggleSelBtn.textContent = siteSelectMode ? '✓ 선택 완료' : '☑️ 일괄 선택';
    }
    const bulkBar = rootEl.querySelector('#stBulkBar');
    if (bulkBar) {
      bulkBar.classList.toggle('hidden', !siteSelectMode);
      if (siteSelectMode) {
        const bulkCatSel = rootEl.querySelector('#stBulkCatSelect');
        populateSiteCatSelect(bulkCatSel, cats, bulkCatSel ? bulkCatSel.value : '미분류');
        const bulkTagSel = rootEl.querySelector('#stBulkTagSelect');
        if (bulkTagSel) {
          const prevTag = bulkTagSel.value;
          bulkTagSel.innerHTML = statusTags.length > 0
            ? statusTags.map((t) => `<option value="${B.escapeHtml(t)}">${B.escapeHtml(t)}</option>`).join('')
            : '<option value="">(태그 없음)</option>';
          if (prevTag && statusTags.includes(prevTag)) bulkTagSel.value = prevTag;
        }
        const selectedInFiltered = filtered.filter((x) => selectedSiteIds.has(x.id)).length;
        const allChk = rootEl.querySelector('#stSelectAllChk');
        if (allChk) {
          allChk.checked = filtered.length > 0 && selectedInFiltered === filtered.length;
          allChk.indeterminate = selectedInFiltered > 0 && selectedInFiltered < filtered.length;
        }
        const cntBadge = rootEl.querySelector('#stSelectedCountBadge');
        if (cntBadge) cntBadge.textContent = `${selectedSiteIds.size}개 선택`;
      }
    }

    const grid = rootEl.querySelector('#stGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="st-empty">표시할 사이트가 없습니다.<br>[+ 새 사이트 추가] 버튼으로 자주 다니는 사이트를 등록해 보세요.</div>';
      return;
    }

    grid.innerHTML = filtered.map((item, idx) => {
      const itemTags = Array.isArray(item.tags) ? item.tags : [];
      const accent = cardAccentClass(itemTags);
      const validUrl = normalizeSiteUrl(item.url);
      const hasCustomCat = item.category && item.category !== '미분류' && catSet.has(item.category);
      const isChecked = siteSelectMode && selectedSiteIds.has(item.id);
      return `
        <div class="st-card ${accent} ${siteSelectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}" data-st-card-id="${item.id}">
          <div class="st-head">
            <div style="display:flex;align-items:center;gap:7px;min-width:0;">
              ${siteSortMode ? `<span class="drag-handle" title="드래그해서 순서 이동">⋮⋮</span>` : ''}
              ${siteSelectMode ? `<input type="checkbox" class="st-card-chk" data-st-pick="${item.id}" ${isChecked ? 'checked' : ''} />` : ''}
              <strong style="font-size:14px;">${B.escapeHtml(item.name)}</strong>
            </div>
            <div style="display:flex;gap:3px;">
              ${siteSortMode ? `
                <button type="button" class="icon-btn" data-st-action="move-up" data-site-id="${item.id}" title="앞으로 이동" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-st-action="move-down" data-site-id="${item.id}" title="뒤로 이동" ${idx === filtered.length - 1 ? 'disabled' : ''}>▼</button>
              ` : `
                ${validUrl ? `<a class="btn-xs btn-soft" href="${B.escapeHtml(validUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;">↗ 열기</a>` : ''}
                ${siteSelectMode ? '' : `
                  <button type="button" class="icon-btn" data-st-action="edit" data-site-id="${item.id}" title="수정">✏️</button>
                  <button type="button" class="icon-btn danger" data-st-action="delete" data-site-id="${item.id}" title="삭제">🗑️</button>
                `}
              `}
            </div>
          </div>
          <div class="st-badges">
            ${itemTags.map(tagBadgeHtml).join('')}
            ${hasCustomCat ? `<span class="badge">${B.escapeHtml(item.category)}</span>` : ''}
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
      const statusTags = ensureSiteStatusTags();
      editingSiteId = item ? item.id : null;
      rootEl.querySelector('#stFormTitle').textContent = item ? '✏️ 사이트 정보 수정' : '➕ 새 사이트 등록';
      rootEl.querySelector('#stNameInput').value = item ? item.name : '';
      const defaultCat = item
        ? (item.category || '미분류')
        : (siteCatFilter !== '전체' && siteCatFilter !== '미분류' && cats.includes(siteCatFilter) ? siteCatFilter : '미분류');
      populateSiteCatSelect(rootEl.querySelector('#stCatInput'), cats, defaultCat);
      rootEl.querySelector('#stUrlInput').value = item ? (item.url || '') : '';
      rootEl.querySelector('#stNoteInput').value = item ? (item.note || '') : '';

      let initialTags = [];
      if (item) {
        initialTags = [...migrateSiteTagsIfNeeded(item)];
      } else if (siteTagFilter !== '전체' && siteTagFilter !== '미지정' && statusTags.includes(siteTagFilter)) {
        initialTags = [siteTagFilter];
      } else if (statusTags.includes('원본 ⭕')) {
        initialTags = ['원본 ⭕'];
      }
      renderFormTagPills(initialTags);

      box.classList.remove('hidden');
      rootEl.querySelector('#stNameInput').focus();
    };

    rootEl.querySelector('#stFormTagsRow').addEventListener('change', (e) => {
      const chk = e.target.closest('[data-st-form-tag]');
      if (!chk) return;
      const wrap = chk.closest('.st-tag-check');
      if (wrap) wrap.classList.toggle('checked', chk.checked);
    });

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
      const category = rootEl.querySelector('#stCatInput').value || '미분류';
      const rawUrl = rootEl.querySelector('#stUrlInput').value.trim();
      const url = normalizeSiteUrl(rawUrl) || rawUrl;
      const note = rootEl.querySelector('#stNoteInput').value.trim();
      const tags = getSelectedFormTags();
      if (!name) return B.showToast('사이트 이름을 입력해 주세요.', 'error');

      const keepPersona = tags.some((t) => /원본\s*⭕/.test(t))
        ? 'keep'
        : tags.some((t) => /원본\s*❌/.test(t))
          ? 'no'
          : 'unknown';
      const noCheckin = tags.some((t) => /출첵\s*없/.test(t));

      const list = ensureSiteList();
      if (editingSiteId) {
        const target = list.find((x) => x.id === editingSiteId);
        if (target) {
          target.name = name;
          target.tags = tags;
          target.keepPersona = keepPersona;
          target.noCheckin = noCheckin;
          target.category = category === '미분류' ? '' : category;
          target.url = url;
          target.note = note;
        }
        B.showToast(`"${name}" 정보를 수정했습니다.`, 'success');
      } else {
        list.push({
          id: B.uid('site'),
          name,
          tags,
          keepPersona,
          noCheckin,
          category: category === '미분류' ? '' : category,
          note,
          url
        });
        B.showToast(`"${name}" 사이트를 추가했습니다!`, 'success');
      }
      editingSiteId = null;
      rootEl.querySelector('#stFormBox').classList.add('hidden');
      B.saveState(false, 'immediate');
      renderSites();
    });

    // Row 1: Custom Status/Feature Tags Add & Delete
    const addSiteStatusTag = () => {
      const inp = rootEl.querySelector('#stNewTagInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 태그 이름을 입력해 주세요.', 'error');
      if (val === '전체' || val === '미지정') return B.showToast(`"${val}"은 예약된 이름입니다.`, 'error');
      const tags = ensureSiteStatusTags();
      if (tags.includes(val)) return B.showToast(`"${val}" 태그가 이미 있습니다.`, 'error');
      tags.push(val);
      inp.value = '';
      B.saveState(false, 'immediate');
      renderSites();
      B.showToast(`"${val}" 태그를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#stAddTagBtn').addEventListener('click', addSiteStatusTag);
    rootEl.querySelector('#stNewTagInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addSiteStatusTag();
    });

    rootEl.querySelector('#stTagFilterBar').addEventListener('click', async (e) => {
      const moveBtn = e.target.closest('[data-st-move-tag]');
      if (moveBtn) {
        e.stopPropagation();
        const dir = moveBtn.dataset.stMoveTag === 'left' ? -1 : 1;
        const idx = parseInt(moveBtn.dataset.tagIdx, 10);
        const tags = ensureSiteStatusTags();
        const nextIdx = idx + dir;
        if (idx >= 0 && nextIdx >= 0 && nextIdx < tags.length) {
          [tags[idx], tags[nextIdx]] = [tags[nextIdx], tags[idx]];
          B.saveState(false, 'immediate');
          renderSites();
        }
        return;
      }
      const delBtn = e.target.closest('[data-st-del-tag]');
      if (delBtn) {
        e.stopPropagation();
        const tag = delBtn.dataset.stDelTag;
        const list = ensureSiteList();
        const usedCount = list.filter((x) => Array.isArray(x.tags) && x.tags.includes(tag)).length;
        if (usedCount > 0) {
          const ok = await B.showConfirm(
            `"${tag}" 태그를 삭제할까요?\n(이 태그가 붙어 있던 사이트 ${usedCount}개는 지워지지 않고 해당 태그만 해제됩니다.)`,
            { title: '태그 삭제', okText: '삭제', danger: true }
          );
          if (!ok) return;
          list.forEach((x) => {
            if (Array.isArray(x.tags)) x.tags = x.tags.filter((t) => t !== tag);
          });
        }
        ensureSiteData().siteStatusTags = ensureSiteStatusTags().filter((t) => t !== tag);
        if (siteTagFilter === tag) siteTagFilter = '전체';
        B.saveState(false, 'immediate');
        renderSites();
        B.showToast(`"${tag}" 태그를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-st-tag]');
      if (!btn) return;
      siteTagFilter = btn.dataset.stTag;
      renderSites();
    });

    // Row 2: Custom Categories Add & Delete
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
      const moveBtn = e.target.closest('[data-st-move-cat]');
      if (moveBtn) {
        e.stopPropagation();
        const dir = moveBtn.dataset.stMoveCat === 'left' ? -1 : 1;
        const idx = parseInt(moveBtn.dataset.catIdx, 10);
        const cats = ensureSiteCategories();
        const nextIdx = idx + dir;
        if (idx >= 0 && nextIdx >= 0 && nextIdx < cats.length) {
          [cats[idx], cats[nextIdx]] = [cats[nextIdx], cats[idx]];
          B.saveState(false, 'immediate');
          renderSites();
        }
        return;
      }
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

    rootEl.querySelector('#stToggleSortBtn').addEventListener('click', () => {
      siteSortMode = !siteSortMode;
      if (siteSortMode) {
        siteSelectMode = false;
        selectedSiteIds.clear();
      }
      renderSites();
    });
    rootEl.querySelector('#stExitSortBtn').addEventListener('click', () => {
      siteSortMode = false;
      renderSites();
    });
    rootEl.querySelector('#stSortAlphaBtn').addEventListener('click', () => {
      const list = ensureSiteList();
      if (list.length < 2) return B.showToast('정렬할 사이트가 2개 이상 필요합니다.');
      list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ko'));
      B.saveState(false, 'immediate');
      renderSites();
      B.showToast('사이트를 가나다순으로 정렬했습니다!', 'success');
    });

    B.attachGridSorter({
      containerEl: rootEl.querySelector('#stGrid'),
      itemSelector: '.st-card',
      idAttr: 'data-st-card-id',
      isEnabled: () => siteSortMode,
      onReorder: (srcId, targetId, placeAfter) => {
        if (B.reorderArrayById(ensureSiteList(), srcId, targetId, placeAfter)) {
          B.saveState(false, 'immediate');
          renderSites();
        }
      }
    });

    rootEl.querySelector('#stToggleSelectBtn').addEventListener('click', () => {
      siteSelectMode = !siteSelectMode;
      if (siteSelectMode) siteSortMode = false;
      else selectedSiteIds.clear();
      renderSites();
    });

    rootEl.querySelector('#stSelectAllChk').addEventListener('change', (e) => {
      const shouldCheck = e.target.checked;
      rootEl.querySelectorAll('[data-st-card-id]').forEach((card) => {
        const id = card.dataset.stCardId;
        if (shouldCheck) selectedSiteIds.add(id);
        else selectedSiteIds.delete(id);
      });
      renderSites();
    });

    const syncLegacyFlags = (item) => {
      const tags = Array.isArray(item.tags) ? item.tags : [];
      item.keepPersona = tags.some((t) => /원본\s*⭕/.test(t))
        ? 'keep'
        : tags.some((t) => /원본\s*❌/.test(t))
          ? 'no'
          : 'unknown';
      item.noCheckin = tags.some((t) => /출첵\s*없/.test(t));
    };

    rootEl.querySelector('#stBulkApplyCatBtn').addEventListener('click', () => {
      if (selectedSiteIds.size === 0) return B.showToast('먼저 변경할 사이트를 체크해 주세요.', 'error');
      const cat = rootEl.querySelector('#stBulkCatSelect').value || '미분류';
      const list = ensureSiteList();
      let changed = 0;
      list.forEach((item) => {
        if (selectedSiteIds.has(item.id)) {
          item.category = cat === '미분류' ? '' : cat;
          changed += 1;
        }
      });
      B.saveState(false, 'immediate');
      renderSites();
      B.showToast(`선택한 ${changed}개 사이트의 분류를 [${cat}]로 일괄 변경했습니다!`, 'success');
    });

    rootEl.querySelector('#stBulkAddTagBtn').addEventListener('click', () => {
      if (selectedSiteIds.size === 0) return B.showToast('먼저 변경할 사이트를 체크해 주세요.', 'error');
      const tag = rootEl.querySelector('#stBulkTagSelect').value;
      if (!tag) return B.showToast('추가할 특징 태그가 없습니다.', 'error');
      const list = ensureSiteList();
      let changed = 0;
      list.forEach((item) => {
        if (selectedSiteIds.has(item.id)) {
          if (!Array.isArray(item.tags)) item.tags = [];
          if (!item.tags.includes(tag)) {
            item.tags.push(tag);
            syncLegacyFlags(item);
            changed += 1;
          }
        }
      });
      B.saveState(false, 'immediate');
      renderSites();
      B.showToast(`선택한 사이트에 [${tag}] 태그를 일괄 추가했습니다! (${changed}건 반영)`, 'success');
    });

    rootEl.querySelector('#stBulkRemoveTagBtn').addEventListener('click', () => {
      if (selectedSiteIds.size === 0) return B.showToast('먼저 변경할 사이트를 체크해 주세요.', 'error');
      const tag = rootEl.querySelector('#stBulkTagSelect').value;
      if (!tag) return B.showToast('해제할 특징 태그가 없습니다.', 'error');
      const list = ensureSiteList();
      let changed = 0;
      list.forEach((item) => {
        if (selectedSiteIds.has(item.id) && Array.isArray(item.tags) && item.tags.includes(tag)) {
          item.tags = item.tags.filter((t) => t !== tag);
          syncLegacyFlags(item);
          changed += 1;
        }
      });
      B.saveState(false, 'immediate');
      renderSites();
      B.showToast(`선택한 사이트에서 [${tag}] 태그를 일괄 해제했습니다! (${changed}건 반영)`, 'success');
    });

    rootEl.querySelector('#stBulkDeleteBtn').addEventListener('click', async () => {
      if (selectedSiteIds.size === 0) return B.showToast('먼저 삭제할 사이트를 체크해 주세요.', 'error');
      const count = selectedSiteIds.size;
      const ok = await B.showConfirm(`선택한 사이트 ${count}개를 한꺼번에 삭제할까요?`, {
        title: '사이트 일괄 삭제',
        okText: `${count}개 삭제`,
        danger: true
      });
      if (!ok) return;
      B.getState().pluginData.siteList = ensureSiteList().filter((x) => !selectedSiteIds.has(x.id));
      selectedSiteIds.clear();
      B.saveState(false, 'immediate');
      renderSites();
      B.showToast(`사이트 ${count}개를 일괄 삭제했습니다.`);
    });

    rootEl.querySelector('#stGrid').addEventListener('click', async (e) => {
      if (siteSelectMode) {
        if (e.target.closest('a')) return;
        const card = e.target.closest('[data-st-card-id]');
        if (!card) return;
        const id = card.dataset.stCardId;
        if (selectedSiteIds.has(id)) selectedSiteIds.delete(id);
        else selectedSiteIds.add(id);
        renderSites();
        return;
      }
      const btn = e.target.closest('[data-st-action]');
      if (!btn) return;
      const list = ensureSiteList();
      const item = list.find((x) => x.id === btn.dataset.siteId);
      if (!item) return;
      if (btn.dataset.stAction === 'move-up' || btn.dataset.stAction === 'move-down') {
        const visibleIds = [...rootEl.querySelectorAll('#stGrid [data-st-card-id]')].map((el) => el.dataset.stCardId);
        if (B.stepArrayById(list, item.id, btn.dataset.stAction === 'move-up' ? -1 : 1, visibleIds)) {
          B.saveState(false, 'immediate');
          renderSites();
        }
      } else if (btn.dataset.stAction === 'edit') {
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

    rootEl.querySelector('#stExportArchiveBtn').addEventListener('click', () => {
      if (window.StudioArchiveIO) {
        window.StudioArchiveIO.exportArchiveJson();
      }
    });
    rootEl.querySelector('#stImportArchiveBtn').addEventListener('click', () => {
      if (window.StudioArchiveIO) {
        window.StudioArchiveIO.promptImportArchiveJson();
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
