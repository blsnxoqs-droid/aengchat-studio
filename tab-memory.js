/* Aengchat Studio v21 - 기억관리소 모듈 (병합 작업실 · 에피소드 · 타임라인 · 미니 로어북 · 보조 메모장) */
(() => {
  'use strict';

  const B = window.StudioBridge;
  if (!B) return;

  const {
    uid,
    clampChars,
    escapeHtml,
    showToast,
    showConfirm,
    copyToClipboard,
    detectForbiddenSymbols,
    cleanForbiddenSymbols,
    callGeminiAPI,
    getActiveWork,
    getGroupById,
    saveState,
    pushHistory,
    addPresetValue,
    removePresetValue,
    renderSidebarList,
    openSettingsModal,
    openHistoryModal,
    updateStickyOffsets,
    reorderArrayById,
    stepArrayById,
    attachGridSorter
  } = B;

  const STEP3_DRAFT_KEY = 'usernote_studio_step3_drafts_v1';
  const EP_SOURCE_DRAFT_KEY = 'usernote_studio_ep_source_v1';
  const DEFAULT_LORE_CATEGORIES = ['조연/인물', '장소/배경', '떡밥/비밀', '아이템/설정', '조직/세력', '세계관/규칙'];
  const LORE_CAT_EXAMPLES = {
    '조연/인물': {
      formula: '💡 작성 공식: 나이·외형 / 관계 / 남들 앞 겉모습 / 유저 앞 태도·말투',
      title: '이름 (예: 홍길동)',
      keywords: '키워드/태그 (예: 동창, 카페, 조력자, 장난기)',
      content: '예: 27세·안경·단정한 셔츠 / 유저의 대학 동창이자 단골 카페 사장 / 손님 앞에선 예의 바르고 차분함 / 유저와 단둘일 땐 장난기 많고 편한 반말투로 속마음을 잘 털어놓음',
      statusSummary: '비워두면 내용 그대로 사용 (예: 27·안경·대학 동창 카페 사장 / 손님 앞 차분, 유저와 단둘일 땐 장난기 많은 반말투)'
    },
    '장소/배경': {
      formula: '💡 작성 공식: 위치·외관 / 분위기·감각(향·조명·소리) / 단골 자리·용도',
      title: '장소명 (예: 별빛 카페)',
      keywords: '키워드/태그 (예: 단골, 골목, 창가, 밤)',
      content: '예: 역 뒤편 한적한 골목 2층 / 짙은 원두 향과 낮은 재즈, 따뜻한 노란 조명 / 구석 창가 자리가 단골석이며 비 오는 날엔 한산해 둘이 대화하기 좋음',
      statusSummary: '비워두면 내용 그대로 사용 (예: 역 뒤 골목 2층 카페 / 원두 향·재즈·따뜻한 조명, 구석 창가 단골석)'
    },
    '떡밥/비밀': {
      formula: '💡 작성 공식: 비밀 내용 / 아는 사람 vs 모르는 사람 / 평소 태도·동요 조건',
      title: '떡밥·비밀 제목 (예: 오래된 편지의 비밀)',
      keywords: '키워드/태그 (예: 과거, 편지, 비밀, 오해)',
      content: '예: 3년 전 김철수가 차마 건네지 못하고 서랍에 숨겨둔 편지 / 김철수 본인만 알고 유저는 아직 모름 / 평소엔 티 내지 않되 서랍이나 그해 겨울 얘기가 나올 때만 미세하게 동요함',
      statusSummary: ''
    },
    '아이템/설정': {
      formula: '💡 작성 공식: 생김새·특징 / 얽힌 사연·의미 / 보관 위치·쓰는 때',
      title: '물건·설정명 (예: 낡은 만년필)',
      keywords: '키워드/태그 (예: 선물, 소품, 애착, 각인)',
      content: '예: 뚜껑에 이니셜이 새겨진 검정 만년필 / 첫 월급 기념으로 선물 받아 아끼는 애착품 / 늘 재킷 안주머니에 넣고 다니며 중요한 메모를 적을 때만 꺼냄',
      statusSummary: '비워두면 내용 그대로 사용 (예: 이니셜 각인 검정 만년필 / 첫 월급 선물 애착품, 재킷 안주머니 보관)'
    },
    '조직/세력': {
      formula: '💡 작성 공식: 성격·규모 / 겉 이미지 vs 실제 분위기 / 인물과의 관계',
      title: '조직·단체명 (예: 한국장학재단)',
      keywords: '키워드/태그 (예: 재단, 후원, 보수적, 인맥)',
      content: '예: 지역 명문가들이 운영하는 장학 재단 / 겉으론 선한 후원 단체지만 실제론 내부 평판과 체면을 중시하는 보수적 집단 / 주요 임원들이 인물들의 행보를 주시 중',
      statusSummary: '비워두면 내용 그대로 사용 (예: 지역 명문가 장학재단 / 대외 선함, 실제론 평판·체면 중시 보수 집단)'
    },
    '세계관/규칙': {
      formula: '💡 작성 공식: 핵심 규칙 / 예외 조건 / 어겼을 때 결과',
      title: '규칙·설정명 (예: 야간 열람실 출입 규칙)',
      keywords: '키워드/태그 (예: 규칙, 야간, 출입금지, 패널티)',
      content: '예: 밤 10시 이후엔 특별 출입증 없이 열람실 출입 불가 / 사서 허가 시에만 예외 허용 / 무단 출입이 적발되면 일주일간 도서관 이용이 제한됨',
      statusSummary: '비워두면 내용 그대로 사용 (예: 밤 10시 이후 출입증 없이 열람실 출입 금지 · 적발 시 1주일 이용 제한)'
    }
  };

  let step3Drafts = {};
  let epSourceDrafts = {};
  const lastClearedReportByWork = {};
  let previousResultText = '';
  let compareModeOpen = false;
  let saveTimer = null;
  let activeUnSubTab = 'merge';
  let editingEpisodeId = null;
  let epSearchQuery = '';
  let epKeywordFilter = '전체';
  let epSelectMode = false;
  let epSortMode = false;
  const selectedEpisodeIds = new Set();
  let loreFilterCat = '전체';
  let loreSearchQuery = '';
  let editingLoreId = null;
  let loreSelectMode = false;
  let loreSortMode = false;
  const selectedLoreIds = new Set();
  let prevTimelineText = '';
  let prevRelationText = '';
  let rootEl = null;

  /* ---------- Scoped Styles ---------- */
  function injectStyles() {
    if (document.getElementById('tab-memory-styles')) return;
    const style = document.createElement('style');
    style.id = 'tab-memory-styles';
    style.textContent = `
  /* Target Chars & Preset Bar (서브탭 바 53px과 1px 오차 없이 동일 규격) */
  .card.target-bar {
    padding: 8px 14px;
    min-height: 53px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .target-input-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .target-label {
    font-size: 13px;
    font-weight: 700;
    color: var(--text-sub);
  }
  .target-num-input {
    width: 94px !important;
    height: 35px;
    padding: 4px 10px !important;
    font-size: 13px;
    line-height: 1.2;
    font-weight: 800;
    text-align: right;
  }
  .preset-area {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    flex: 1;
  }

  .preset-chip.active {
    background: var(--primary-soft);
    border-color: var(--primary);
  }
  .preset-chip-btn {
    border: none;
    background: transparent;
    padding: 4px 8px 4px 10px;
    font-size: 12px;
    font-weight: 700;
    color: var(--text-sub);
    border-radius: 0;
  }
  .preset-chip.active .preset-chip-btn { color: var(--primary); }

  .preset-add-inline {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .preset-add-inline input {
    width: 82px;
    padding: 4px 8px;
    font-size: 12px;
    border-radius: 999px;
  }
  .hint-pill {
    font-size: 11.5px;
    color: var(--text-muted);
  }

  /* Collapsible Panels (Memo & Pinned Events) */
  .collapsible-card { padding: 0; overflow: hidden; }
  .collapsible-toggle {
    width: 100%;
    border: none;
    border-radius: 0;
    background: var(--surface);
    padding: 11px 16px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    text-align: left;
  }
  .collapsible-toggle:hover { background: var(--surface-hover); }
  .collapsible-toggle-left {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    flex-wrap: wrap;
  }
  .collapsible-body {
    padding: 0 16px 14px;
    border-top: 1px solid var(--border);
    background: var(--surface-sub);
  }
  .collapsible-body-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 0 8px;
    gap: 8px;
    flex-wrap: wrap;
  }
  .pinned-budget-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    padding: 8px 11px;
    margin-bottom: 10px;
    border-radius: 8px;
    background: var(--surface);
    border: 1px solid var(--border);
    font-size: 12px;
    font-weight: 600;
    color: var(--text-sub);
  }
  .pinned-budget-bar.warn {
    background: var(--warn-soft);
    border-color: var(--warn-border);
    color: var(--warn);
  }
  .pinned-budget-bar.danger {
    background: var(--danger-soft);
    border-color: var(--danger-border);
    color: var(--danger);
  }

  .prompt-preview-box {
    margin-top: 12px;
    padding: 12px 14px;
    border-radius: var(--radius-sm);
    background: var(--surface-sub);
    border: 1px solid var(--border);
    font-size: 12.5px;
    white-space: pre-wrap;
    color: var(--text-sub);
    max-height: 240px;
    overflow-y: auto;
  }

  /* Two-Column Grid for STEP 2 & STEP 3 */
  .steps-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 14px;
    align-items: start;
    width: 100%;
  }
  .steps-grid > * { min-width: 0; }

  .diag-bar {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    padding: 9px 11px;
    background: var(--surface-sub);
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    margin-bottom: 10px;
  }

  /* Compare Panel */
  .compare-panel {
    margin-bottom: 12px;
    border: 1px solid var(--primary-border);
    border-radius: var(--radius-sm);
    background: var(--surface-sub);
    padding: 12px;
  }
  .compare-alerts {
    margin-bottom: 10px;
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .compare-alert-box {
    font-size: 12px;
    padding: 7px 10px;
    border-radius: 7px;
    font-weight: 600;
  }
  .compare-alert-box.warn {
    background: var(--warn-soft);
    border: 1px solid var(--warn-border);
    color: var(--warn);
  }
  .compare-alert-box.ok {
    background: var(--success-soft);
    border: 1px solid var(--success-border);
    color: var(--success);
  }
  .compare-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 10px;
  }
  .compare-col {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    overflow: hidden;
    display: flex;
    flex-direction: column;
  }
  .compare-col-head {
    padding: 6px 10px;
    font-size: 12px;
    font-weight: 700;
    background: var(--surface-hover);
    border-bottom: 1px solid var(--border);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .compare-col-body {
    padding: 9px 10px;
    font-size: 12.5px;
    white-space: pre-wrap;
    word-break: break-word;
    max-height: 280px;
    overflow-y: auto;
    line-height: 1.55;
  }

  @media (max-width: 860px) {
    .compare-grid { grid-template-columns: 1fr; }
  }

  .ep-card.selectable { cursor: pointer; }
  .ep-card.selected {
    border-color: var(--primary);
    background: var(--primary-soft);
    box-shadow: 0 0 0 1.5px var(--primary-border);
  }
  .ep-bulk-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 12px;
    padding: 9px 12px;
    border-radius: 10px;
    background: var(--primary-soft);
    border: 1px solid var(--primary-border);
  }
  .ep-bulk-group {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex-wrap: wrap;
  }
  .ep-bulk-bar input[type="text"] {
    width: 145px;
    padding: 4px 9px;
    font-size: 12px;
    height: 28px;
  }

  @media (max-width: 1024px) {
    .steps-grid { grid-template-columns: 1fr; }
  }

  .un-subtabs {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    width: 100%;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 8px 10px;
  }
  .un-subtab-btn {
    border: 1px solid transparent;
    background: transparent;
    color: var(--text-sub);
    padding: 7px 13px;
    border-radius: 9px;
    font-size: 13px;
    font-weight: 700;
  }
  .un-subtab-btn:hover { background: var(--surface-hover); color: var(--text); }
  .un-subtab-btn.active {
    background: var(--primary-soft);
    border-color: var(--primary-border);
    color: var(--primary);
  }
  .un-tab-badge {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 11px;
    font-weight: 800;
    padding: 1px 6px;
    border-radius: 999px;
    background: var(--surface-sub);
    border: 1px solid var(--border);
    color: var(--text-sub);
    line-height: 1.3;
  }
  .un-subtab-btn.active .un-tab-badge {
    background: var(--surface);
    border-color: var(--primary-border);
    color: var(--primary);
  }
  .un-subpanel {
    width: 100%;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }

  /* 턴수 & 자유메모 1줄 바 */
  .card.turn-bar {
    padding: 9px 14px;
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }
  .turn-item {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    flex-shrink: 0;
  }
  .turn-label {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--text-sub);
    white-space: nowrap;
  }
  .turn-input {
    width: 96px !important;
    height: 34px;
    padding: 4px 9px !important;
    font-size: 13px;
    font-weight: 700;
    text-align: center;
  }
  .turn-memo-item {
    flex: 1;
    min-width: 220px;
    display: flex;
  }
  .turn-memo-input {
    height: 34px;
    padding: 4px 10px !important;
    font-size: 13px;
  }
  @media (max-width: 640px) {
    .card.turn-bar {
      gap: 8px;
      padding: 9px 12px;
    }
    .turn-item {
      flex: 1 1 calc(50% - 6px);
      min-width: 130px;
    }
    .turn-input {
      flex: 1;
      width: auto !important;
      min-width: 78px;
    }
    .turn-memo-item {
      flex: 1 0 100%;
      min-width: 0;
    }
  }

  /* 에피소드 카드 그리드 (서브탭 확장 뷰) */
  .ep-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
    gap: 10px;
  }
  .ep-grid .ep-card {
    margin-bottom: 0;
    display: flex;
    flex-direction: column;
  }
  .ep-grid .ep-card .action-row {
    margin-top: auto;
    padding-top: 6px;
  }
  @media (max-width: 640px) {
    .ep-grid { grid-template-columns: 1fr; }
  }

  /* STEP 2 옵션 & 에피소드 보관함 UI */
  .step2-option-box {
    display: flex;
    flex-direction: column;
    gap: 7px;
    padding: 9px 11px;
    margin-top: 10px;
    border: 1px solid var(--border);
    border-radius: 9px;
    background: var(--surface-sub);
    font-size: 12.5px;
    font-weight: 600;
    color: var(--text-sub);
  }
  .step2-option-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
  }
  .step2-option-box label {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    cursor: pointer;
    user-select: none;
    margin: 0;
  }
  .step2-option-box input[type="checkbox"] {
    width: auto;
    margin: 0;
    accent-color: var(--primary);
  }
  .ep-extract-panel {
    padding: 12px 13px;
    margin-bottom: 12px;
    border-radius: 10px;
    background: var(--surface-sub);
    border: 1px solid var(--border);
  }
  .ep-kw-chip-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 12px;
    padding: 8px 10px;
    border-radius: 9px;
    background: var(--surface-sub);
    border: 1px solid var(--border);
  }
  .ep-kw-chip-label {
    font-size: 11.5px;
    font-weight: 700;
    color: var(--text-muted);
    margin-right: 2px;
  }
  .ep-card {
    border: 1px solid var(--border);
    border-radius: 11px;
    padding: 12px 13px;
    margin-bottom: 10px;
    background: var(--surface-sub);
  }
  .ep-card-head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: nowrap;
    margin-bottom: 5px;
  }
  .ep-card-head-main {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
    flex: 1;
  }
  .ep-card-who {
    margin-bottom: 6px;
    display: flex;
    gap: 5px;
    flex-wrap: wrap;
    align-items: center;
  }
  .ep-card-who .badge {
    max-width: 100%;
    white-space: normal;
    line-height: 1.35;
    border-radius: 8px;
  }
  .ep-card-keywords {
    font-size: 11.5px;
    color: var(--primary);
    font-weight: 700;
    margin-bottom: 6px;
  }
  .ep-card-summary {
    font-size: 12.6px;
    white-space: pre-wrap;
    word-break: break-word;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px 10px;
    margin-bottom: 7px;
    line-height: 1.55;
    max-height: 220px;
    overflow-y: auto;
  }
  .ep-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
    margin-bottom: 8px;
  }
  @media (max-width: 640px) {
    .ep-form-grid { grid-template-columns: 1fr; }
  }

  /* 미니 로어북 (기억관리소 통합) */
  .un-lore-chip-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    align-items: center;
  }
  .un-cat-chip {
    display: inline-flex;
    align-items: center;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface-sub);
    overflow: hidden;
    transition: border-color 0.12s, background 0.12s;
  }
  .un-cat-chip.active {
    background: var(--primary);
    border-color: var(--primary);
  }
  .un-cat-chip-btn {
    border: none;
    background: transparent;
    padding: 3px 6px 3px 9px;
    font-size: 12px;
    font-weight: 700;
    color: var(--text-sub);
    border-radius: 0;
  }
  .un-cat-chip-btn:hover { background: var(--surface-hover); }
  .un-cat-chip.active .un-cat-chip-btn { color: var(--primary-contrast, #fff); }
  .un-cat-chip.active .un-cat-chip-btn:hover { background: transparent; opacity: 0.92; }
  .un-cat-chip-del, .un-cat-chip-move {
    border: none;
    background: transparent;
    padding: 3px 6px 3px 3px;
    font-size: 11px;
    font-weight: 700;
    color: var(--text-muted);
    border-radius: 0;
  }
  .un-cat-chip-move { padding: 3px 4px; font-size: 10px; }
  .un-cat-chip-del:hover { color: var(--danger); background: transparent; }
  .un-cat-chip-move:hover:not(:disabled) { color: var(--primary); background: transparent; }
  .un-cat-chip.active .un-cat-chip-del, .un-cat-chip.active .un-cat-chip-move { color: var(--primary-contrast, #fff); opacity: 0.85; }
  .un-cat-chip.active .un-cat-chip-del:hover { opacity: 1; color: #fecaca; }
  .un-cat-chip.active .un-cat-chip-move:hover:not(:disabled) { opacity: 1; }
  .un-cat-add {
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }
  .un-cat-add input {
    width: 116px;
    padding: 4px 9px;
    font-size: 12px;
    border-radius: 999px;
  }
  .un-lore-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
    gap: 10px;
    margin-top: 12px;
  }
  .un-lore-card {
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--surface-sub);
    padding: 11px 12px;
    display: flex;
    flex-direction: column;
  }
  .un-lore-card .action-row {
    margin-top: auto !important;
    padding-top: 8px;
  }
  .un-lore-card.starred {
    border-color: var(--warn-border);
    background: var(--warn-soft);
  }
  .un-lore-card.selectable { cursor: pointer; }
  .un-lore-card.selected {
    border-color: var(--primary);
    background: var(--primary-soft);
    box-shadow: 0 0 0 1.5px var(--primary-border);
  }
  .un-lore-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    margin-bottom: 6px;
  }
  .un-lore-keywords {
    font-size: 11.5px;
    color: var(--primary);
    font-weight: 600;
    margin-bottom: 6px;
  }
  .un-lore-body {
    font-size: 12.5px;
    white-space: pre-wrap;
    word-break: break-word;
    color: var(--text-sub);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 8px 10px;
    line-height: 1.55;
    max-height: 180px;
    overflow-y: auto;
  }
  .un-lore-formula {
    font-size: 11.5px;
    color: var(--primary);
    background: var(--primary-soft);
    border: 1px solid var(--primary-border);
    border-radius: 8px;
    padding: 6px 10px;
    margin-bottom: 8px;
    line-height: 1.45;
    font-weight: 600;
  }
  .un-lore-status-wrap {
    margin-top: 8px;
  }
  .un-lore-status-label {
    display: block;
    font-size: 11.5px;
    font-weight: 700;
    color: var(--text-muted);
    margin-bottom: 4px;
  }
  .un-lore-status-preview {
    margin-top: 6px;
    font-size: 11.5px;
    color: var(--text-muted);
    background: var(--surface);
    border: 1px dashed var(--border-strong);
    border-radius: 7px;
    padding: 5px 8px;
    line-height: 1.45;
    word-break: break-word;
  }
  .un-lore-status-tag {
    display: inline-block;
    font-weight: 700;
    color: var(--primary);
    margin-right: 4px;
  }
  .un-lore-empty {
    text-align: center;
    color: var(--text-muted);
    padding: 26px 12px;
    font-size: 13px;
    border: 1px dashed var(--border-strong);
    border-radius: 10px;
  }
  @media (max-width: 640px) {
    .un-lore-grid { grid-template-columns: 1fr; }
  }

  /* 타임라인 & 감정선 분석실 (기억관리소 통합) */
  .un-tl-grid-2 {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    gap: 14px;
    align-items: start;
    width: 100%;
  }
  .un-tl-grid-2 > * { min-width: 0; }
  .un-tl-chip-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    align-items: center;
  }
  .un-tl-pill-check {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--surface-sub);
    color: var(--text-sub);
    cursor: pointer;
    font-size: 12px;
    font-weight: 600;
    user-select: none;
    transition: border-color 0.12s, background 0.12s, color 0.12s;
  }
  .un-tl-pill-check:hover { background: var(--surface-hover); }
  .un-tl-pill-check.checked {
    background: var(--primary-soft);
    border-color: var(--primary-border);
    color: var(--primary);
  }
  .un-tl-pill-check.append-on {
    background: var(--success-soft);
    border-color: var(--success-border);
    color: var(--success);
  }
  .un-tl-pill-check input { width: auto; margin: 0; accent-color: var(--primary); }
  .un-tl-pill-check.append-on input { accent-color: var(--success); }
  .un-tl-source-controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    flex-wrap: wrap;
    padding: 9px 11px;
    border: 1px solid var(--border);
    border-radius: var(--radius-sm);
    background: var(--surface-sub);
  }
  .un-tl-source-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
  }
  .un-tl-tall-textarea {
    min-height: 460px;
  }
  @media (max-width: 1024px) {
    .un-tl-grid-2 { grid-template-columns: 1fr; }
  }
  @media (max-width: 960px), (max-height: 620px) {
    .un-tl-tall-textarea { min-height: 260px; }
  }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Skeleton Markup ---------- */
  function renderSkeleton(panelEl) {
    rootEl = panelEl;
    panelEl.innerHTML = `
      <div class="un-subtabs">
        <button type="button" class="un-subtab-btn active" data-un-subtab="merge">✍️ 병합 작업실</button>
        <button type="button" class="un-subtab-btn" data-un-subtab="episodes">🎞️ 에피소드 보관함 <span id="epTabCountBadge" class="un-tab-badge">0</span></button>
        <button type="button" class="un-subtab-btn" data-un-subtab="timeline">🗺️ 타임라인 &amp; 감정정리</button>
        <button type="button" class="un-subtab-btn" data-un-subtab="lore">📚 미니 로어북 <span id="loreTabCountBadge" class="un-tab-badge">0</span></button>
        <button type="button" class="un-subtab-btn" data-un-subtab="memo">📝 보조 메모장 <span id="memoTabBadge" class="un-tab-badge hidden">0자</span></button>
      </div>

      <!-- Sub-tab 1: Merge Studio -->
      <div id="unPanel-merge" class="un-subpanel">
        <!-- 1. Target Chars & Custom Presets Bar -->
        <section class="card target-bar">
          <div class="target-input-group">
            <span class="target-label">🎯 작품 목표 글자 수</span>
            <input id="targetCharsInput" class="target-num-input" type="number" min="200" max="30000" step="50" value="1000" />
            <span class="target-label">자</span>
            <span id="groupDefaultHint" class="hint-pill"></span>
          </div>
          <div class="preset-area">
            <div id="presetChipsContainer" style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"></div>
            <div class="preset-add-inline">
              <input id="newPresetInput" type="number" min="200" max="30000" step="50" placeholder="숫자 추가" />
              <button id="addPresetBtn" class="btn-xs btn-soft" title="빠른 설정 버튼 추가">+ 추가</button>
            </div>
          </div>
        </section>

        <!-- 2. Turn Tracker & Quick Memo Bar -->
        <section class="card turn-bar">
          <div class="turn-item">
            <label for="turnNoteInput" class="turn-label">📝 유저노트</label>
            <input id="turnNoteInput" class="turn-input" type="text" placeholder="예: 120턴" title="마지막으로 유저노트를 갱신한 턴 수" />
          </div>
          <div class="turn-item">
            <label for="turnStatusInput" class="turn-label">📊 상태창</label>
            <input id="turnStatusInput" class="turn-input" type="text" placeholder="예: 120턴" title="마지막으로 상태창을 갱신·투입한 턴 수" />
          </div>
          <div class="turn-item turn-memo-item">
            <label for="turnQuickMemoInput" class="turn-label">💬 자유메모</label>
            <input id="turnQuickMemoInput" class="turn-memo-input" type="text" placeholder="예: 5/12 저녁 · 카페에서 재회 · 다음엔 공원 산책 전개" />
          </div>
        </section>

        <!-- 3. Collapsible Pinned Core Events Panel ([핵심]) -->
        <section class="card collapsible-card">
          <button id="pinnedEventsToggleBtn" class="collapsible-toggle" type="button">
            <div class="collapsible-toggle-left">
              <span id="pinnedEventsArrow">▸</span>
              <span style="font-weight:700;font-size:13.5px;">📌 절대 잊으면 안 되는 핵심 이벤트</span>
              <span id="pinnedEventsBudgetPill" class="badge">미사용</span>
            </div>
            <span style="font-size:11.5px;color:var(--text-muted);">접기/펼치기</span>
          </button>
          <div id="pinnedEventsBody" class="collapsible-body hidden">
            <div class="collapsible-body-bar">
              <span style="font-size:12px;color:var(--text-muted);">
                핵심 이벤트는 작품의 목표 글자 수에서 자동으로 차감되어 AI에게 남은 분량만 배정하며, 병합·재압축 완료 후 <b>[핵심]</b> 섹션으로 원문 그대로 자동 부착됩니다 (AI가 임의로 삭제·수정할 확률 0%).
              </span>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button id="applyPinnedToStep3Btn" class="btn-xs btn-soft" type="button">📌 STEP 3에 핵심 반영</button>
                <button id="cleanPinnedBtn" class="btn-xs" type="button">🧹 기호 세탁</button>
                <button id="clearPinnedBtn" class="btn-xs" type="button">비우기</button>
              </div>
            </div>
            <div id="pinnedBudgetBreakdown" class="pinned-budget-bar">
              핵심 블록(제목+줄바꿈 포함): 0자 | AI 병합 가용: 1,000자 | 작품 총 한도: 1,000자
            </div>
            <textarea id="pinnedEventsInput" rows="3" placeholder="예: 홍길동과는 고등학교 동창 사이&#10;유저는 한국도서관 2층에 자주 방문함"></textarea>
          </div>
        </section>

        <!-- 4. STEP 1 -->
        <section class="card">
          <div class="step-head" style="margin-bottom:0;">
            <div class="step-head-left">
              <span class="step-tag">STEP 1</span>
              <div>
                <h2 class="step-title">1단계 OOC 리포트 추출 지시문 <span style="font-weight:500;font-size:12px;color:var(--text-muted);">(선택)</span></h2>
                <p class="step-desc">앵챗에 복사해 리포트를 받거나, 북마클릿으로 복사한 대화 원본을 바로 아래 STEP 2에 붙여넣으세요.</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="editPrompt1Btn" class="btn-sm">📝 지시문 수정</button>
              <button id="togglePrompt1PreviewBtn" class="btn-sm">미리보기</button>
              <button id="copyPrompt1Btn" class="btn-success btn-sm">📋 1단계 OOC 지시문 복사</button>
            </div>
          </div>
          <div id="prompt1PreviewBox" class="prompt-preview-box hidden"></div>
        </section>

        <!-- 5. STEP 2 & STEP 3 -->
        <div class="steps-grid">
          <!-- STEP 2 -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">STEP 2</span>
                <h2 class="step-title">유저노트 &amp; 새 리포트·대화 병합</h2>
              </div>
              <div class="step-head-right">
                <span id="step2SaveStatus" style="font-size:12px;color:var(--text-muted);">자동 저장됨</span>
                <button id="historyBtn" type="button" class="btn-xs" title="현재 작품의 유저노트 저장 히스토리 보기·복원">🕒 히스토리</button>
              </div>
            </div>

            <div class="field-group">
              <div class="field-header">
                <div class="field-label">
                  <span>현재 저장된 유저노트</span>
                  <span id="currentNoteCountBadge" class="badge">0 / 1000자</span>
                </div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn-xs" data-expand-target="currentNoteInput">↕️ 넓게 보기</button>
                  <button id="copyCurrentNoteBtn" class="btn-xs">📋 복사</button>
                  <button id="clearCurrentNoteBtn" class="btn-xs">초기화</button>
                </div>
              </div>
              <textarea id="currentNoteInput" rows="10" placeholder="기존 유저노트가 있다면 여기에 붙여넣으세요. (첫 작성이라면 비워두셔도 됩니다)"></textarea>
            </div>

            <div class="field-group">
              <div class="field-header">
                <div class="field-label">
                  <span>새 리포트 / 대화 원본</span>
                  <span id="newReportCountBadge" class="badge">0자</span>
                </div>
                <div style="display:flex;gap:5px;flex-wrap:wrap;">
                  <button type="button" class="btn-xs" data-expand-target="newReportInput">↕️ 넓게 보기</button>
                  <button id="clearNewReportBtn" class="btn-xs">비우기</button>
                </div>
              </div>
              <textarea id="newReportInput" rows="7" placeholder="STEP 1 OOC 리포트 또는 북마클릿으로 복사한 대화 원본(10~20턴 권장)을 여기에 붙여넣으세요.&#10;제작자·커스텀 상태창이 섞여 있어도 날짜만 참고하고 메타 문구는 자동 제외합니다."></textarea>
              <div class="step2-option-box">
                <div class="step2-option-row">
                  <label>
                    <input id="autoClearReportChk" type="checkbox" checked />
                    <span>🧹 STEP 3 저장 시 STEP 2 리포트·대화 원본 자동 비우기 (중복 병합 방지)</span>
                  </label>
                </div>
              </div>
            </div>

            <div class="action-row">
              <button id="runMergeBtn" class="btn-primary grow">
                <span id="mergeSpinner" class="spinner hidden"></span>
                <span>✨ API 자동 병합</span>
              </button>
              <button id="copyManualMergeBtn" class="btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 병합 프롬프트 복사">📋 수동 병합 프롬프트 복사</button>
            </div>
          </section>

          <!-- STEP 3 -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">STEP 3</span>
                <h2 class="step-title">결과 검수 · 기호 세탁 · 저장</h2>
              </div>
              <div class="step-head-right">
                <button type="button" class="btn-xs" data-expand-target="resultNoteInput">↕️ 넓게 보기</button>
                <button id="toggleCompareBtn" class="btn-xs" title="기존 유저노트와 새 결과 나란히 대조">🔀 전·후 비교</button>
                <button id="undoResultBtn" class="btn-xs btn-warn-soft hidden">↩️ 직전 복구</button>
                <button id="clearResultBtn" class="btn-xs">비우기</button>
              </div>
            </div>

            <div class="diag-bar">
              <span id="resultCountBadge" class="badge">0 / 1000자</span>
              <span id="symbolStatusBadge" class="badge ok">✅ 금지 기호 없음</span>
            </div>

            <!-- Side-by-Side Comparison Panel -->
            <div id="comparePanel" class="compare-panel hidden">
              <div id="compareMissingAlerts" class="compare-alerts"></div>
              <div class="compare-grid">
                <div class="compare-col">
                  <div class="compare-col-head">
                    <span>기존 저장본 (STEP 2)</span>
                    <span id="compareBeforeMeta" style="color:var(--text-muted);">0자</span>
                  </div>
                  <div id="compareBeforeText" class="compare-col-body"></div>
                </div>
                <div class="compare-col">
                  <div class="compare-col-head">
                    <span>새 결과본 (STEP 3)</span>
                    <span id="compareAfterMeta" style="color:var(--primary);">0자</span>
                  </div>
                  <div id="compareAfterText" class="compare-col-body"></div>
                </div>
              </div>
            </div>

            <textarea id="resultNoteInput" rows="14" placeholder="AI 병합 결과가 여기에 표시됩니다.&#10;외부 웹 AI에서 받은 결과를 붙여넣어 글자 수·금지 기호 검수 및 세탁만 활용하실 수도 있습니다."></textarea>

            <div class="action-row">
              <button id="oneClickFinishBtn" class="btn-success grow" title="금지 기호 세탁 + STEP 2 저장(히스토리 기록) + 클립보드 복사 한 번에 실행">⚡ 세탁 + 저장 + 복사</button>
              <button id="cleanSymbolsBtn" class="btn-sm">🧹 기호 세탁</button>
            </div>
            <div class="action-row" style="margin-top:8px;">
              <button id="recompressBtn" class="btn-warn-soft grow">
                <span id="recompressSpinner" class="spinner hidden"></span>
                <span id="recompressBtnLabel">📉 950자 이내 API 재압축</span>
              </button>
              <button id="saveToStep2Btn" class="btn-sm">💾 STEP 2 저장</button>
              <button id="copyResultBtn" class="btn-sm">📋 복사</button>
            </div>
            <div class="action-row" style="margin-top:8px;">
              <button id="chapterCloseBtn" class="btn-soft grow" title="큰 사건(챕터)이 끝났을 때 최근 [서사]를 흐름:으로 승격하고 해소된 [장치]를 정리해 다음 챕터 공간을 확보합니다">
                <span id="chapterCloseSpinner" class="spinner hidden"></span>
                <span>🗜️ 챕터 마감 압축 (단기→흐름:)</span>
              </button>
              <button id="copyChapterClosePromptBtn" class="btn-sm" title="API 없이 외부 웹 AI에 붙여넣을 챕터 마감 압축 프롬프트 복사">📋 마감 프롬프트</button>
            </div>
          </section>
        </div>
      </div>

      <!-- Sub-tab 2: Episode Archive (Wide Card Grid) -->
      <div id="unPanel-episodes" class="un-subpanel hidden">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">EPISODE</span>
              <div>
                <h2 class="step-title">🎞️ 에피소드 보관함 · <span id="episodeWorkTitle"></span></h2>
                <p class="step-desc">유저노트 밖 과거 사건을 카드로 보관하고, 한참 뒤 턴에서 자연스러운 소설체 상세 회상 지문으로 1초 만에 꺼내 쓰세요.</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="epToggleSortBtn" type="button" class="btn-sm">↕️ 순서</button>
              <button id="epToggleSelectBtn" type="button" class="btn-sm">☑️ 일괄 선택</button>
              <button id="epAddNewBtn" type="button" class="btn-primary btn-sm">+ 새 에피소드 추가</button>
              <button id="epToggleImportBtn" type="button" class="btn-soft btn-sm">📥 텍스트 가져오기</button>
            </div>
          </div>

          <div class="ep-extract-panel">
            <div class="field-header" style="margin-bottom:6px;">
              <div class="field-label">
                <span>🎞️ 리포트 · 대화 원본에서 에피소드 단독 추출 (0~4개)</span>
                <span id="epSourceCountBadge" class="badge">0자</span>
              </div>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button id="epPullStep2Btn" type="button" class="btn-xs btn-soft" title="병합 작업실 STEP 2 원본 또는 방금 저장·비우기된 직전 병합 원본 불러오기">📥 STEP 2 원본 가져오기</button>
                <button type="button" class="btn-xs" data-expand-target="epSourceInput">↕️ 넓게 보기</button>
                <button id="epClearSourceBtn" type="button" class="btn-xs">비우기</button>
              </div>
            </div>
            <textarea id="epSourceInput" rows="4" placeholder="1단계 OOC 리포트 또는 북마클릿 대화 원본을 붙여넣어 에피소드만 단독 추출하세요.&#10;비워두고 실행하면 STEP 2 원본(또는 방금 병합·저장 후 자동 비우기된 직전 원본)을 자동으로 불러와 사용합니다."></textarea>
            <div class="action-row" style="margin-top:8px;">
              <button id="epApiExtractBtn" type="button" class="btn-sm btn-primary">
                <span id="epExtractSpinner" class="spinner hidden"></span>
                <span>✨ API 에피소드 추출</span>
              </button>
              <button id="epManualExtractCopyBtn" type="button" class="btn-sm btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 에피소드 추출 프롬프트 복사">📋 수동 추출 프롬프트 복사</button>
              <button id="epEditPromptBtn" type="button" class="btn-sm">📝 지시문 수정</button>
            </div>
          </div>

          <!-- Collapsible Paste Import Box -->
          <div id="epImportBox" class="hidden" style="padding:13px;margin-bottom:12px;border:1px solid var(--primary-border);border-radius:10px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:6px;">
              <span class="field-label">📥 외부 웹 AI 답변([EP] 형식) 붙여넣기</span>
              <button id="epCloseImportBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <textarea id="epImportTextarea" rows="5" placeholder="외부 웹 AI에서 받은 [EP] ... [/EP] 또는 ===EPISODE=== 결과를 그대로 붙여넣으세요."></textarea>
            <div class="action-row" style="margin-top:8px;">
              <div style="flex:1;"></div>
              <button id="epRunImportBtn" type="button" class="btn-primary btn-sm">✂️ 자동 파싱 · 보관함 저장</button>
            </div>
          </div>

          <!-- Collapsible Add/Edit Episode Form -->
          <div id="epFormBox" class="hidden" style="padding:13px;margin-bottom:12px;border:1px solid var(--primary-border);border-radius:10px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:8px;">
              <span id="epFormTitle" class="field-label">➕ 새 에피소드 카드</span>
              <button id="epCancelFormBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div class="ep-form-grid">
              <input id="epTitleInput" type="text" placeholder="제목 (예: 바다의 약속)" />
              <input id="epWhenInput" type="text" placeholder="시점/날짜 (선택 · 예: 7/28 밤)" />
            </div>
            <div class="ep-form-grid">
              <input id="epWhoKnowsInput" type="text" placeholder="아는 사람 (예: 유저, B / A는 모름)" />
              <input id="epKeywordsInput" type="text" placeholder="키워드 (쉼표 구분 · 예: B, 바다, 약속)" />
            </div>
            <textarea id="epSummaryInput" rows="4" placeholder="상세 회상 지문 (2~4문장 소설체 · '~던 기억이 떠올랐다' 회상 표현 포함 · 모르는 인물이 있으면 비밀임을 자연스럽게 녹여 작성)"></textarea>
            <div class="action-row" style="margin-top:8px;">
              <div style="flex:1;"></div>
              <button id="epSaveFormBtn" type="button" class="btn-primary btn-sm">💾 카드 저장</button>
            </div>
          </div>

          <!-- Search & Count -->
          <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap;">
            <input id="epSearchInput" type="text" placeholder="🔍 인물, 키워드, 제목, 내용 검색..." style="flex:1;min-width:180px;height:34px;padding:5px 11px;font-size:13px;" />
            <span id="epListCountBadge" class="badge">0개</span>
          </div>

          <!-- Auto-collected #Keyword Filter Chips -->
          <div id="epKeywordFilterBar" class="ep-kw-chip-bar hidden"></div>

          <!-- Episode Sort Banner -->
          <div id="epSortBanner" class="grid-sort-banner hidden">
            <span>⋮⋮ 손잡이 드래그 · ▲▼로 에피소드 순서 변경</span>
            <div style="display:flex;gap:5px;flex-wrap:wrap;">
              <button id="epReverseOrderBtn" type="button" class="btn-xs">⇅ 순서 뒤집기</button>
              <button id="epExitSortBtn" type="button" class="btn-xs btn-primary">완료</button>
            </div>
          </div>

          <!-- Episode Bulk Action Bar -->
          <div id="epBulkBar" class="ep-bulk-bar hidden">
            <div class="ep-bulk-group">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;user-select:none;">
                <input id="epSelectAllChk" type="checkbox" class="item-pick-chk" />
                <span>현재 목록 전체 선택</span>
              </label>
              <span id="epSelectedCountBadge" class="badge ok">0개 선택</span>
            </div>
            <div class="ep-bulk-group">
              <input id="epBulkKwInput" type="text" placeholder="키워드 입력 (예: 바다)" />
              <button id="epBulkAddKwBtn" type="button" class="btn-xs btn-soft">+ 키워드 추가</button>
              <button id="epBulkRemoveKwBtn" type="button" class="btn-xs">- 키워드 제거</button>
              <button id="epBulkCopyOocBtn" type="button" class="btn-xs btn-success">📖 상세 지문 복사</button>
              <button id="epBulkCopyBriefingBtn" type="button" class="btn-xs btn-soft" title="선택한 에피소드를 짧은 OOC 기억 브리핑으로 묶어 복사">💬 OOC 브리핑 복사</button>
              <button id="epBulkChapterApiBtn" type="button" class="btn-xs btn-primary" title="선택한 에피소드 여러 개를 1개의 장기 챕터 카드로 압축">
                <span id="epChapterSpinner" class="spinner hidden"></span>
                <span>📦 챕터 장기압축 (API)</span>
              </button>
              <button id="epBulkChapterManualBtn" type="button" class="btn-xs" title="API 없이 외부 웹 AI용 챕터 장기압축 프롬프트 복사">📋 챕터 프롬프트</button>
              <button id="epBulkDeleteBtn" type="button" class="btn-xs btn-danger-soft">🗑️ 선택 삭제</button>
            </div>
          </div>

          <div id="epListContainer" class="ep-grid"></div>
        </section>
      </div>

      <!-- Sub-tab 3: Timeline & Relation Map (기억관리소 통합 · 에피소드 · 유저노트 · 히스토리 교차 분석) -->
      <div id="unPanel-timeline" class="un-subpanel hidden">
        <!-- Source & Mode Selector Card -->
        <section class="card" style="padding:14px 16px;">
          <div class="step-head" style="margin-bottom:10px;">
            <div class="step-head-left">
              <span class="step-tag">ARCHIVE</span>
              <div>
                <h2 class="step-title">타임라인 &amp; 관계·감정선 분석실</h2>
                <p class="step-desc">에피소드 보관함(핵심 사건·아는 사람)·STEP 2 유저노트·과거 히스토리를 조합해 연표와 감정선 변화 궤적을 정리합니다.</p>
              </div>
            </div>
            <span id="unTlStatusPill" class="badge ok">연동 준비</span>
          </div>

          <div class="un-tl-source-controls">
            <div class="un-tl-source-group">
              <span style="font-size:12px;font-weight:700;color:var(--text-muted);">분석 재료:</span>
              <label class="un-tl-pill-check" id="unTlUseEpLabel" title="구체적인 과거 사건·대사·아는 사람(정보 비대칭)을 연표 메인 재료로 포함">
                <input id="unTlUseEpChk" type="checkbox" checked />
                <span id="unTlUseEpText">🎞️ 에피소드 보관함 (0건)</span>
              </label>
              <label class="un-tl-pill-check" id="unTlUseNoteLabel" title="현재 관계·흐름·최신 시점·장치를 함께 포함">
                <input id="unTlUseNoteChk" type="checkbox" checked />
                <span id="unTlUseNoteText">📝 STEP 2 유저노트 (0자)</span>
              </label>
              <label class="un-tl-pill-check" id="unTlUseHistLabel" title="과거 저장 히스토리(초기·중기·직전)를 비교해 태도·감정선 변화 궤적 추출">
                <input id="unTlUseHistChk" type="checkbox" checked />
                <span id="unTlUseHistText">🕒 히스토리 비교 (0건)</span>
              </label>
            </div>
            <div class="un-tl-source-group">
              <label class="un-tl-pill-check" id="unTlAppendLabel" title="켜두면 아래 칸에 이미 적힌 정리본을 유지한 채 새로 추가된 사건·변화만 덧붙여 갱신합니다">
                <input id="unTlAppendChk" type="checkbox" />
                <span>➕ 기존 정리본 이어쓰기</span>
              </label>
            </div>
          </div>
          <div id="unTlSourceBanner" class="form-help" style="margin-top:8px;"></div>
        </section>

        <!-- 2-Column Workspace Cards -->
        <div class="un-tl-grid-2">
          <!-- Left: Event Timeline -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">TIMELINE</span>
                <div>
                  <h2 class="step-title">📅 사건 타임라인</h2>
                  <p class="step-desc">에피소드 보관함 중심 + 유저노트 시점으로 시간순 연표·떡밥을 정리합니다.</p>
                </div>
              </div>
              <div class="un-tl-chip-row">
                <button type="button" class="btn-xs" data-expand-target="unTimelineOut">↕️ 넓게 보기</button>
                <button id="unUndoTlBtn" type="button" class="btn-xs btn-warn-soft hidden">↩️ 직전 복구</button>
                <button id="unCopyTimelineBtn" type="button" class="btn-xs btn-success">📋 결과 복사</button>
                <button id="unClearTimelineBtn" type="button" class="btn-xs">비우기</button>
              </div>
            </div>

            <textarea id="unTimelineOut" class="un-tl-tall-textarea" rows="16" placeholder="[✨ API 사건 연표 정리] 버튼을 누르거나 [📋 수동 연표 프롬프트 복사]로 외부 웹 AI에서 정리해 보세요."></textarea>

            <div class="action-row">
              <button id="unGenTimelineBtn" type="button" class="btn-primary grow">
                <span id="unTlSpinner" class="spinner hidden"></span>
                <span>✨ API 사건 연표 정리</span>
              </button>
              <button id="unCopyTlManualBtn" type="button" class="btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 연표 정리 프롬프트 복사">📋 수동 연표 프롬프트 복사</button>
            </div>
          </section>

          <!-- Right: Relationship & Emotion Arc -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">RELATION</span>
                <div>
                  <h2 class="step-title">💞 인물 관계 &amp; 감정선 변화</h2>
                  <p class="step-desc">히스토리(과거→현재)와 에피소드(아는 사람)를 교차해 변화 궤적을 분석합니다.</p>
                </div>
              </div>
              <div class="un-tl-chip-row">
                <button type="button" class="btn-xs" data-expand-target="unRelationOut">↕️ 넓게 보기</button>
                <button id="unUndoRelBtn" type="button" class="btn-xs btn-warn-soft hidden">↩️ 직전 복구</button>
                <button id="unCopyRelationBtn" type="button" class="btn-xs btn-success">📋 결과 복사</button>
                <button id="unClearRelationBtn" type="button" class="btn-xs">비우기</button>
              </div>
            </div>

            <textarea id="unRelationOut" class="un-tl-tall-textarea" rows="16" placeholder="[✨ API 관계·감정선 분석] 버튼을 누르거나 [📋 수동 감정선 프롬프트 복사]로 외부 웹 AI에서 정리해 보세요."></textarea>

            <div class="action-row">
              <button id="unGenRelationBtn" type="button" class="btn-primary grow">
                <span id="unRelSpinner" class="spinner hidden"></span>
                <span>✨ API 관계·감정선 분석</span>
              </button>
              <button id="unCopyRelManualBtn" type="button" class="btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 감정선 분석 프롬프트 복사">📋 수동 감정선 프롬프트 복사</button>
            </div>
          </section>
        </div>
      </div>

      <!-- Sub-tab 4: Mini Lorebook (기억관리소 통합 · 6종 카테고리 · 참고 투입/상태창용/스포방지OOC) -->
      <div id="unPanel-lore" class="un-subpanel hidden">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">LOREBOOK</span>
              <div>
                <h2 class="step-title">📚 미니 로어북 &amp; 조연 도감 · <span id="loreWorkTitle"></span></h2>
                <p class="step-desc">유저노트에 다 못 넣는 조연·장소·아이템·조직·규칙은 참고 투입(<code>[참고: 제목 - 내용]</code>)이나 상태창용 1줄 복사로 깔끔하게 활용하고, 떡밥·비밀은 스포 방지 OOC로 안전하게 투입합니다.</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="unToggleLoreSortBtn" type="button" class="btn-sm">↕️ 순서</button>
              <button id="unToggleLoreSelectBtn" type="button" class="btn-sm">☑️ 일괄 선택</button>
              <button id="unToggleLoreFormBtn" type="button" class="btn-primary btn-sm">+ 새 카드 추가</button>
              <button id="unCopyAllLoreBtn" type="button" class="btn-sm">📋 전체 복사</button>
              <button id="unSummarizeLoreBtn" type="button" class="btn-primary btn-sm">
                <span id="unLoreSpinner" class="spinner hidden"></span>
                <span>✨ API 압축 정리</span>
              </button>
              <button id="unCopyLoreManualBtn" type="button" class="btn-soft btn-sm" title="API 없이 외부 웹 AI에 붙여넣을 로어북 압축 프롬프트 복사">📋 수동 압축 프롬프트 복사</button>
              <button id="unToggleLoreAiBtn" type="button" class="btn-sm" title="API 또는 수동 압축 로어북 결과창 열기/닫기">📄 압축 결과창</button>
            </div>
          </div>

          <div id="unLoreFormBox" class="hidden" style="padding:14px;margin-bottom:14px;border:1px solid var(--primary-border);border-radius:11px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:10px;">
              <span id="unLoreFormTitle" class="field-label">➕ 새 로어북 카드 등록</span>
              <button id="unCancelLoreFormBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div class="studio-form-grid-3">
              <select id="unLoreCatInput"></select>
              <input id="unLoreTitleInput" type="text" placeholder="이름 (예: 홍길동)" />
              <input id="unLoreKeywordsInput" type="text" placeholder="키워드/태그 (예: 동창, 카페, 조력자, 장난기)" />
            </div>
            <div id="unLoreFormulaHint" class="un-lore-formula">💡 작성 공식: 나이·외형 / 관계 / 남들 앞 겉모습 / 유저 앞 태도·말투</div>
            <textarea id="unLoreContentInput" rows="3" placeholder="예: 27세·안경·단정한 셔츠 / 유저의 대학 동창이자 단골 카페 사장 / 손님 앞에선 예의 바르고 차분함 / 유저와 단둘일 땐 장난기 많고 편한 반말투로 속마음을 잘 털어놓음"></textarea>
            <div id="unLoreStatusSummaryWrap" class="un-lore-status-wrap">
              <label for="unLoreStatusSummaryInput" class="un-lore-status-label">📊 상태창용 1줄 요약 <span style="font-weight:500;">(선택 · 비워두면 위 내용 그대로 사용)</span></label>
              <textarea id="unLoreStatusSummaryInput" rows="2" placeholder="비워두면 내용 그대로 사용 (예: 27·안경·대학 동창 카페 사장 / 손님 앞 차분, 유저와 단둘일 땐 장난기 많은 반말투)"></textarea>
            </div>
            <div class="action-row" style="margin-top:8px;">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;">
                <input id="unLoreStarInput" type="checkbox" style="width:auto;" />
                <span>⭐ 핵심 카드로 상단 강조</span>
              </label>
              <div style="flex:1;"></div>
              <button id="unSaveLoreBtn" type="button" class="btn-primary btn-sm">💾 카드 저장</button>
            </div>
          </div>

          <div id="unLoreAiBox" class="hidden" style="padding:12px;margin-bottom:14px;border:1px solid var(--success-border);border-radius:10px;background:var(--success-soft);">
            <div class="field-header">
              <span class="field-label">✨ 압축 로어북 결과 <span style="font-weight:500;font-size:11.5px;color:var(--text-muted);">(작품별 자동 저장)</span></span>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn-xs" data-expand-target="unLoreAiOutput">↕️ 넓게 보기</button>
                <button id="unCleanLoreAiBtn" type="button" class="btn-xs">🧹 기호 세탁</button>
                <button id="unCopyLoreAiBtn" type="button" class="btn-xs btn-success">📋 복사</button>
                <button id="unClearLoreAiBtn" type="button" class="btn-xs">비우기</button>
                <button id="unCloseLoreAiBtn" type="button" class="btn-xs">닫기</button>
              </div>
            </div>
            <textarea id="unLoreAiOutput" rows="6" placeholder="API 압축 정리 결과 또는 외부 웹 AI에서 받은 압축 로어북을 여기에 붙여넣으세요.&#10;작품별로 자동 저장되며 [🧹 기호 세탁] 후 바로 복사할 수 있습니다."></textarea>
          </div>

          <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;min-width:220px;">
              <div id="unLoreFilterBar" class="un-lore-chip-row"></div>
              <div class="un-cat-add">
                <input id="unLoreNewCatInput" type="text" placeholder="카테고리 추가" maxlength="20" />
                <button id="unLoreAddCatBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
              </div>
            </div>
            <input id="unLoreSearchInput" type="text" class="studio-search-input" placeholder="🔍 이름, 키워드, 내용 검색..." />
          </div>

          <!-- Lorebook Sort Banner -->
          <div id="unLoreSortBanner" class="grid-sort-banner hidden">
            <span>⋮⋮ 드래그·▲▼로 카드 순서 변경 / 카테고리 ◀▶로 순서 변경 (⭐ 중요 카드는 상단 그룹 내 정렬)</span>
            <button id="unExitLoreSortBtn" type="button" class="btn-xs btn-primary">완료</button>
          </div>

          <!-- Lorebook Bulk Action Bar -->
          <div id="unLoreBulkBar" class="ep-bulk-bar hidden" style="margin-top:10px;margin-bottom:0;">
            <div class="ep-bulk-group">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;user-select:none;">
                <input id="unLoreSelectAllChk" type="checkbox" class="item-pick-chk" />
                <span>현재 목록 전체 선택</span>
              </label>
              <span id="unLoreSelectedBadge" class="badge ok">0개 선택</span>
            </div>
            <div class="ep-bulk-group">
              <select id="unLoreBulkCatSelect" title="이동할 카테고리" style="width:auto;min-width:115px;padding:4px 8px;font-size:12px;height:28px;"></select>
              <button id="unLoreBulkMoveBtn" type="button" class="btn-xs btn-primary">카테고리 이동</button>
              <button id="unLoreBulkStarBtn" type="button" class="btn-xs btn-soft">⭐ 중요 강조</button>
              <button id="unLoreBulkUnstarBtn" type="button" class="btn-xs">강조 해제</button>
              <button id="unLoreBulkCopyBtn" type="button" class="btn-xs btn-success">📌 선택 참고 복사</button>
              <button id="unLoreBulkStatusCopyBtn" type="button" class="btn-xs btn-soft">📊 선택 상태창 복사</button>
              <button id="unLoreBulkDeleteBtn" type="button" class="btn-xs btn-danger-soft">🗑️ 선택 삭제</button>
            </div>
          </div>

          <div id="unLoreGrid" class="un-lore-grid"></div>
        </section>
      </div>

      <!-- Sub-tab 5: Work Memo (Dedicated Sub-tab) -->
      <div id="unPanel-memo" class="un-subpanel hidden">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">MEMO</span>
              <div>
                <h2 class="step-title">📝 작품별 보조 메모장</h2>
                <p class="step-desc">유저노트 본문에 넣기 힘든 페르소나 설정·상태창 양식·플랫폼 메모를 보관합니다. (AI 병합 미포함 · 자동 저장 &amp; 동기화)</p>
              </div>
            </div>
            <div class="step-head-right">
              <span id="memoCharBadge" class="badge">0자</span>
              <button type="button" class="btn-xs" data-expand-target="workMemoInput">↕️ 넓게 보기</button>
              <button id="copyMemoBtn" class="btn-sm btn-soft" type="button">📋 메모 복사</button>
              <button id="clearMemoBtn" class="btn-xs" type="button">비우기</button>
            </div>
          </div>
          <textarea id="workMemoInput" rows="16" placeholder="예: 유저 페르소나 설정, 자주 쓰는 상태창 양식, 플랫폼별 주의사항 등"></textarea>
        </section>
      </div>
    `;
  }

  function getSafeRange(target) {
    const t = clampChars(target, 1000);
    let safeMax = t <= 1000
      ? Math.max(160, t - Math.min(50, Math.round(t * 0.05)))
      : Math.min(t - 30, Math.round(t * 0.95));
    safeMax = Math.min(safeMax, t);
    let safeMin = Math.max(130, Math.round(t * 0.84));
    if (safeMin >= safeMax) {
      safeMin = Math.max(100, safeMax - 20);
    }
    return { target: t, safeMin, safeMax };
  }

  function getLineGuide(target) {
    if (target <= 1200) {
      return '한 줄 35~55자 개조식. 인물당 2~4줄(다인챗은 2줄), [역학] 1~2줄, [서사] 3~4줄, [장치] 3~5줄로 압축하세요.';
    }
    if (target <= 2200) {
      return '한 줄 40~65자 개조식. 인물당 3~5줄, [역학] 2~3줄, [서사] 5~7줄, [장치] 4~6줄로 핵심 디테일을 균형 있게 담으세요.';
    }
    if (target <= 5500) {
      return '간결한 개조식을 유지하되 인물당 6~10줄(호칭·말투·감정 변화 계기·행동 패턴 상세), [역학] 4~6줄, [서사] 10~15줄, [장치] 6~9줄로 풍부하게 보존하세요.';
    }
    return '간결한 개조식을 유지하되 인물당 10~15줄(세부 심리·인과·관계 이력·습관까지 상세 보존), [역학] 6~8줄, [서사] 15~25줄, [장치] 8~12줄로 아카이브 수준으로 정밀하게 기록하세요.';
  }

  /* ---------- Pinned Core Events ([핵심]) & Exact Character Budget Logic ---------- */
  function formatPinnedBlock(rawText) {
    const cleaned = cleanForbiddenSymbols(rawText || '');
    if (!cleaned) return '';
    return `[핵심]\n${cleaned}`;
  }

  function stripPinnedSection(text) {
    if (!text) return '';
    const normalized = String(text).replace(/\r\n/g, '\n');
    const stripped = normalized.replace(/(?:^|\n)[ \t]*(?:\*{1,2}|#{1,6}[ \t]*)?(?:\[|【)\s*(?:고정|핵심)\s*(?:\]|】)(?:\*{1,2})?[\s\S]*$/, '');
    return stripped.replace(/\n{3,}/g, '\n\n').trim();
  }

  function attachPinnedSection(bodyText, work) {
    const cleanBody = stripPinnedSection(bodyText || '');
    const pinnedBlock = formatPinnedBlock(work.pinnedEvents);
    if (!pinnedBlock) return cleanBody;
    if (!cleanBody) return pinnedBlock;
    return `${cleanBody}\n\n${pinnedBlock}`;
  }

  function getBudgetInfo(work) {
    const target = clampChars(work.targetChars, 1000);
    const pinnedBlock = formatPinnedBlock(work.pinnedEvents);
    const pinnedOverhead = pinnedBlock ? pinnedBlock.length + 2 : 0;
    const aiTarget = Math.max(0, target - pinnedOverhead);
    const tooLarge = pinnedOverhead > 0 && aiTarget < 250;
    const pinnedRatio = target > 0 ? Math.round((pinnedOverhead / target) * 100) : 0;
    const aiRange = getSafeRange(Math.max(200, aiTarget));
    const totalRange = getSafeRange(target);
    return { target, pinnedBlock, pinnedOverhead, aiTarget, tooLarge, pinnedRatio, aiRange, totalRange };
  }

  /* ---------- STEP 3 Local Draft Storage (Refresh Defense) ---------- */
  function loadStep3Drafts() {
    try {
      const raw = localStorage.getItem(STEP3_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      console.warn('Step 3 draft load fallback:', e);
    }
    return {};
  }

  function saveStep3Draft(workId, text) {
    if (!workId) return;
    if (text && text.length > 0) {
      step3Drafts[workId] = text;
    } else {
      delete step3Drafts[workId];
    }
    try {
      localStorage.setItem(STEP3_DRAFT_KEY, JSON.stringify(step3Drafts));
    } catch (e) {
      console.warn('Step 3 draft save failed:', e);
    }
  }

  function getStep3Draft(workId) {
    return String(step3Drafts[workId] || '');
  }

  function setResultNoteValue(text) {
    const val = String(text ?? '');
    document.getElementById('resultNoteInput').value = val;
    saveStep3Draft(getActiveWork().id, val);
    updateStep3Diagnostics();
  }

  function loadEpSourceDrafts() {
    try {
      const raw = localStorage.getItem(EP_SOURCE_DRAFT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      console.warn('Episode source draft load fallback:', e);
    }
    return {};
  }

  function saveEpSourceDraft(workId, text) {
    if (!workId) return;
    if (text && text.length > 0) {
      epSourceDrafts[workId] = text;
    } else {
      delete epSourceDrafts[workId];
    }
    try {
      localStorage.setItem(EP_SOURCE_DRAFT_KEY, JSON.stringify(epSourceDrafts));
    } catch (e) {
      console.warn('Episode source draft save failed:', e);
    }
  }

  function getEpSourceDraft(workId) {
    return String(epSourceDrafts[workId] || '');
  }

  function updateEpSourceBadge() {
    const badge = document.getElementById('epSourceCountBadge');
    const inp = document.getElementById('epSourceInput');
    if (!badge || !inp) return;
    const len = (inp.value || '').trim().length;
    if (len === 0) {
      badge.textContent = '0자';
      badge.className = 'badge';
    } else if (len > 50000) {
      badge.textContent = `${len.toLocaleString()}자 · 분할 권장`;
      badge.className = 'badge danger';
    } else if (len > 30000) {
      badge.textContent = `${len.toLocaleString()}자 · 대용량`;
      badge.className = 'badge warn';
    } else {
      badge.textContent = `${len.toLocaleString()}자`;
      badge.className = 'badge ok';
    }
  }

  function renderPresetChips() {
    const work = getActiveWork();
    const container = document.getElementById('presetChipsContainer');
    if (!container) return;
    container.innerHTML = B.getState().settings.presets.map((num) => `
      <div class="preset-chip ${work.targetChars === num ? 'active' : ''}">
        <button type="button" class="preset-chip-btn" data-action="apply-preset" data-chars="${num}">${num.toLocaleString()}자</button>
        <button type="button" class="preset-chip-del" data-action="remove-preset" data-chars="${num}" title="프리셋 삭제">×</button>
      </div>
    `).join('');
  }

  function renderPinnedEventsState() {
    const work = getActiveWork();
    const body = document.getElementById('pinnedEventsBody');
    const arrow = document.getElementById('pinnedEventsArrow');
    const pill = document.getElementById('pinnedEventsBudgetPill');
    const breakdown = document.getElementById('pinnedBudgetBreakdown');

    if (work.pinnedEventsOpen) {
      body.classList.remove('hidden');
      arrow.textContent = '▾';
    } else {
      body.classList.add('hidden');
      arrow.textContent = '▸';
    }

    const b = getBudgetInfo(work);
    if (b.pinnedOverhead === 0) {
      pill.className = 'badge';
      pill.textContent = '미사용';
      breakdown.className = 'pinned-budget-bar';
      breakdown.textContent = `핵심 블록(제목+줄바꿈 포함): 0자 | AI 병합 가용: ${b.target.toLocaleString()}자 | 작품 총 한도: ${b.target.toLocaleString()}자`;
    } else {
      pill.textContent = `핵심 ${b.pinnedOverhead.toLocaleString()}자 · AI 가용 ${b.aiTarget.toLocaleString()}자 / 총 ${b.target.toLocaleString()}자`;
      if (b.tooLarge) {
        pill.className = 'badge danger';
        breakdown.className = 'pinned-budget-bar danger';
        breakdown.textContent = `⚠️ 핵심 블록: ${b.pinnedOverhead.toLocaleString()}자 | AI 병합 가용: ${b.aiTarget.toLocaleString()}자 (최소 250자 필요!) | 작품 총 한도: ${b.target.toLocaleString()}자`;
      } else if (b.pinnedRatio > 40) {
        pill.className = 'badge warn';
        breakdown.className = 'pinned-budget-bar warn';
        breakdown.textContent = `⚠️ 핵심 블록(총 ${b.pinnedRatio}%): ${b.pinnedOverhead.toLocaleString()}자 | AI 병합 가용: ${b.aiTarget.toLocaleString()}자 | 작품 총 한도: ${b.target.toLocaleString()}자`;
      } else {
        pill.className = 'badge ok';
        breakdown.className = 'pinned-budget-bar';
        breakdown.textContent = `핵심 블록(제목+줄바꿈 포함): ${b.pinnedOverhead.toLocaleString()}자 | AI 병합 가용: ${b.aiTarget.toLocaleString()}자 | 작품 총 한도: ${b.target.toLocaleString()}자`;
      }
    }
  }

  function renderAll() {
    if (!rootEl) return;
    const work = getActiveWork();
    const group = getGroupById(work.groupId);
    const st = B.getState();

    document.getElementById('targetCharsInput').value = work.targetChars;
    const hint = document.getElementById('groupDefaultHint');
    hint.textContent = work.targetChars === group.defaultTargetChars
      ? `(${group.name} 기본값)`
      : `(${group.name} 기본 ${group.defaultTargetChars}자)`;

    document.getElementById('currentNoteInput').value = work.currentNote;
    document.getElementById('newReportInput').value = work.newReport;
    document.getElementById('workMemoInput').value = work.memo;
    document.getElementById('pinnedEventsInput').value = work.pinnedEvents;
    document.getElementById('turnNoteInput').value = work.turnNote || '';
    document.getElementById('turnStatusInput').value = work.turnStatus || '';
    document.getElementById('turnQuickMemoInput').value = work.quickMemo || '';
    document.getElementById('resultNoteInput').value = getStep3Draft(work.id);
    const epSrcEl = document.getElementById('epSourceInput');
    if (epSrcEl) {
      epSrcEl.value = getEpSourceDraft(work.id);
      updateEpSourceBadge();
    }

    const acChk = document.getElementById('autoClearReportChk');
    if (acChk) acChk.checked = st.settings.autoClearReport !== false;
    editingEpisodeId = null;
    document.getElementById('epFormBox')?.classList.add('hidden');
    document.getElementById('epImportBox')?.classList.add('hidden');
    editingLoreId = null;
    document.getElementById('unLoreFormBox')?.classList.add('hidden');
    document.getElementById('unLoreAiBox')?.classList.add('hidden');
    renderMemoState();
    renderPinnedEventsState();
    renderEpisodeList();
    renderTimelineSection();
    renderLoreSection();
    renderPresetChips();
    renderHistoryBtnBadge();
    updateStep2Diagnostics();
    updateStep3Diagnostics();
    document.getElementById('prompt1PreviewBox').textContent = st.settings.prompt1;
    switchUserNoteSubTab(activeUnSubTab);
  }

  function switchUserNoteSubTab(subId) {
    activeUnSubTab = subId;
    document.querySelectorAll('[data-un-subtab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.unSubtab === subId);
    });
    document.querySelectorAll('.un-subpanel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `unPanel-${subId}`);
    });
    if (subId === 'episodes') {
      renderEpisodeList();
    } else if (subId === 'timeline') {
      renderTimelineSection();
    } else if (subId === 'lore') {
      renderLoreSection();
    }
    updateStickyOffsets();
  }

  function renderMemoState() {
    const work = getActiveWork();
    const len = (work.memo || '').trim().length;
    const tabBadge = document.getElementById('memoTabBadge');
    const charBadge = document.getElementById('memoCharBadge');
    if (tabBadge) {
      tabBadge.textContent = `${len.toLocaleString()}자`;
      tabBadge.classList.toggle('hidden', len === 0);
    }
    if (charBadge) {
      charBadge.textContent = `${len.toLocaleString()}자`;
    }
  }

  function renderHistoryBtnBadge() {
    const btn = document.getElementById('historyBtn');
    if (!btn) return;
    const count = (getActiveWork().history || []).length;
    btn.textContent = count > 0 ? `🕒 히스토리 (${count})` : '🕒 히스토리';
  }

  function updateStep2Diagnostics() {
    const work = getActiveWork();
    const len = (document.getElementById('currentNoteInput').value || '').length;
    const badge = document.getElementById('currentNoteCountBadge');
    badge.textContent = `${len.toLocaleString()} / ${work.targetChars.toLocaleString()}자`;
    badge.className = len === 0 ? 'badge' : len > work.targetChars ? 'badge danger' : 'badge ok';

    const repBadge = document.getElementById('newReportCountBadge');
    if (repBadge) {
      const repLen = (document.getElementById('newReportInput').value || '').trim().length;
      if (repLen === 0) {
        repBadge.textContent = '0자';
        repBadge.className = 'badge';
      } else if (repLen > 50000) {
        repBadge.textContent = `${repLen.toLocaleString()}자 · 분할 권장`;
        repBadge.className = 'badge danger';
      } else if (repLen > 30000) {
        repBadge.textContent = `${repLen.toLocaleString()}자 · 대용량`;
        repBadge.className = 'badge warn';
      } else {
        repBadge.textContent = `${repLen.toLocaleString()}자`;
        repBadge.className = 'badge ok';
      }
    }
  }

  function updateStep3Diagnostics() {
    const work = getActiveWork();
    const text = document.getElementById('resultNoteInput').value || '';
    const len = text.length;
    const b = getBudgetInfo(work);

    const countBadge = document.getElementById('resultCountBadge');
    countBadge.textContent = `${len.toLocaleString()} / ${work.targetChars.toLocaleString()}자`;
    if (len === 0) {
      countBadge.className = 'badge';
    } else if (len > work.targetChars) {
      countBadge.className = 'badge danger';
    } else if (len > b.totalRange.safeMax) {
      countBadge.className = 'badge warn';
    } else {
      countBadge.className = 'badge ok';
    }

    const found = detectForbiddenSymbols(text);
    const symBadge = document.getElementById('symbolStatusBadge');
    if (found.length === 0) {
      symBadge.className = 'badge ok';
      symBadge.textContent = '✅ 금지 기호 없음';
    } else {
      symBadge.className = 'badge warn';
      symBadge.textContent = `⚠️ 감지: ${found.join(', ')}`;
    }

    const recompressLabel = document.getElementById('recompressBtnLabel');
    if (b.pinnedOverhead > 0) {
      recompressLabel.textContent = `📉 총 ${(b.aiRange.safeMax + b.pinnedOverhead).toLocaleString()}자 이내 API 재압축 (AI ${b.aiRange.safeMax.toLocaleString()}자 + 핵심)`;
    } else {
      recompressLabel.textContent = `📉 ${b.totalRange.safeMax.toLocaleString()}자 이내 API 재압축`;
    }

    if (compareModeOpen) {
      renderCompareView();
    }
  }

  /* ---------- Comparison View ---------- */
  function extractStructureTags(text) {
    const sections = [];
    const labels = [];
    const secRegex = /^\[([^\]]+)\]/gm;
    let m;
    while ((m = secRegex.exec(text)) !== null) {
      const val = m[1].trim();
      if (val && !sections.includes(val)) sections.push(val);
    }
    const labelRegex = /^(흐름|설정변동|본심|경과|비밀|약속|트리거|갈등|유저)\s*:/gm;
    while ((m = labelRegex.exec(text)) !== null) {
      const val = m[1].trim();
      if (val && !labels.includes(val)) labels.push(val);
    }
    return { sections, labels };
  }

  function renderCompareView() {
    const before = document.getElementById('currentNoteInput').value || '';
    const after = document.getElementById('resultNoteInput').value || '';
    const diff = after.length - before.length;
    const diffStr = diff === 0 ? '변동 없음' : diff > 0 ? `+${diff}자` : `${diff}자`;

    document.getElementById('compareBeforeMeta').textContent = `${before.length.toLocaleString()}자`;
    document.getElementById('compareAfterMeta').textContent = `${after.length.toLocaleString()}자 (${diffStr})`;
    document.getElementById('compareBeforeText').textContent = before || '(기존 저장된 유저노트가 비어 있습니다)';
    document.getElementById('compareAfterText').textContent = after || '(STEP 3 결과 칸이 비어 있습니다)';

    const alertBox = document.getElementById('compareMissingAlerts');
    if (!before.trim() || !after.trim()) {
      alertBox.innerHTML = '';
      return;
    }

    const beforeTags = extractStructureTags(before);
    const afterTags = extractStructureTags(after);
    const missingSections = beforeTags.sections.filter((s) => !afterTags.sections.includes(s));
    const missingLabels = beforeTags.labels.filter((l) => !afterTags.labels.includes(l));

    let alertHtml = '';
    if (missingSections.length > 0) {
      alertHtml += `<div class="compare-alert-box warn">⚠️ 기존 섹션/인물 누락 의심: ${missingSections.map((s) => `[${escapeHtml(s)}]`).join(', ')}</div>`;
    }
    if (missingLabels.length > 0) {
      alertHtml += `<div class="compare-alert-box warn">⚠️ 기존 핵심 라벨 누락 의심: ${missingLabels.map((l) => `${escapeHtml(l)}:`).join(', ')}</div>`;
    }
    if (!alertHtml) {
      alertHtml = `<div class="compare-alert-box ok">✅ 기존 노트의 주요 [섹션/인물]과 핵심 라벨이 새 결과에 모두 유지되었습니다.</div>`;
    }
    alertBox.innerHTML = alertHtml;
  }

  /* ---------- Undo Snapshot for STEP 3 ---------- */
  function saveUndoSnapshot(text) {
    if (text && text.trim()) {
      previousResultText = text;
      document.getElementById('undoResultBtn').classList.remove('hidden');
    }
  }

  function resetUndoSnapshot() {
    previousResultText = '';
    document.getElementById('undoResultBtn').classList.add('hidden');
    prevTimelineText = '';
    prevRelationText = '';
    document.getElementById('unUndoTlBtn')?.classList.add('hidden');
    document.getElementById('unUndoRelBtn')?.classList.add('hidden');
  }

  function resetEpisodeTransientUI() {
    epKeywordFilter = '전체';
    epSearchQuery = '';
    epSelectMode = false;
    epSortMode = false;
    selectedEpisodeIds.clear();
    const sEl = document.getElementById('epSearchInput');
    if (sEl) sEl.value = '';

    loreFilterCat = '전체';
    loreSearchQuery = '';
    editingLoreId = null;
    loreSelectMode = false;
    loreSortMode = false;
    selectedLoreIds.clear();
    const lEl = document.getElementById('unLoreSearchInput');
    if (lEl) lEl.value = '';

    prevTimelineText = '';
    prevRelationText = '';
    document.getElementById('unUndoTlBtn')?.classList.add('hidden');
    document.getElementById('unUndoRelBtn')?.classList.add('hidden');
  }

  /* ---------- Episode Archive Helpers (Standalone Extraction & Import) ---------- */
  function renderEpisodePromptTemplate(work) {
    const existingTitles = (work.episodes || []).slice(-30).map((e) => e.title).filter(Boolean);
    const dupLine = existingTitles.length > 0
      ? `이미 보관된 에피소드 제목(중복 추출 금지): ${existingTitles.join(', ')}`
      : '';
    const targetChars = clampChars(work.targetChars, 1000).toLocaleString();
    const rawTemplate = B.getState().settings.promptEpisode || B.getDefaultPrompts().promptEpisode;
    return rawTemplate
      .replace(/\{\{TARGET_CHARS\}\}/g, targetChars)
      .replace(/\{\{EP_COUNT\}\}/g, '0~4개')
      .replace(/\{\{DUP_LINE\}\}/g, dupLine)
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function buildStandaloneEpisodePrompt(work, reportText) {
    const body = renderEpisodePromptTemplate(work);
    return `당신은 장편 AI 롤플레이의 과거 사건을 기억 카드로 아카이빙하는 전문가입니다.
아래 [OOC 리포트 / 대화 원본]의 사건 중 나중에 다시 꺼내 쓰기 좋은 핵심 에피소드를 다음 규칙에 따라 추출하세요.

${body}

=== [OOC 리포트 / 대화 원본] ===
${(reportText || '').trim()}`;
  }

  function buildEpisodeChapterPrompt(work, episodes) {
    const epBlocks = (episodes || []).map((ep, idx) => {
      const meta = [
        ep.when ? `시점: ${ep.when}` : '',
        ep.whoKnows ? `아는사람: ${ep.whoKnows}` : '',
        ep.keywords ? `키워드: ${ep.keywords}` : ''
      ].filter(Boolean).join(' | ');
      return `${idx + 1}. [${ep.title}]${meta ? ` (${meta})` : ''}
${ep.summary}`;
    }).join('\n\n');

    return `당신은 장편 AI 롤플레이의 단기 에피소드 여러 개를 하나의 장기 챕터 기억 카드로 압축하는 전문가입니다.
아래 [${episodes.length}개의 과거 에피소드 (시간순)]를 하나의 통합 **장기 챕터 카드**로 압축하세요. 없는 사건이나 가짜 날짜를 창작하지 말고, 실제 포함된 사건들의 흐름·전환점·감정 닻·정보 비대칭(누가 알고 누가 모르는지)을 핵심만 유지해 압축하세요.

[출력 형식 - 정확히 아래 형태로만 출력]
===EPISODE===
[EP]
제목: [챕터] 이 구간을 대표하는 짧은 제목 (18자 이내)
시점: 시작~종료 달력 날짜 범위 (예: 7/24~7/28 · 불명확하면 '미상')
키워드: 챕터, 핵심 인물명·장소·소재 쉼표 구분 (# 금지)
아는사람: 이 챕터 핵심 사건의 동석·인지 인물 / 모르는 인물 구분
내용: 채팅 소설 지문에 바로 붙여 쓸 수 있는 자연스러운 소설체 통합 회상 지문 (3~5문장). 첫 문장 또는 마지막 문장에 '~던 시절이 떠올랐다', '~던 나날의 기억이 스쳤다' 같은 회상 표현을 명시하고, 내 캐릭터 주어('나는', '유저는' 등)는 생략할 것. 모르는 인물이 있다면 비밀·정보 비대칭을 자연스럽게 녹여 작성 (개조식·마크다운(*, **, __, #, -, •, 백틱)·겹괄호(【】)·OOC 지시문 금지)
[/EP]

=== [압축 대상 에피소드 (${episodes.length}건)] ===
${epBlocks}`;
  }

  function parseSingleEpisodeChunk(chunk) {
    const cleaned = String(chunk || '')
      .replace(/^\s*(?:\*{1,2}|#{1,6}\s*)?\[\/?EP(?:\s*\d+)?\](?:\*{1,2})?\s*$/gim, '')
      .trim();
    if (!cleaned || /^없음\.?$/.test(cleaned)) return null;
    const fields = { title: '', when: '', keywords: '', whoKnows: '', summary: '', recallLine: '' };
    const lines = cleaned.split(/\r?\n/);
    let lastKey = '';
    for (const rawLine of lines) {
      const line = rawLine
        .trim()
        .replace(/^(?:[-•*]\s+|\d+[.)]\s+|#{1,6}\s+)/, '')
        .replace(/\*\*/g, '')
        .replace(/^\[\/?EP(?:\s*\d+)?\]\s*/i, '')
        .trim();
      if (!line) continue;
      const m = line.match(/^(?:[-•*]\s*)?(제목|시점|날짜|키워드|아는\s*사람|내용|불러오기)\s*[:：]\s*(.*)$/);
      if (m) {
        const k = m[1].replace(/\s+/g, '');
        const v = m[2].trim();
        if (k === '제목') { fields.title = v; lastKey = 'title'; }
        else if (k === '시점' || k === '날짜') { fields.when = /^미상\.?$/.test(v) ? '' : v; lastKey = 'when'; }
        else if (k === '키워드') { fields.keywords = v; lastKey = 'keywords'; }
        else if (k === '아는사람') { fields.whoKnows = v; lastKey = 'whoKnows'; }
        else if (k === '내용') { fields.summary = v; lastKey = 'summary'; }
        else if (k === '불러오기') { fields.recallLine = v; lastKey = 'recallLine'; }
      } else if (lastKey) {
        fields[lastKey] = fields[lastKey] ? `${fields[lastKey]}\n${line}` : line;
      }
    }
    if (!fields.title && !fields.summary) return null;
    if (!fields.title) fields.title = fields.summary.slice(0, 18);
    return fields;
  }

  const EPISODE_SEP_REGEX = /(?:^|\n)[ \t]*(?:\*{1,2}|#{1,6}[ \t]*)?(?:(?:={1,}|-{1,})\s*EPISODES?\s*(?:={1,}|-{1,})|\[EPISODES?\]|【EPISODES?】)(?:\*{1,2})?[ \t]*(?:\n|$)/i;
  const EP_OPEN_TAG_REGEX = /(?:^|\n)[ \t]*(?:\*{1,2}|#{1,6}[ \t]*)?\[EP(?:\s*\d+)?\](?:\*{1,2})?[ \t]*(?:\n|$)/i;

  function parseEpisodeOutput(rawText) {
    let text = String(rawText || '').replace(/\r\n/g, '\n').trim();
    const outerFenceMatch = text.match(new RegExp('^\\x60{3}[a-zA-Z0-9_-]*\\r?\\n([\\s\\S]*?)\\r?\\n?\\x60{3}$'));
    if (outerFenceMatch && outerFenceMatch[1]) {
      text = outerFenceMatch[1].trim();
    }
    const sepMatch = text.match(EPISODE_SEP_REGEX);

    let noteBody = text;
    let epPart = '';
    let hasEpisodeBlock = false;

    if (sepMatch) {
      hasEpisodeBlock = true;
      noteBody = text.slice(0, sepMatch.index).trim();
      epPart = text.slice(sepMatch.index + sepMatch[0].length).trim();
    } else {
      const epTagIdx = text.search(EP_OPEN_TAG_REGEX);
      if (epTagIdx !== -1) {
        hasEpisodeBlock = true;
        noteBody = text.slice(0, epTagIdx).trim();
        epPart = text.slice(epTagIdx).trim();
      }
    }
    if (hasEpisodeBlock) {
      noteBody = noteBody.replace(/^\x60{3}[a-zA-Z0-9_-]*\n?|\n?\x60{3}$/g, '').trim();
    }

    if (!hasEpisodeBlock) {
      return { hasEpisodeBlock: false, noteBody: text.trim(), episodes: [] };
    }

    epPart = epPart.replace(/^\x60{3}[a-zA-Z0-9_-]*\n?|\n?\x60{3}$/g, '').trim();
    const episodes = [];

    if (epPart && !/^없음\.?$/i.test(epPart)) {
      const epOpenGlobal = /(?:^|\n)[ \t]*(?:\*{1,2}|#{1,6}[ \t]*)?\[EP(?:\s*\d+)?\](?:\*{1,2})?[ \t]*(?:\n|$)/gi;
      const openMatches = [...epPart.matchAll(epOpenGlobal)];
      if (openMatches.length > 0) {
        for (let i = 0; i < openMatches.length; i++) {
          const start = openMatches[i].index + openMatches[i][0].length;
          const end = i + 1 < openMatches.length ? openMatches[i + 1].index : epPart.length;
          let block = epPart.slice(start, end);
          block = block.replace(/(?:^|\n)[ \t]*(?:\*{1,2})?\[\/EP(?:\s*\d+)?\](?:\*{1,2})?[ \t]*[\s\S]*$/i, '');
          const parsed = parseSingleEpisodeChunk(block);
          if (parsed) episodes.push(parsed);
        }
      } else {
        const chunks = epPart.split(/(?=(?:^|\n)[ \t]*(?:[-•*]\s+|\d+[.)]\s+|#{1,6}\s+)?\*{0,2}제목\s*[:：])/);
        chunks.forEach((ch) => {
          const parsed = parseSingleEpisodeChunk(ch);
          if (parsed) episodes.push(parsed);
        });
      }
    }

    return { hasEpisodeBlock: true, noteBody, episodes };
  }

  function mergeParsedEpisodes(work, parsedList) {
    if (!Array.isArray(work.episodes)) work.episodes = [];
    let added = 0;
    let updated = 0;
    (parsedList || []).forEach((item) => {
      if (!item || (!item.title && !item.summary)) return;
      const normTitle = String(item.title || '').trim().toLowerCase();
      const existing = work.episodes.find((e) => String(e.title || '').trim().toLowerCase() === normTitle);
      if (existing) {
        existing.when = item.when || existing.when || '';
        existing.keywords = item.keywords || existing.keywords;
        existing.whoKnows = item.whoKnows || existing.whoKnows;
        existing.summary = item.summary || existing.summary;
        existing.recallLine = item.recallLine || existing.recallLine;
        updated += 1;
      } else {
        work.episodes.push({
          id: uid('ep'),
          title: item.title,
          when: item.when || '',
          keywords: item.keywords || '',
          whoKnows: item.whoKnows || '',
          summary: item.summary || '',
          recallLine: item.recallLine || '',
          createdAt: Date.now()
        });
        added += 1;
      }
    });
    return { added, updated };
  }

  function extractEpisodeKeywords(ep) {
    return String(ep?.keywords || '')
      .split(/[,/#·]+/)
      .map((k) => k.trim())
      .filter(Boolean);
  }

  function renderEpisodeList() {
    const work = getActiveWork();
    const list = Array.isArray(work.episodes) ? work.episodes : [];
    const tabBadge = document.getElementById('epTabCountBadge');
    if (tabBadge) tabBadge.textContent = String(list.length);

    const titleEl = document.getElementById('episodeWorkTitle');
    if (titleEl) titleEl.textContent = work.title;

    // Auto-collect keyword chips from all episodes of active work
    const kwCounts = new Map();
    list.forEach((ep) => {
      const seenInEp = new Set();
      extractEpisodeKeywords(ep).forEach((kw) => {
        const key = kw.toLowerCase();
        if (seenInEp.has(key)) return;
        seenInEp.add(key);
        if (!kwCounts.has(key)) kwCounts.set(key, { label: kw, count: 0 });
        kwCounts.get(key).count += 1;
      });
    });

    if (epKeywordFilter !== '전체' && !kwCounts.has(epKeywordFilter.toLowerCase())) {
      epKeywordFilter = '전체';
    }

    const kwBar = document.getElementById('epKeywordFilterBar');
    if (kwBar) {
      const sortedKws = [...kwCounts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ko'));
      if (sortedKws.length === 0) {
        kwBar.classList.add('hidden');
        kwBar.innerHTML = '';
      } else {
        kwBar.classList.remove('hidden');
        let chipsHtml = `<span class="ep-kw-chip-label">#키워드 필터:</span>`;
        chipsHtml += `<button type="button" class="btn-xs ${epKeywordFilter === '전체' ? 'btn-primary' : ''}" data-ep-kw="전체">전체 (${list.length})</button>`;
        chipsHtml += sortedKws.slice(0, 30).map((item) => {
          const active = epKeywordFilter.toLowerCase() === item.label.toLowerCase();
          return `<button type="button" class="btn-xs ${active ? 'btn-primary' : ''}" data-ep-kw="${escapeHtml(item.label)}">#${escapeHtml(item.label)} (${item.count})</button>`;
        }).join('');
        kwBar.innerHTML = chipsHtml;
      }
    }

    const q = epSearchQuery.trim().toLowerCase();
    const kwTarget = epKeywordFilter.toLowerCase();
    const filtered = list.filter((ep) => {
      if (epKeywordFilter !== '전체') {
        const epKws = extractEpisodeKeywords(ep).map((k) => k.toLowerCase());
        if (!epKws.includes(kwTarget)) return false;
      }
      if (q && !`${ep.title} ${ep.when || ''} ${ep.keywords} ${ep.whoKnows} ${ep.summary} ${ep.recallLine}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
    const countBadge = document.getElementById('epListCountBadge');
    if (countBadge) {
      const isFiltered = Boolean(q) || epKeywordFilter !== '전체';
      countBadge.textContent = isFiltered ? `${filtered.length} / ${list.length}개` : `${list.length}개`;
    }
    const validEpIds = new Set(list.map((e) => e.id));
    [...selectedEpisodeIds].forEach((id) => { if (!validEpIds.has(id)) selectedEpisodeIds.delete(id); });

    const toggleEpSortBtn = document.getElementById('epToggleSortBtn');
    if (toggleEpSortBtn) {
      toggleEpSortBtn.classList.toggle('btn-soft', epSortMode);
      toggleEpSortBtn.textContent = epSortMode ? '✓ 완료' : '↕️ 순서';
    }
    const epSortBanner = document.getElementById('epSortBanner');
    if (epSortBanner) epSortBanner.classList.toggle('hidden', !epSortMode);

    const toggleEpSelBtn = document.getElementById('epToggleSelectBtn');
    if (toggleEpSelBtn) {
      toggleEpSelBtn.classList.toggle('btn-soft', epSelectMode);
      toggleEpSelBtn.textContent = epSelectMode ? '✓ 선택 완료' : '☑️ 일괄 선택';
    }
    const epBulkBar = document.getElementById('epBulkBar');
    if (epBulkBar) {
      epBulkBar.classList.toggle('hidden', !epSelectMode);
      if (epSelectMode) {
        const selInFiltered = filtered.filter((e) => selectedEpisodeIds.has(e.id)).length;
        const allChk = document.getElementById('epSelectAllChk');
        if (allChk) {
          allChk.checked = filtered.length > 0 && selInFiltered === filtered.length;
          allChk.indeterminate = selInFiltered > 0 && selInFiltered < filtered.length;
        }
        const badge = document.getElementById('epSelectedCountBadge');
        if (badge) badge.textContent = `${selectedEpisodeIds.size}개 선택`;
      }
    }

    const container = document.getElementById('epListContainer');
    if (!container) return;

    if (filtered.length === 0) {
      container.innerHTML = list.length === 0
        ? '<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:28px 12px;font-size:13px;border:1px dashed var(--border-strong);border-radius:10px;">아직 보관된 에피소드가 없습니다.<br>위 입력칸에 리포트·대화 원본을 넣어 <b>에피소드 단독 추출</b>하거나, [+ 새 에피소드 추가]·[📥 텍스트 가져오기]로 등록해 보세요.</div>'
        : '<div style="grid-column:1/-1;text-align:center;color:var(--text-muted);padding:24px 12px;font-size:13px;">검색 결과가 없습니다.</div>';
      return;
    }

    container.innerHTML = filtered.map((ep, idx) => {
      const isChecked = epSelectMode && selectedEpisodeIds.has(ep.id);
      return `
        <div class="ep-card ${epSelectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}" data-ep-card-id="${ep.id}">
          <div class="ep-card-head">
            <div class="ep-card-head-main">
              ${epSortMode ? `<span class="drag-handle" title="드래그해서 순서 이동">⋮⋮</span>` : ''}
              ${epSelectMode ? `<input type="checkbox" class="item-pick-chk" ${isChecked ? 'checked' : ''} />` : ''}
              <strong style="font-size:14px;word-break:break-word;">${escapeHtml(ep.title)}</strong>
            </div>
            ${epSortMode ? `
              <div style="display:flex;gap:2px;flex-shrink:0;">
                <button type="button" class="icon-btn" data-ep-act="move-up" data-ep-id="${ep.id}" title="앞으로 이동" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-ep-act="move-down" data-ep-id="${ep.id}" title="뒤로 이동" ${idx === filtered.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            ` : (epSelectMode ? '' : `
              <div style="display:flex;gap:3px;flex-shrink:0;">
                <button type="button" class="icon-btn" data-ep-act="edit" data-ep-id="${ep.id}" title="수정">✏️</button>
                <button type="button" class="icon-btn danger" data-ep-act="delete" data-ep-id="${ep.id}" title="삭제">🗑️</button>
              </div>
            `)}
          </div>
          ${(ep.when || ep.whoKnows) ? `<div class="ep-card-who">${ep.when ? `<span class="badge ok">🗓️ ${escapeHtml(ep.when)}</span>` : ''}${ep.whoKnows ? `<span class="badge">👁️ ${escapeHtml(ep.whoKnows)}</span>` : ''}</div>` : ''}
          ${ep.keywords ? `<div class="ep-card-keywords"># ${escapeHtml(ep.keywords)}</div>` : ''}
          <div class="ep-card-summary">${escapeHtml(ep.summary)}</div>
          ${(epSelectMode || epSortMode) ? '' : `
            <div class="action-row">
              <button type="button" class="btn-xs btn-success grow" data-ep-act="copy-detail" data-ep-id="${ep.id}">📖 상세 회상 지문 복사</button>
            </div>
          `}
        </div>
      `;
    }).join('');
  }

  function openEpisodeForm(ep = null) {
    editingEpisodeId = ep ? ep.id : null;
    document.getElementById('epFormTitle').textContent = ep ? '✏️ 에피소드 카드 수정' : '➕ 새 에피소드 카드';
    document.getElementById('epTitleInput').value = ep ? ep.title : '';
    document.getElementById('epWhenInput').value = ep ? (ep.when || '') : '';
    document.getElementById('epKeywordsInput').value = ep ? (ep.keywords || '') : '';
    document.getElementById('epWhoKnowsInput').value = ep ? (ep.whoKnows || '') : '';
    document.getElementById('epSummaryInput').value = ep ? (ep.summary || '') : '';
    document.getElementById('epFormBox').classList.remove('hidden');
    document.getElementById('epTitleInput').focus();
  }


  /* ---------- Timeline & Relation Analysis Helpers (기억관리소 통합 · work.pluginData.lab 100% 호환) ---------- */
  function cleanMarkdownNoiseOnly(raw) {
    if (!raw) return '';
    let out = String(raw).replace(/\r\n/g, '\n');
    out = out.replace(/\x60{3}[a-zA-Z0-9_-]*\n?/g, '');
    out = out.replace(/\x60/g, '');
    out = out.replace(/\*\*/g, '').replace(/__/g, '');
    out = out.replace(/^\s*#{1,6}\s+/gm, '');
    return out.replace(/\n{3,}/g, '\n\n').trim();
  }

  function ensureWorkTimelineData(work = getActiveWork()) {
    if (!work.pluginData || typeof work.pluginData !== 'object') work.pluginData = {};
    if (!work.pluginData.lab || typeof work.pluginData.lab !== 'object') work.pluginData.lab = {};
    const lab = work.pluginData.lab;
    if (typeof lab.timelineOut !== 'string') lab.timelineOut = '';
    if (typeof lab.relationOut !== 'string') lab.relationOut = '';
    if (typeof lab.tlUseEpisodes !== 'boolean') lab.tlUseEpisodes = true;
    if (typeof lab.tlUseNote !== 'boolean') lab.tlUseNote = true;
    if (typeof lab.tlUseHistory !== 'boolean') lab.tlUseHistory = true;
    if (typeof lab.tlAppendMode !== 'boolean') lab.tlAppendMode = false;
    return lab;
  }

  function formatCompactDate(ts) {
    if (!ts) return '';
    const d = new Date(ts);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function pickPastHistorySnapshots(work) {
    const rawHist = Array.isArray(work?.history) ? work.history : [];
    const currTrim = (work?.currentNote || '').trim();
    const seen = new Set(currTrim ? [currTrim] : []);
    const unique = [];
    for (const h of rawHist) {
      const txt = String(h?.text || '').trim();
      if (!txt || seen.has(txt)) continue;
      seen.add(txt);
      unique.push({ ts: h.ts, reason: h.reason || '저장', text: txt });
    }
    if (unique.length === 0) return [];
    const chrono = unique.reverse();
    if (chrono.length === 1) {
      return [{ label: '과거 스냅샷', ...chrono[0] }];
    }
    if (chrono.length === 2) {
      return [
        { label: '초기 스냅샷', ...chrono[0] },
        { label: '직전 스냅샷', ...chrono[1] }
      ];
    }
    const midIdx = Math.floor((chrono.length - 1) / 2);
    return [
      { label: '초기 스냅샷', ...chrono[0] },
      { label: '중기 스냅샷', ...chrono[midIdx] },
      { label: '최근 과거 스냅샷', ...chrono[chrono.length - 1] }
    ];
  }

  function gatherArchiveSources(work, lab) {
    const episodes = Array.isArray(work?.episodes) ? work.episodes : [];
    const currentNote = (work?.currentNote || '').trim();
    const pastHistory = pickPastHistorySnapshots(work);

    const blocks = [];
    const usedLabels = [];

    if (lab.tlUseEpisodes && episodes.length > 0) {
      let orderedEps = [...episodes];
      if (orderedEps.length >= 2 && Number(orderedEps[0]?.createdAt || 0) > Number(orderedEps[orderedEps.length - 1]?.createdAt || 0)) {
        orderedEps.reverse();
      }
      const epText = orderedEps.map((ep, idx) => {
        const meta = [
          ep.when ? `시점: ${ep.when}` : '',
          ep.keywords ? `키워드: ${ep.keywords}` : '',
          ep.whoKnows ? `아는사람: ${ep.whoKnows}` : ''
        ].filter(Boolean).join(' | ');
        return `${idx + 1}. [${ep.title}]${meta ? ` (${meta})` : ''}\n내용: ${ep.summary}`;
      }).join('\n\n');
      blocks.push(`=== [에피소드 보관함 (${episodes.length}건 · 구체적 핵심 사건 & 정보 비대칭)] ===\n${epText}`);
      usedLabels.push(`에피소드 ${episodes.length}건`);
    }

    if (lab.tlUseNote && currentNote) {
      blocks.push(`=== [현재 STEP 2 유저노트 (최신 상태 · 흐름 · 장치)] ===\n${currentNote}`);
      usedLabels.push('STEP 2 유저노트');
    }

    if (lab.tlUseHistory && pastHistory.length > 0) {
      const histText = pastHistory.map((snap) => {
        const dt = formatCompactDate(snap.ts);
        const body = snap.text.length > 4000 ? `${snap.text.slice(0, 4000)}...(생략)` : snap.text;
        return `--- [${snap.label}${dt ? ` · ${dt}` : ''}] ---\n${body}`;
      }).join('\n\n');
      blocks.push(`=== [과거 유저노트 히스토리 (${pastHistory.length}개 시점 · 변화 비교용)] ===\n${histText}`);
      usedLabels.push(`히스토리 ${pastHistory.length}건`);
    }

    return {
      blocksText: blocks.join('\n\n'),
      usedLabels,
      hasAnySource: blocks.length > 0,
      counts: {
        episodes: episodes.length,
        noteLen: currentNote.length,
        pastHistory: pastHistory.length
      }
    };
  }

  function buildTimelinePrompt(work, lab, mode, existingOutput = '') {
    const src = gatherArchiveSources(work, lab);
    const existing = lab.tlAppendMode ? String(existingOutput || '').trim() : '';

    if (mode === 'relation') {
      const appendGuide = existing
        ? `
[이어쓰기·갱신 규칙]
아래 [기존 관계·감정선 정리본]에 담긴 초기 궤적은 유지하되, 새로 추가된 에피소드·최신 유저노트·히스토리 변화를 반영해 각 인물의 현재 태도·본심·관계 역학·정보 비대칭·관전 포인트를 최신 상태로 자연스럽게 갱신하세요.

=== [기존 관계·감정선 정리본] ===
${existing}
`
        : '';

      return `당신은 장편 AI 롤플레이의 캐릭터 심리·관계 역학 분석가입니다.
아래 제공된 자료(과거 히스토리 스냅샷, 에피소드 보관함의 사건과 아는 사람, 현재 유저노트)를 교차 대조해 단순 현재 상태 나열이 아니라 **관계와 감정선이 어떤 사건을 계기로 어떻게 변해왔는지**를 입체적으로 정리하세요. 없는 설정을 창작하지 말고 코드블록·굵게 강조(**, __)·제목 기호(#) 없이 대괄호 제목과 읽기 편한 줄바꿈으로 정리하세요. 문장 끝 마침표(.), 하이픈(-), 물결(~), 따옴표(") 등 자연스러운 문장 부호는 그대로 사용해도 됩니다.

[출력 구성]
[인물별 감정선 변화 궤적]
인물명: 초기 태도 → 결정적 전환점 사건(계기) → 현재 정착된 태도·호칭·스킨십 거리감
속마음 대비: 겉으로 드러내는 태도 vs 진짜 본심·욕구·불안 (이미 해소된 경계·갈등과 여전히 남은 감정 구분)

[인물 간 역학 & 정보 비대칭]
다인챗 시 캐릭터 간 협력·견제·질투 구도와 현재 수위, 에피소드·비밀 기준 누가 알고 누가 모르는지(정보 격차) 정리 (1:1 단인챗이면 비밀·오해 비대칭만 간략 정리)

[앞으로의 서사 관전 포인트]
현재 남은 비밀·약속·트리거·감정선 기준으로 다음 전개에서 터질 만한 포인트 2~3줄${appendGuide}

${src.blocksText}`;
    }

    const appendGuide = existing
      ? `
[이어쓰기·갱신 규칙]
아래 [기존 사건 타임라인]에 정리된 과거 사건은 최대한 유지하되, 새로 추가된 에피소드와 유저노트 사건을 시간순에 맞게 덧붙이고 [최근 시점 & 직전 마무리]와 [미해결 떡밥 · 약속 · 갈등]을 최신 상태로 갱신하세요.

=== [기존 사건 타임라인] ===
${existing}
`
      : '';

    return `당신은 장편 AI 롤플레이의 사건 연대기를 정리하는 서사 아키비스트입니다.
아래 제공된 자료에서 **[에피소드 보관함]의 구체적 사건·장면·아는 사람을 중심 뼈대**로 삼고, [STEP 2 유저노트]의 흐름·최근 사건·장치(와 과거 히스토리)로 빈 구간을 보완해 **시간순 전체 연표**로 재구성하세요. 자료 속 날짜·인과를 기준으로 시간순을 맞추고, 없는 날짜나 사건을 날조하지 마세요. 코드블록·굵게 강조(**, __)·제목 기호(#) 없이 대괄호 제목과 읽기 편한 줄바꿈으로 정리하세요. 문장 끝 마침표(.), 하이픈(-), 물결(~), 따옴표(") 등 자연스러운 문장 부호는 그대로 사용해도 됩니다.

[출력 구성]
[서사 타임라인]
시점/단계 | 핵심 사건 제목 — 누가 누구에게 무엇을 했고 어떤 변화가 생겼는지 1~2줄 요약 (동석/미인지 인물이 중요하면 괄호로 병기)

[최근 시점 & 직전 마무리]
자료 기준 최신 날짜와 마지막으로 기록된 사건 마무리 1~2줄

[미해결 떡밥 · 약속 · 갈등]
아직 해소되지 않은 비밀(누가 알고 누가 모르는지), 유효한 약속, 진행 중인 갈등만 한 줄씩 정리${appendGuide}

${src.blocksText}`;
  }

  function renderTimelineSourcesUI(work = getActiveWork(), lab = ensureWorkTimelineData(work)) {
    const src = gatherArchiveSources(work, lab);
    const { episodes, noteLen, pastHistory } = src.counts;

    const epChk = document.getElementById('unTlUseEpChk');
    const noteChk = document.getElementById('unTlUseNoteChk');
    const histChk = document.getElementById('unTlUseHistChk');
    const appChk = document.getElementById('unTlAppendChk');
    if (!epChk || !noteChk || !histChk || !appChk) return;

    epChk.checked = lab.tlUseEpisodes;
    noteChk.checked = lab.tlUseNote;
    histChk.checked = lab.tlUseHistory;
    appChk.checked = lab.tlAppendMode;

    document.getElementById('unTlUseEpLabel').classList.toggle('checked', lab.tlUseEpisodes);
    document.getElementById('unTlUseNoteLabel').classList.toggle('checked', lab.tlUseNote);
    document.getElementById('unTlUseHistLabel').classList.toggle('checked', lab.tlUseHistory);
    document.getElementById('unTlAppendLabel').classList.toggle('append-on', lab.tlAppendMode);

    document.getElementById('unTlUseEpText').textContent = `🎞️ 에피소드 보관함 (${episodes}건)`;
    document.getElementById('unTlUseNoteText').textContent = `📝 STEP 2 유저노트 (${noteLen.toLocaleString()}자)`;
    document.getElementById('unTlUseHistText').textContent = `🕒 히스토리 비교 (${pastHistory}건)`;

    const pill = document.getElementById('unTlStatusPill');
    const banner = document.getElementById('unTlSourceBanner');
    if (src.hasAnySource) {
      pill.className = 'badge ok';
      pill.textContent = `✅ ${src.usedLabels.join(' · ')}`;
      const tips = [];
      if (lab.tlAppendMode) tips.push('➕ 이어쓰기 켜짐: 기존 칸의 내용을 유지하며 새 사건·변화만 덧붙여 갱신합니다');
      if (lab.tlUseEpisodes && episodes === 0) tips.push('에피소드 보관함이 비어 있어 현재는 유저노트 기준으로 정리됩니다');
      if (lab.tlUseHistory && pastHistory === 0) tips.push('비교할 과거 히스토리가 아직 없습니다(STEP 2 저장이 2회 이상 쌓이면 자동 비교)');
      banner.textContent = tips.length > 0
        ? `💡 ${tips.join(' / ')}`
        : `연동 대상: "${work.title}" — 선택한 재료(${src.usedLabels.join(' + ')})를 교차 분석합니다.`;
    } else {
      pill.className = 'badge warn';
      pill.textContent = '⚠️ 분석할 재료 없음';
      banner.textContent = `⚠️ "${work.title}"에서 체크된 재료가 모두 비어 있습니다. 에피소드나 STEP 2 유저노트를 먼저 채우거나 위 재료를 체크해 주세요.`;
    }
  }

  function renderTimelineSection() {
    const work = getActiveWork();
    const lab = ensureWorkTimelineData(work);
    renderTimelineSourcesUI(work, lab);
    const tlOut = document.getElementById('unTimelineOut');
    const relOut = document.getElementById('unRelationOut');
    if (tlOut) tlOut.value = lab.timelineOut || '';
    if (relOut) relOut.value = lab.relationOut || '';
  }

  /* ---------- Mini Lorebook Helpers & Renderer (기억관리소 통합) ---------- */
  function isSecretLoreCategory(cat) {
    return /(떡밥|비밀|복선|스포)/.test(String(cat || ''));
  }

  function cleanLoreSingleLine(text) {
    return String(text || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .join(', ');
  }

  function formatInlineLoreText(card) {
    const title = String(card?.title || '').trim();
    const cleanBody = cleanLoreSingleLine(card?.content || '');
    return `[참고: ${title} - ${cleanBody}]`;
  }

  function getStatusLoreMeta(cat) {
    const c = String(cat || '').trim();
    if (c === '조연/인물') return { tag: '[👥 조연]', isChar: true };
    if (c === '장소/배경') return { tag: '[📍 장소]', isChar: false };
    if (c === '아이템/설정') return { tag: '[🎒 소품]', isChar: false };
    if (c === '조직/세력') return { tag: '[🏛️ 세력]', isChar: false };
    if (c === '세계관/규칙') return { tag: '[📜 규칙]', isChar: false };
    if (!c || c === '미분류') return { tag: '[📌 참고]', isChar: false };
    return { tag: `[📌 ${c}]`, isChar: /(조연|인물)/.test(c) };
  }

  function formatStatusLoreItem(card) {
    const title = String(card?.title || '').trim();
    const raw = String(card?.statusSummary || '').trim() || String(card?.content || '');
    const cleanBody = cleanLoreSingleLine(raw);
    return `${title}(${cleanBody})`;
  }

  function formatStatusLoreSingle(card) {
    const { tag, isChar } = getStatusLoreMeta(card?.category);
    const item = formatStatusLoreItem(card);
    return isChar ? `${tag} ${item} / 필요 없을 땐 억지 난입X` : `${tag} ${item}`;
  }

  function formatStatusLoreBulk(cards) {
    const usable = [];
    let excludedSecrets = 0;
    (cards || []).forEach((c) => {
      if (isSecretLoreCategory(c.category)) excludedSecrets += 1;
      else usable.push(c);
    });
    const grouped = new Map();
    usable.forEach((c) => {
      const key = String(c.category || '미분류').trim() || '미분류';
      if (!grouped.has(key)) grouped.set(key, []);
      grouped.get(key).push(c);
    });
    const lines = [];
    grouped.forEach((list, cat) => {
      const { tag, isChar } = getStatusLoreMeta(cat);
      const joined = list.map((c) => formatStatusLoreItem(c)).join(' · ');
      lines.push(isChar ? `${tag} ${joined} / 필요 없을 땐 억지 난입X` : `${tag} ${joined}`);
    });
    return { text: lines.join('\n'), usableCount: usable.length, excludedSecrets };
  }

  function ensureGlobalLoreCategories() {
    if (!B.getState().pluginData || typeof B.getState().pluginData !== 'object') B.getState().pluginData = {};
    if (!Array.isArray(B.getState().pluginData.loreCategories)) {
      B.getState().pluginData.loreCategories = [...DEFAULT_LORE_CATEGORIES];
    }
    if (!B.getState().pluginData.seededBuiltins || typeof B.getState().pluginData.seededBuiltins !== 'object') {
      B.getState().pluginData.seededBuiltins = {};
    }
    if (!B.getState().pluginData.seededBuiltins.loreCatsV16) {
      ['조직/세력', '세계관/규칙'].forEach((cat) => {
        if (!B.getState().pluginData.loreCategories.includes(cat)) {
          B.getState().pluginData.loreCategories.push(cat);
        }
      });
      B.getState().pluginData.seededBuiltins.loreCatsV16 = true;
    }
    return B.getState().pluginData.loreCategories;
  }

  function ensureWorkLorebook(work = getActiveWork()) {
    if (!work.pluginData || typeof work.pluginData !== 'object') work.pluginData = {};
    if (!Array.isArray(work.pluginData.lorebook)) work.pluginData.lorebook = [];
    return work.pluginData.lorebook;
  }

  function getWorkLoreCompressed(work = getActiveWork()) {
    return String(work?.pluginData?.lab?.loreCompressed || '');
  }

  function setWorkLoreCompressed(val, work = getActiveWork()) {
    if (!work.pluginData || typeof work.pluginData !== 'object') work.pluginData = {};
    if (!work.pluginData.lab || typeof work.pluginData.lab !== 'object') work.pluginData.lab = {};
    work.pluginData.lab.loreCompressed = String(val || '');
  }

  function populateLoreCatSelect(selectEl, cats, selectedValue = '') {
    if (!selectEl) return;
    const opts = [...cats];
    if (!opts.includes('미분류')) opts.push('미분류');
    if (selectedValue && !opts.includes(selectedValue)) opts.unshift(selectedValue);
    selectEl.innerHTML = opts.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    selectEl.value = selectedValue && opts.includes(selectedValue) ? selectedValue : opts[0];
  }

  function applyLoreFormPlaceholders(cat) {
    const ex = LORE_CAT_EXAMPLES[cat] || {
      formula: '💡 작성 공식: 핵심 특징 / 관련 인물·배경 / 활용 포인트 (슬래시 / 로 구분하면 AI가 잘 읽습니다)',
      title: '이름 / 제목 (예: 카드 제목)',
      keywords: '키워드/태그 (예: 핵심, 설정, 참고)',
      content: '핵심 특징, 관계, 배경, 규칙 등을 슬래시(/)로 나눠 간단명료하게 기록하세요.',
      statusSummary: '비워두면 내용 그대로 사용 (상태창 맨 밑에 넣을 1줄 압축본)'
    };
    const fEl = document.getElementById('unLoreFormulaHint');
    const tEl = document.getElementById('unLoreTitleInput');
    const kEl = document.getElementById('unLoreKeywordsInput');
    const cEl = document.getElementById('unLoreContentInput');
    const sWrap = document.getElementById('unLoreStatusSummaryWrap');
    const sEl = document.getElementById('unLoreStatusSummaryInput');
    if (fEl) fEl.textContent = ex.formula;
    if (tEl) tEl.placeholder = ex.title;
    if (kEl) kEl.placeholder = ex.keywords;
    if (cEl) cEl.placeholder = ex.content;
    const hideStatus = isSecretLoreCategory(cat);
    if (sWrap) sWrap.classList.toggle('hidden', hideStatus);
    if (sEl && !hideStatus) sEl.placeholder = ex.statusSummary || '비워두면 내용 그대로 사용 (상태창 맨 밑에 넣을 1줄 압축본)';
  }

  function updateLoreToggleIndicator() {
    const btn = document.getElementById('unToggleLoreAiBtn');
    if (!btn) return;
    const hasComp = Boolean(getWorkLoreCompressed().trim());
    btn.textContent = hasComp ? '📄 압축 결과창 ●' : '📄 압축 결과창';
  }

  function renderLoreSection() {
    const work = getActiveWork();
    const cards = ensureWorkLorebook(work);
    const cats = ensureGlobalLoreCategories();
    const catSet = new Set(cats);

    const tabBadge = document.getElementById('loreTabCountBadge');
    if (tabBadge) tabBadge.textContent = String(cards.length);
    const titleEl = document.getElementById('loreWorkTitle');
    if (titleEl) titleEl.textContent = work.title;

    const aiOutEl = document.getElementById('unLoreAiOutput');
    if (aiOutEl) aiOutEl.value = getWorkLoreCompressed(work);
    updateLoreToggleIndicator();

    const catSelect = document.getElementById('unLoreCatInput');
    populateLoreCatSelect(catSelect, cats, catSelect ? catSelect.value : '');
    if (catSelect) applyLoreFormPlaceholders(catSelect.value);

    const uncatCount = cards.filter((c) => !c.category || !catSet.has(c.category)).length;
    if (loreFilterCat !== '전체' && loreFilterCat !== '미분류' && !catSet.has(loreFilterCat)) {
      loreFilterCat = '전체';
    }
    if (loreFilterCat === '미분류' && uncatCount === 0) {
      loreFilterCat = '전체';
    }

    const filterBar = document.getElementById('unLoreFilterBar');
    let chipsHtml = `<button type="button" class="btn-xs ${loreFilterCat === '전체' ? 'btn-primary' : ''}" data-un-lore-cat="전체">전체 (${cards.length})</button>`;
    chipsHtml += cats.map((cat, idx) => {
      const count = cards.filter((c) => c.category === cat).length;
      const active = loreFilterCat === cat;
      return `
        <div class="un-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="un-cat-chip-btn" data-un-lore-cat="${escapeHtml(cat)}">${escapeHtml(cat)} (${count})</button>
          ${loreSortMode
            ? `<button type="button" class="un-cat-chip-move" data-un-lore-move-cat="left" data-cat-idx="${idx}" title="왼쪽으로 이동" ${idx === 0 ? 'disabled' : ''}>◀</button>
               <button type="button" class="un-cat-chip-move" data-un-lore-move-cat="right" data-cat-idx="${idx}" title="오른쪽으로 이동" ${idx === cats.length - 1 ? 'disabled' : ''}>▶</button>`
            : `<button type="button" class="un-cat-chip-del" data-un-lore-del-cat="${escapeHtml(cat)}" title="'${escapeHtml(cat)}' 카테고리 삭제">×</button>`}
        </div>
      `;
    }).join('');
    if (uncatCount > 0) {
      chipsHtml += `<button type="button" class="btn-xs ${loreFilterCat === '미분류' ? 'btn-primary' : ''}" data-un-lore-cat="미분류">미분류 (${uncatCount})</button>`;
    }
    if (filterBar) filterBar.innerHTML = chipsHtml;

    const q = loreSearchQuery.trim().toLowerCase();
    const filtered = cards
      .filter((c) => {
        if (loreFilterCat === '전체') return true;
        if (loreFilterCat === '미분류') return !c.category || !catSet.has(c.category);
        return c.category === loreFilterCat;
      })
      .filter((c) => !q || `${c.title} ${c.keywords} ${c.content} ${c.statusSummary || ''}`.toLowerCase().includes(q))
      .sort((a, b) => Number(Boolean(b.starred)) - Number(Boolean(a.starred)));

    const existingIds = new Set(cards.map((c) => c.id));
    [...selectedLoreIds].forEach((id) => { if (!existingIds.has(id)) selectedLoreIds.delete(id); });

    const toggleSortBtn = document.getElementById('unToggleLoreSortBtn');
    if (toggleSortBtn) {
      toggleSortBtn.classList.toggle('btn-soft', loreSortMode);
      toggleSortBtn.textContent = loreSortMode ? '✓ 완료' : '↕️ 순서';
    }
    document.getElementById('unLoreSortBanner')?.classList.toggle('hidden', !loreSortMode);

    const toggleSelBtn = document.getElementById('unToggleLoreSelectBtn');
    if (toggleSelBtn) {
      toggleSelBtn.classList.toggle('btn-soft', loreSelectMode);
      toggleSelBtn.textContent = loreSelectMode ? '✓ 선택 완료' : '☑️ 일괄 선택';
    }
    const bulkBar = document.getElementById('unLoreBulkBar');
    if (bulkBar) {
      bulkBar.classList.toggle('hidden', !loreSelectMode);
      if (loreSelectMode) {
        const bulkCatSel = document.getElementById('unLoreBulkCatSelect');
        populateLoreCatSelect(bulkCatSel, cats, bulkCatSel ? bulkCatSel.value : '');
        const selInFiltered = filtered.filter((c) => selectedLoreIds.has(c.id)).length;
        const allChk = document.getElementById('unLoreSelectAllChk');
        if (allChk) {
          allChk.checked = filtered.length > 0 && selInFiltered === filtered.length;
          allChk.indeterminate = selInFiltered > 0 && selInFiltered < filtered.length;
        }
        const badge = document.getElementById('unLoreSelectedBadge');
        if (badge) badge.textContent = `${selectedLoreIds.size}개 선택`;
      }
    }

    const grid = document.getElementById('unLoreGrid');
    if (!grid) return;
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="un-lore-empty" style="grid-column:1/-1;">등록된 로어북 카드가 없습니다. [+ 새 카드 추가] 버튼으로 조연·장소·떡밥·규칙을 기록해 보세요.</div>';
      return;
    }

    grid.innerHTML = filtered.map((card) => {
      const isChecked = loreSelectMode && selectedLoreIds.has(card.id);
      const sameTier = filtered.filter((c) => Boolean(c.starred) === Boolean(card.starred));
      const tierIdx = sameTier.findIndex((c) => c.id === card.id);
      const isSecret = isSecretLoreCategory(card.category);
      return `
        <div class="un-lore-card ${card.starred ? 'starred' : ''} ${loreSelectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}" data-un-lore-card-id="${card.id}">
          <div class="un-lore-head">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${loreSortMode ? `<span class="drag-handle" title="드래그해서 순서 이동">⋮⋮</span>` : ''}
              ${loreSelectMode ? `<input type="checkbox" class="item-pick-chk" ${isChecked ? 'checked' : ''} />` : ''}
              <span class="badge">${escapeHtml(card.category || '미분류')}</span>
              <strong style="font-size:13.5px;">${escapeHtml(card.title)}</strong>
            </div>
            ${loreSortMode ? `
              <div style="display:flex;gap:2px;">
                <button type="button" class="icon-btn" data-un-lore-act="move-up" data-lore-id="${card.id}" title="앞으로 이동" ${tierIdx <= 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-un-lore-act="move-down" data-lore-id="${card.id}" title="뒤로 이동" ${tierIdx >= sameTier.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            ` : (loreSelectMode ? '' : `
              <div style="display:flex;gap:3px;">
                <button type="button" class="icon-btn ${card.starred ? 'pin-active' : ''}" data-un-lore-act="star" data-lore-id="${card.id}" title="중요 표시">⭐</button>
                <button type="button" class="icon-btn" data-un-lore-act="edit" data-lore-id="${card.id}" title="수정">✏️</button>
                <button type="button" class="icon-btn danger" data-un-lore-act="delete" data-lore-id="${card.id}" title="삭제">🗑️</button>
              </div>
            `)}
          </div>
          ${card.keywords ? `<div class="un-lore-keywords"># ${escapeHtml(card.keywords)}</div>` : ''}
          <div class="un-lore-body">${escapeHtml(card.content)}</div>
          ${(!isSecret && card.statusSummary && card.statusSummary.trim())
            ? `<div class="un-lore-status-preview"><span class="un-lore-status-tag">📊 상태창</span>${escapeHtml(card.statusSummary)}</div>`
            : ''}
          ${(loreSelectMode || loreSortMode) ? '' : `
            <div class="action-row" style="margin-top:8px;">
              ${isSecret
                ? `<button type="button" class="btn-xs btn-success" data-un-lore-act="copy-ooc" data-lore-id="${card.id}">💬 스포방지 OOC 복사</button>`
                : `<button type="button" class="btn-xs btn-success" data-un-lore-act="copy-inline" data-lore-id="${card.id}">📌 참고 투입 복사</button>
                   <button type="button" class="btn-xs btn-soft" data-un-lore-act="copy-status" data-lore-id="${card.id}">📊 상태창용 복사</button>`}
            </div>
          `}
        </div>
      `;
    }).join('');
  }

  function openLoreForm(card = null) {
    const box = document.getElementById('unLoreFormBox');
    const cats = ensureGlobalLoreCategories();
    editingLoreId = card ? card.id : null;
    document.getElementById('unLoreFormTitle').textContent = card ? '✏️ 로어북 카드 수정' : '➕ 새 로어북 카드 등록';
    const defaultCat = card
      ? (card.category || '미분류')
      : (loreFilterCat !== '전체' && loreFilterCat !== '미분류' && cats.includes(loreFilterCat) ? loreFilterCat : (cats[0] || '미분류'));
    populateLoreCatSelect(document.getElementById('unLoreCatInput'), cats, defaultCat);
    applyLoreFormPlaceholders(defaultCat);
    document.getElementById('unLoreTitleInput').value = card ? card.title : '';
    document.getElementById('unLoreKeywordsInput').value = card ? (card.keywords || '') : '';
    document.getElementById('unLoreContentInput').value = card ? card.content : '';
    document.getElementById('unLoreStatusSummaryInput').value = card ? (card.statusSummary || '') : '';
    document.getElementById('unLoreStarInput').checked = Boolean(card && card.starred);
    box.classList.remove('hidden');
    document.getElementById('unLoreTitleInput').focus();
  }

  /* ---------- Prompt Building & Gemini API ---------- */
  function buildStage2Prompt(work, currentNote, newReport) {
    const b = getBudgetInfo(work);
    const aiTarget = b.aiTarget;
    const { safeMin, safeMax } = b.aiRange;
    const lineGuide = getLineGuide(aiTarget);

    let template = B.getState().settings.prompt2 || B.getDefaultPrompts().prompt2;
    template = template
      .replace(/\{\{TARGET_CHARS\}\}/g, String(aiTarget))
      .replace(/\{\{SAFE_MIN\}\}/g, String(safeMin))
      .replace(/\{\{SAFE_MAX\}\}/g, String(safeMax))
      .replace(/\{\{LINE_GUIDE\}\}/g, lineGuide);

    const cleanExisting = stripPinnedSection(currentNote || '');
    const pinnedContext = b.pinnedBlock
      ? `\n\n=== [핵심 이벤트 (프로그램 자동 부착 예정 · 출력 금지 · 중복 작성 금지)] ===\n아래 내용은 병합 완료 후 프로그램이 최종 유저노트 하단에 [핵심] 섹션으로 원문 그대로 자동 부착합니다. 맥락 파악용으로만 참고하고, 출력 본문에 [핵심] 섹션을 직접 쓰거나 아래 사건을 [서사] 등에 중복 반복하지 마세요.\n${cleanForbiddenSymbols(work.pinnedEvents)}`
      : '';

    return `${template}

=== [기존 유저노트] ===
${cleanExisting || '(없음 - 신규 작성)'}

=== [새 리포트 / 대화 원본] ===
${(newReport || '').trim()}${pinnedContext}`;
  }

  function buildRecompressPrompt(work, currentText) {
    const b = getBudgetInfo(work);
    const bodyOnly = stripPinnedSection(currentText || '');
    const { safeMin, safeMax } = b.aiRange;
    const overChars = Math.max(0, bodyOnly.length - safeMax);
    const reduceGuide = overChars > 0
      ? `현재 본문이 공백 포함 ${bodyOnly.length}자이므로 최소 ${overChars}자 이상 줄여서 ${safeMin}~${safeMax}자(절대 최대 ${b.aiTarget}자 이하)로 맞추세요.`
      : `현재 본문이 공백 포함 ${bodyOnly.length}자입니다. 양식을 대괄호 1종 통일 개조식으로 정리하고 군더더기를 다듬어 ${safeMin}~${safeMax}자 이내(절대 최대 ${b.aiTarget}자 이하)로 정돈하세요.`;

    const pinnedContext = b.pinnedBlock
      ? `\n\n=== [핵심 이벤트 (프로그램 자동 부착 예정 · 출력 금지 · 중복 작성 금지)] ===\n아래 내용은 재압축 완료 후 프로그램이 하단에 [핵심] 섹션으로 원문 그대로 자동 부착합니다. 출력 본문에 [핵심] 섹션을 직접 쓰거나 아래 사건을 중복 작성하지 마세요.\n${cleanForbiddenSymbols(work.pinnedEvents)}`
      : '';

    return `당신은 장편 롤플레이의 관계성과 장기 기억을 유지하는 유저노트 압축 전문가입니다.
아래 유저노트의 양식과 핵심 인과관계를 절대 깨뜨리지 않고 압축·정돈하세요.

[분량 지시]
${reduceGuide}

[양식 및 규칙 잠금 - 위반 금지]
1. 모든 인물과 섹션 제목은 대괄호 1종만 사용하세요: [캐릭터명], [역학], [서사], [장치]
2. 겹괄호(【】), 상위 묶음 제목, 마크다운·불릿 기호(*, **, __, #, -, •, 백틱)를 절대 쓰지 마세요.
3. 소설체 줄글로 합치지 말고 한 줄씩 끊어진 짧은 명사형·개조식(~함, ~유지, ~상태)을 유지하며, 각 줄 마지막에 마침표(.)를 붙이지 마세요.
4. 인과관계·정착 태도·호칭·말투·스킨십 허용선 보존: 변화의 계기·이유, 유지 중인 고유 성격과 정착된 태도(이미 해소된 경계·갈등 과장 금지), 다인챗 [역학]의 견제 상한선, 캐릭터가 유저를 부르는 호칭·말투를 유지하세요. 유저가 캐릭터를 부르는 호칭이나 '캐→유', '유→캐', '유저→캐릭터' 표기는 절대 쓰지 마세요.
5. 핵심 구조 및 3단계 서사 보존: 등장인물 섹션, [서사] 첫 줄의 '흐름:'(초반 뼈대)과 최근 핵심 사건 완료형 마무리, 사건당 구체적 '감정 닻'(행동·사물·장소 1개), 원문에 있던 '설정변동:', '본심:', [장치]의 유효한 라벨(비밀:, 약속:, 트리거:, 갈등:, 유저:)을 임의로 삭제하지 마세요. 단, 원문에 옛 '현재:' 진행형 줄이 남아 있으면 타임워프 방지를 위해 삭제하거나 완료형 사건으로 정리하세요.
6. 노이즈 제거: '오후 5시 55분' 같은 구체적인 시·분 시각은 대략적 시간대(오전·점심·오후·저녁·밤)로 줄이고, 달력 날짜의 억지 'N일차' 환산과 별도 '소품:' 항목 생성을 금지합니다.
7. 분량 축소는 오래된 사건을 묶어 흐름:에 흡수하고 중복 수식어·조사만 쳐내어 맞추며, 다인챗에서 분량이 빠듯하면 캐릭터당 '관계:'와 '본심:' 2줄로 통합하세요. 인사말이나 설명·코드블록 없이 압축된 본문만 출력하세요.

=== [압축 대상 유저노트] ===
${bodyOnly}${pinnedContext}`;
  }

  function buildChapterClosePrompt(work, currentText) {
    const b = getBudgetInfo(work);
    const bodyOnly = stripPinnedSection(currentText || '');
    const { safeMin, safeMax } = b.aiRange;
    const targetLow = Math.max(200, Math.round(safeMin * 0.72));
    const targetHigh = Math.max(targetLow + 50, Math.round(safeMax * 0.85));

    const pinnedContext = b.pinnedBlock
      ? `\n\n=== [핵심 이벤트 (프로그램 자동 부착 예정 · 출력 금지 · 중복 작성 금지)] ===\n아래 내용은 챕터 마감 압축 완료 후 프로그램이 하단에 [핵심] 섹션으로 원문 그대로 자동 부착합니다. 출력 본문에 [핵심] 섹션을 직접 쓰거나 아래 사건을 중복 작성하지 마세요.\n${cleanForbiddenSymbols(work.pinnedEvents)}`
      : '';

    return `당신은 장편 롤플레이의 한 챕터(큰 사건·구간)가 끝났을 때 단기 서사를 장기 뼈대로 승격하고 다음 챕터 공간을 확보하는 유저노트 전문 편집자입니다.
아래 유저노트의 현재 챕터를 깔끔하게 마감 압축하세요.

[챕터 마감 압축 목표]
1. 목표 분량: 다음 챕터 사건이 들어올 여유를 확보하도록 공백 포함 ${targetLow}~${targetHigh}자 안팎(절대 최대 ${b.aiTarget}자 이하)으로 깔끔하게 다이어트하세요.
2. [서사] 단기→장기 승격: 최근 2~3일 단기 사건들을 개별 나열해 두지 말고, 첫 줄 '흐름:'에 핵심 전환점과 사건당 감정 닻(행동·물건·장소 1개) 중심으로 화살표(→) 연결해 흡수·승격시키세요. 가장 마지막 전환점 1줄만 완료형(~함)으로 남겨 직전 맥락을 잇되, '현재:' 라벨과 '~하는 중' 진행형은 금지합니다.
3. [장치] 마감 정리: 이미 해소된 비밀·오해, 완료·파기된 약속, 종결된 갈등은 과감히 제거하고, 다음 챕터까지 유효하게 이어지는 미해결 비밀(누가 알고 누가 모르는지)·남은 약속·트리거·갈등·유저 변동만 남기세요.
4. [캐릭터명]·[역학] 보존: 인과관계가 반영된 현재 관계 단계, 캐릭터가 유저를 부르는 최신 호칭·말투, 정착된 태도·본심(해소된 경계·갈등 과장 금지), 스킨십 허용선, 설정 변동, 다인챗 [역학]의 현재 견제 수위는 반드시 유지하세요. 유저가 캐릭터를 부르는 호칭이나 '캐→유', '유→캐' 표기는 절대 쓰지 마세요.

[양식 및 금지 기호 규칙]
1. 섹션 제목은 대괄호 1종만 사용: [캐릭터명], [역학], [서사], [장치]
2. 겹괄호(【】), 마크다운·불릿 기호(*, **, __, #, -, •, 백틱), 줄 끝 마침표(.) 절대 금지.
3. 소설체 줄글 금지, 명사형·개조식(~함, ~유지, ~상태)으로 한 줄씩 작성. 인사말·해설·코드블록 없이 완성된 유저노트 본문만 출력하세요.

=== [챕터 마감 대상 유저노트] ===
${bodyOnly}${pinnedContext}`;
  }

  function saveStep3ToStep2(reason = '저장') {
    const work = getActiveWork();
    const resultText = document.getElementById('resultNoteInput').value.trim();
    if (!resultText) {
      showToast('저장할 STEP 3 결과가 비어 있습니다.', 'error');
      return false;
    }
    if (work.currentNote && work.currentNote.trim() && work.currentNote.trim() !== resultText) {
      pushHistory(work, work.currentNote, `${reason} 전 백업`);
    }
    work.currentNote = resultText;
    pushHistory(work, resultText, reason);
    document.getElementById('currentNoteInput').value = resultText;
    if (B.getState().settings.autoClearReport !== false && work.newReport) {
      if (work.newReport.trim()) {
        lastClearedReportByWork[work.id] = work.newReport;
      }
      work.newReport = '';
      document.getElementById('newReportInput').value = '';
    }
    saveState(true, 'immediate');
    updateStep2Diagnostics();
    renderSidebarList();
    if (compareModeOpen) renderCompareView();
    return true;
  }

  /* ---------- Memory Tab Event Binding ---------- */
  function bindMemoryEvents() {
    document.getElementById('historyBtn').addEventListener('click', openHistoryModal);

    // Target chars & presets
    const targetInput = document.getElementById('targetCharsInput');
    targetInput.addEventListener('change', () => {
      const work = getActiveWork();
      work.targetChars = clampChars(targetInput.value, 1000);
      targetInput.value = work.targetChars;
      saveState(false, 'immediate');
      renderSidebarList();
      renderAll();
    });

    document.getElementById('presetChipsContainer').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const chars = parseInt(btn.dataset.chars, 10);
      if (btn.dataset.action === 'apply-preset') {
        const work = getActiveWork();
        work.targetChars = clampChars(chars, 1000);
        saveState(false, 'immediate');
        renderSidebarList();
        renderAll();
      } else if (btn.dataset.action === 'remove-preset') {
        removePresetValue(chars);
      }
    });

    const newPresetInput = document.getElementById('newPresetInput');
    const handleAddInlinePreset = () => {
      if (addPresetValue(newPresetInput.value)) newPresetInput.value = '';
    };
    document.getElementById('addPresetBtn').addEventListener('click', handleAddInlinePreset);
    newPresetInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') handleAddInlinePreset(); });

    // UserNote Sub-tabs switching
    document.getElementById('tabPanel-usernote').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-un-subtab]');
      if (btn) switchUserNoteSubTab(btn.dataset.unSubtab);
    });

    // Turn Tracker & Quick Memo Bar
    document.getElementById('turnNoteInput').addEventListener('input', (e) => {
      getActiveWork().turnNote = e.target.value;
      saveState(false, 'debounce');
    });
    document.getElementById('turnStatusInput').addEventListener('input', (e) => {
      getActiveWork().turnStatus = e.target.value;
      saveState(false, 'debounce');
    });
    document.getElementById('turnQuickMemoInput').addEventListener('input', (e) => {
      getActiveWork().quickMemo = e.target.value;
      saveState(false, 'debounce');
    });

    // Memo Sub-tab
    document.getElementById('workMemoInput').addEventListener('input', (e) => {
      const work = getActiveWork();
      work.memo = e.target.value;
      saveState(false, 'debounce');
      renderMemoState();
    });
    document.getElementById('copyMemoBtn').addEventListener('click', async () => {
      const text = document.getElementById('workMemoInput').value;
      if (!text.trim()) return showToast('복사할 메모 내용이 비어 있습니다.', 'error');
      const ok = await copyToClipboard(text);
      showToast(ok ? '보조 메모를 복사했습니다.' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });
    document.getElementById('clearMemoBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      if (!(work.memo || '').trim()) return;
      const ok = await showConfirm('현재 작품의 보조 메모장을 모두 비울까요?', { title: '메모 비우기', okText: '비우기', danger: true });
      if (!ok) return;
      work.memo = '';
      document.getElementById('workMemoInput').value = '';
      saveState(false, 'immediate');
      renderMemoState();
      showToast('보조 메모장을 비웠습니다.');
    });

    // Pinned Events panel
    document.getElementById('pinnedEventsToggleBtn').addEventListener('click', () => {
      const work = getActiveWork();
      work.pinnedEventsOpen = !work.pinnedEventsOpen;
      saveState(false, 'none');
      renderPinnedEventsState();
    });
    document.getElementById('pinnedEventsInput').addEventListener('input', (e) => {
      const work = getActiveWork();
      work.pinnedEvents = e.target.value;
      saveState(false, 'debounce');
      renderPinnedEventsState();
      updateStep3Diagnostics();
    });
    document.getElementById('cleanPinnedBtn').addEventListener('click', () => {
      const work = getActiveWork();
      if (!work.pinnedEvents.trim()) return showToast('세탁할 핵심 이벤트가 비어 있습니다.', 'error');
      const cleaned = cleanForbiddenSymbols(work.pinnedEvents);
      if (cleaned !== work.pinnedEvents) {
        work.pinnedEvents = cleaned;
        document.getElementById('pinnedEventsInput').value = cleaned;
        saveState(false, 'immediate');
        renderPinnedEventsState();
        updateStep3Diagnostics();
        showToast('핵심 이벤트의 금지 기호와 마침표를 세탁했습니다!', 'success');
      } else {
        showToast('이미 깨끗한 상태입니다.');
      }
    });
    document.getElementById('clearPinnedBtn').addEventListener('click', () => {
      const work = getActiveWork();
      if (!work.pinnedEvents.trim()) return;
      work.pinnedEvents = '';
      document.getElementById('pinnedEventsInput').value = '';
      saveState(false, 'immediate');
      renderPinnedEventsState();
      updateStep3Diagnostics();
      showToast('핵심 이벤트를 비웠습니다.');
    });
    document.getElementById('applyPinnedToStep3Btn').addEventListener('click', () => {
      const work = getActiveWork();
      const box = document.getElementById('resultNoteInput');
      const pinnedBlock = formatPinnedBlock(work.pinnedEvents);
      if (!pinnedBlock) return showToast('반영할 핵심 이벤트가 비어 있습니다.', 'error');
      if (box.value.trim()) saveUndoSnapshot(box.value);
      const updated = attachPinnedSection(box.value, work);
      setResultNoteValue(updated);
      showToast('STEP 3 하단에 [핵심] 섹션을 반영했습니다!', 'success');
    });

    // STEP 1
    document.getElementById('editPrompt1Btn').addEventListener('click', () => openSettingsModal('tab-prompts'));
    document.getElementById('togglePrompt1PreviewBtn').addEventListener('click', () => {
      const box = document.getElementById('prompt1PreviewBox');
      box.textContent = B.getState().settings.prompt1;
      box.classList.toggle('hidden');
    });
    document.getElementById('copyPrompt1Btn').addEventListener('click', async () => {
      const ok = await copyToClipboard(B.getState().settings.prompt1);
      showToast(ok ? '1단계 OOC 추출 지시문을 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    // STEP 2
    document.getElementById('currentNoteInput').addEventListener('input', (e) => {
      const work = getActiveWork();
      work.currentNote = e.target.value;
      saveState(true, 'debounce');
      updateStep2Diagnostics();
      renderSidebarList();
      if (compareModeOpen) renderCompareView();
    });
    document.getElementById('newReportInput').addEventListener('input', (e) => {
      const work = getActiveWork();
      work.newReport = e.target.value;
      updateStep2Diagnostics();
      saveState(true, 'debounce');
    });
    document.getElementById('copyCurrentNoteBtn').addEventListener('click', async () => {
      const text = document.getElementById('currentNoteInput').value;
      if (!text.trim()) return showToast('복사할 유저노트가 비어 있습니다.', 'error');
      const ok = await copyToClipboard(text);
      showToast(ok ? '현재 유저노트를 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });
    document.getElementById('clearCurrentNoteBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      if (!work.currentNote.trim()) return;
      const ok = await showConfirm('현재 저장된 유저노트를 비울까요?\n(이전 내용은 히스토리에 안전하게 백업됩니다)', {
        title: '유저노트 초기화',
        okText: '초기화',
        danger: true
      });
      if (!ok) return;
      pushHistory(work, work.currentNote, '초기화 전 백업');
      work.currentNote = '';
      document.getElementById('currentNoteInput').value = '';
      saveState(true, 'immediate');
      updateStep2Diagnostics();
      renderSidebarList();
      if (compareModeOpen) renderCompareView();
    });
    document.getElementById('clearNewReportBtn').addEventListener('click', () => {
      const work = getActiveWork();
      work.newReport = '';
      document.getElementById('newReportInput').value = '';
      updateStep2Diagnostics();
      saveState(true, 'immediate');
    });

    document.getElementById('copyManualMergeBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const currentNote = document.getElementById('currentNoteInput').value;
      const newReport = document.getElementById('newReportInput').value;
      if (!newReport.trim() && !currentNote.trim()) {
        return showToast('유저노트나 새 리포트(또는 대화 원본)를 먼저 입력해 주세요.', 'error');
      }
      const b = getBudgetInfo(work);
      if (b.tooLarge) {
        return showToast('핵심 이벤트가 너무 길어 AI가 정리할 분량(최소 250자)이 부족합니다. 핵심 내용을 줄이거나 목표 글자 수를 늘려주세요.', 'error');
      }
      const promptText = buildStage2Prompt(work, currentNote, newReport);
      const ok = await copyToClipboard(promptText);
      if (!ok) return showToast('복사에 실패했습니다.', 'error');
      if (b.pinnedBlock) {
        showToast(`핵심(${b.pinnedOverhead}자) 제외 AI 본문 ${b.aiTarget}자 기준 프롬프트 복사! 결과 붙여넣기 후 [📌 STEP 3에 핵심 반영]을 누르세요.`, 'success');
      } else {
        showToast(`${work.targetChars.toLocaleString()}자 기준 수동 병합 프롬프트를 복사했습니다!`, 'success');
      }
    });

    document.getElementById('runMergeBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const currentNote = document.getElementById('currentNoteInput').value;
      const newReport = document.getElementById('newReportInput').value;
      if (!newReport.trim()) {
        return showToast('STEP 2 아래 칸에 새 리포트(또는 대화 원본)를 먼저 붙여넣어 주세요.', 'error');
      }
      const b = getBudgetInfo(work);
      if (b.tooLarge) {
        return showToast('핵심 이벤트가 너무 길어 AI가 정리할 분량(최소 250자)이 부족합니다. 핵심 내용을 줄이거나 목표 글자 수를 늘려주세요.', 'error');
      }
      const btn = document.getElementById('runMergeBtn');
      const spinner = document.getElementById('mergeSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const promptText = buildStage2Prompt(work, currentNote, newReport);
        const cleanNote = await callGeminiAPI(promptText);
        const target = B.getState().works.find((w) => w.id === work.id) || work;
        const finalOutput = attachPinnedSection(cleanNote, target);
        if (B.getState().activeWorkId === work.id) {
          const resultBox = document.getElementById('resultNoteInput');
          if (resultBox.value.trim()) saveUndoSnapshot(resultBox.value);
          setResultNoteValue(finalOutput);
        } else {
          saveStep3Draft(work.id, finalOutput);
        }
        const suffix = b.pinnedBlock ? ' · [핵심] 자동 부착' : '';
        showToast(`병합 완료! (${finalOutput.length.toLocaleString()} / ${work.targetChars.toLocaleString()}자${suffix})`, 'success');
      } catch (err) {
        showToast(`병합 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    // STEP 3
    document.getElementById('resultNoteInput').addEventListener('input', (e) => {
      saveStep3Draft(getActiveWork().id, e.target.value);
      updateStep3Diagnostics();
    });

    document.getElementById('toggleCompareBtn').addEventListener('click', () => {
      compareModeOpen = !compareModeOpen;
      document.getElementById('comparePanel').classList.toggle('hidden', !compareModeOpen);
      document.getElementById('toggleCompareBtn').classList.toggle('btn-soft', compareModeOpen);
      if (compareModeOpen) renderCompareView();
    });

    document.getElementById('undoResultBtn').addEventListener('click', () => {
      if (!previousResultText) return;
      const box = document.getElementById('resultNoteInput');
      const curr = box.value;
      const restored = previousResultText;
      previousResultText = curr;
      setResultNoteValue(restored);
      showToast('직전 결과로 되돌렸습니다.');
    });

    document.getElementById('clearResultBtn').addEventListener('click', () => {
      const box = document.getElementById('resultNoteInput');
      if (box.value.trim()) saveUndoSnapshot(box.value);
      setResultNoteValue('');
    });

    document.getElementById('cleanSymbolsBtn').addEventListener('click', () => {
      const box = document.getElementById('resultNoteInput');
      if (!box.value.trim()) return showToast('세탁할 내용이 비어 있습니다.', 'error');
      const cleaned = cleanForbiddenSymbols(box.value);
      if (cleaned !== box.value) {
        saveUndoSnapshot(box.value);
        setResultNoteValue(cleaned);
        showToast('금지 기호와 줄 끝 마침표를 깔끔하게 세탁했습니다!', 'success');
      } else {
        showToast('이미 깨끗한 상태입니다.');
      }
    });

    document.getElementById('oneClickFinishBtn').addEventListener('click', async () => {
      const box = document.getElementById('resultNoteInput');
      if (!box.value.trim()) return showToast('STEP 3 결과가 비어 있습니다.', 'error');
      const work = getActiveWork();
      let cleaned = cleanForbiddenSymbols(box.value);
      if (work.pinnedEvents.trim()) cleaned = attachPinnedSection(cleaned, work);
      if (cleaned !== box.value) {
        saveUndoSnapshot(box.value);
        setResultNoteValue(cleaned);
      }
      const over = box.value.length - work.targetChars;
      if (over > 0 && !(await showConfirm(`STEP 3이 글자 수를 ${over}자 넘었어요. 그래도 저장할까요?`))) return;
      if (getActiveWork().id !== work.id) return;
      const saved = saveStep3ToStep2('원클릭 세탁·저장');
      if (!saved) return;
      const ok = await copyToClipboard(box.value);
      showToast(ok ? '세탁 → STEP 2 저장 → 클립보드 복사 완료!' : '세탁·저장 완료', 'success');
    });

    document.getElementById('saveToStep2Btn').addEventListener('click', async () => {
      const work = getActiveWork();
      const over = document.getElementById('resultNoteInput').value.trim().length - work.targetChars;
      if (over > 0 && !(await showConfirm(`STEP 3이 글자 수를 ${over}자 넘었어요. 그래도 저장할까요?`))) return;
      if (getActiveWork().id !== work.id) return;
      if (saveStep3ToStep2('수동 저장')) {
        showToast('STEP 2에 저장하고 히스토리에 기록했습니다!', 'success');
      }
    });

    document.getElementById('copyResultBtn').addEventListener('click', async () => {
      const text = document.getElementById('resultNoteInput').value;
      if (!text.trim()) return showToast('복사할 결과가 비어 있습니다.', 'error');
      const ok = await copyToClipboard(text);
      showToast(ok ? 'STEP 3 결과를 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    document.getElementById('recompressBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const box = document.getElementById('resultNoteInput');
      const currentText = box.value.trim();
      if (!currentText) return showToast('재압축할 내용이 STEP 3에 없습니다.', 'error');

      const b = getBudgetInfo(work);
      if (b.tooLarge) {
        return showToast('핵심 이벤트가 너무 길어 AI가 정리할 분량(최소 250자)이 부족합니다. 핵심 내용을 줄이거나 목표 글자 수를 늘려주세요.', 'error');
      }

      const btn = document.getElementById('recompressBtn');
      const spinner = document.getElementById('recompressSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        saveUndoSnapshot(box.value);
        const promptText = buildRecompressPrompt(work, currentText);
        const output = await callGeminiAPI(promptText);
        const finalOutput = attachPinnedSection(output, work);
        if (B.getState().activeWorkId === work.id) setResultNoteValue(finalOutput);
        else saveStep3Draft(work.id, finalOutput);
        const suffix = b.pinnedBlock ? ' · [핵심] 유지' : '';
        showToast(`재압축 완료! (${finalOutput.length.toLocaleString()} / ${work.targetChars.toLocaleString()}자${suffix})`, 'success');
      } catch (err) {
        showToast(`재압축 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    const getChapterCloseSource = () => {
      const s3 = (document.getElementById('resultNoteInput').value || '').trim();
      if (s3) return { text: s3, fromStep2: false };
      const s2 = (document.getElementById('currentNoteInput').value || '').trim();
      if (s2) return { text: s2, fromStep2: true };
      return { text: '', fromStep2: false };
    };

    document.getElementById('copyChapterClosePromptBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const src = getChapterCloseSource();
      if (!src.text) return showToast('챕터 마감할 유저노트가 STEP 2나 STEP 3에 없습니다.', 'error');
      const b = getBudgetInfo(work);
      if (b.tooLarge) {
        return showToast('핵심 이벤트가 너무 길어 AI가 정리할 분량(최소 250자)이 부족합니다.', 'error');
      }
      const promptText = buildChapterClosePrompt(work, src.text);
      const ok = await copyToClipboard(promptText);
      showToast(
        ok ? `🗜️ 챕터 마감 압축 프롬프트 복사 완료! (${src.fromStep2 ? 'STEP 2 기준' : 'STEP 3 기준'})` : '복사에 실패했습니다.',
        ok ? 'success' : 'error'
      );
    });

    document.getElementById('chapterCloseBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const box = document.getElementById('resultNoteInput');
      const src = getChapterCloseSource();
      if (!src.text) return showToast('챕터 마감할 유저노트가 STEP 2나 STEP 3에 없습니다.', 'error');
      const b = getBudgetInfo(work);
      if (b.tooLarge) {
        return showToast('핵심 이벤트가 너무 길어 AI가 정리할 분량(최소 250자)이 부족합니다.', 'error');
      }
      const btn = document.getElementById('chapterCloseBtn');
      const spinner = document.getElementById('chapterCloseSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        if (box.value.trim()) saveUndoSnapshot(box.value);
        const promptText = buildChapterClosePrompt(work, src.text);
        const output = await callGeminiAPI(promptText);
        const finalOutput = attachPinnedSection(output, work);
        if (B.getState().activeWorkId === work.id) setResultNoteValue(finalOutput);
        else saveStep3Draft(work.id, finalOutput);
        const suffix = b.pinnedBlock ? ' · [핵심] 유지' : '';
        showToast(`🗜️ 챕터 마감 압축 완료! (${finalOutput.length.toLocaleString()} / ${work.targetChars.toLocaleString()}자${suffix})`, 'success');
      } catch (err) {
        showToast(`챕터 마감 압축 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    // STEP 2 Auto-Clear & Episode Archive Events
    document.getElementById('autoClearReportChk').addEventListener('change', (e) => {
      B.getState().settings.autoClearReport = e.target.checked;
      saveState(false, 'immediate');
    });

    document.getElementById('epSourceInput').addEventListener('input', (e) => {
      saveEpSourceDraft(getActiveWork().id, e.target.value);
      updateEpSourceBadge();
    });

    document.getElementById('epClearSourceBtn').addEventListener('click', () => {
      const inp = document.getElementById('epSourceInput');
      if (!inp.value.trim()) return;
      inp.value = '';
      saveEpSourceDraft(getActiveWork().id, '');
      updateEpSourceBadge();
      showToast('에피소드 추출 입력칸을 비웠습니다.');
    });

    document.getElementById('epPullStep2Btn').addEventListener('click', () => {
      const work = getActiveWork();
      const step2Val = (document.getElementById('newReportInput').value || '').trim();
      const cachedVal = String(lastClearedReportByWork[work.id] || '').trim();
      const picked = step2Val || cachedVal;
      if (!picked) {
        return showToast('가져올 STEP 2 리포트·대화 원본이 없습니다. 아래 칸에 직접 붙여넣어 주세요.', 'error');
      }
      const inp = document.getElementById('epSourceInput');
      inp.value = picked;
      saveEpSourceDraft(work.id, picked);
      updateEpSourceBadge();
      showToast(
        step2Val
          ? `STEP 2 원본(${picked.length.toLocaleString()}자)을 가져왔습니다!`
          : `방금 병합·저장 후 비워진 직전 원본(${picked.length.toLocaleString()}자)을 복원했습니다!`,
        'success'
      );
    });

    document.getElementById('epAddNewBtn').addEventListener('click', () => {
      const box = document.getElementById('epFormBox');
      if (!box.classList.contains('hidden') && !editingEpisodeId) {
        box.classList.add('hidden');
      } else {
        document.getElementById('epImportBox').classList.add('hidden');
        openEpisodeForm(null);
      }
    });
    document.getElementById('epCancelFormBtn').addEventListener('click', () => {
      editingEpisodeId = null;
      document.getElementById('epFormBox').classList.add('hidden');
    });
    document.getElementById('epSaveFormBtn').addEventListener('click', () => {
      const title = document.getElementById('epTitleInput').value.trim();
      const when = document.getElementById('epWhenInput').value.trim();
      const keywords = document.getElementById('epKeywordsInput').value.trim();
      const whoKnows = document.getElementById('epWhoKnowsInput').value.trim();
      const summary = document.getElementById('epSummaryInput').value.trim();
      if (!title || !summary) return showToast('제목과 내용은 꼭 입력해 주세요.', 'error');

      const work = getActiveWork();
      if (editingEpisodeId) {
        const target = work.episodes.find((e) => e.id === editingEpisodeId);
        if (target) {
          target.title = title;
          target.when = when;
          target.keywords = keywords;
          target.whoKnows = whoKnows;
          target.summary = summary;
        }
        showToast(`"${title}" 에피소드를 수정했습니다.`, 'success');
      } else {
        work.episodes.push({ id: uid('ep'), title, when, keywords, whoKnows, summary, recallLine: '', createdAt: Date.now() });
        showToast(`"${title}" 에피소드를 보관함에 저장했습니다!`, 'success');
      }
      editingEpisodeId = null;
      document.getElementById('epFormBox').classList.add('hidden');
      saveState(false, 'immediate');
      renderEpisodeList();
    });

    document.getElementById('epToggleImportBtn').addEventListener('click', () => {
      document.getElementById('epFormBox').classList.add('hidden');
      const box = document.getElementById('epImportBox');
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) document.getElementById('epImportTextarea').focus();
    });
    document.getElementById('epCloseImportBtn').addEventListener('click', () => {
      document.getElementById('epImportBox').classList.add('hidden');
    });
    document.getElementById('epRunImportBtn').addEventListener('click', () => {
      const raw = document.getElementById('epImportTextarea').value.trim();
      if (!raw) return showToast('붙여넣은 텍스트가 비어 있습니다.', 'error');
      const wrapped = (EPISODE_SEP_REGEX.test(raw) || EP_OPEN_TAG_REGEX.test(raw)) ? raw : `===EPISODE===\n${raw}`;
      const parsed = parseEpisodeOutput(wrapped);
      if (parsed.episodes.length === 0) {
        return showToast('에피소드 형식(제목: / 내용:)을 찾지 못했습니다.', 'error');
      }
      const work = getActiveWork();
      const res = mergeParsedEpisodes(work, parsed.episodes);
      saveState(false, 'immediate');
      renderEpisodeList();
      document.getElementById('epImportTextarea').value = '';
      document.getElementById('epImportBox').classList.add('hidden');
      showToast(`에피소드 ${res.added}건 추가${res.updated ? ` · ${res.updated}건 갱신` : ''} 완료!`, 'success');
    });

    document.getElementById('epEditPromptBtn').addEventListener('click', () => {
      openSettingsModal('tab-prompts');
      setTimeout(() => {
        const el = document.getElementById('promptEpisodeTextarea');
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus();
        }
      }, 60);
    });

    const resolveEpisodeSourceText = (work) => {
      const epSrcEl = document.getElementById('epSourceInput');
      const direct = (epSrcEl?.value || '').trim();
      if (direct) return direct;
      const step2Val = (document.getElementById('newReportInput')?.value || '').trim();
      const fallback = step2Val || String(lastClearedReportByWork[work.id] || '').trim();
      if (fallback && epSrcEl) {
        epSrcEl.value = fallback;
        saveEpSourceDraft(work.id, fallback);
        updateEpSourceBadge();
      }
      return fallback;
    };

    document.getElementById('epManualExtractCopyBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const reportText = resolveEpisodeSourceText(work);
      if (!reportText) return showToast('먼저 위 입력칸에 OOC 리포트나 대화 원본을 붙여넣어 주세요.', 'error');
      const promptText = buildStandaloneEpisodePrompt(work, reportText);
      const ok = await copyToClipboard(promptText);
      showToast(ok ? '수동 추출 프롬프트 복사 완료! 외부 웹 AI 답변은 [📥 텍스트 가져오기]에 붙여넣으세요.' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    document.getElementById('epApiExtractBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const reportText = resolveEpisodeSourceText(work);
      if (!reportText) return showToast('먼저 위 입력칸에 OOC 리포트나 대화 원본을 붙여넣어 주세요.', 'error');
      const btn = document.getElementById('epApiExtractBtn');
      const spinner = document.getElementById('epExtractSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const promptText = buildStandaloneEpisodePrompt(work, reportText);
        const raw = await callGeminiAPI(promptText, null, { rawOutput: true });
        const wrapped = (EPISODE_SEP_REGEX.test(raw) || EP_OPEN_TAG_REGEX.test(raw)) ? raw : `===EPISODE===\n${raw}`;
        const parsed = parseEpisodeOutput(wrapped);
        const target = B.getState().works.find((w) => w.id === work.id) || work;
        if (parsed.episodes.length === 0) {
          showToast('이번 입력에서 새로 보관할 핵심 에피소드가 없습니다.');
        } else {
          const res = mergeParsedEpisodes(target, parsed.episodes);
          saveState(false, 'immediate');
          if (B.getState().activeWorkId === work.id) {
            renderEpisodeList();
          }
          showToast(`✨ 에피소드 ${res.added}건 추가${res.updated ? ` · ${res.updated}건 갱신` : ''} 완료!`, 'success');
        }
      } catch (err) {
        showToast(`에피소드 추출 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    document.getElementById('epSearchInput').addEventListener('input', (e) => {
      epSearchQuery = e.target.value;
      renderEpisodeList();
    });
    document.getElementById('epKeywordFilterBar').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-ep-kw]');
      if (!btn) return;
      const clicked = btn.dataset.epKw;
      epKeywordFilter = (clicked !== '전체' && epKeywordFilter.toLowerCase() === clicked.toLowerCase()) ? '전체' : clicked;
      renderEpisodeList();
    });

    document.getElementById('epToggleSortBtn').addEventListener('click', () => {
      epSortMode = !epSortMode;
      if (epSortMode) {
        epSelectMode = false;
        selectedEpisodeIds.clear();
      }
      renderEpisodeList();
    });
    document.getElementById('epExitSortBtn').addEventListener('click', () => {
      epSortMode = false;
      renderEpisodeList();
    });
    document.getElementById('epReverseOrderBtn').addEventListener('click', () => {
      const work = getActiveWork();
      if (!Array.isArray(work.episodes) || work.episodes.length < 2) {
        return showToast('뒤집을 에피소드가 2개 이상 필요합니다.');
      }
      work.episodes.reverse();
      saveState(false, 'immediate');
      renderEpisodeList();
      showToast('에피소드 순서를 위아래로 뒤집었습니다!', 'success');
    });

    attachGridSorter({
      containerEl: document.getElementById('epListContainer'),
      itemSelector: '.ep-card',
      idAttr: 'data-ep-card-id',
      isEnabled: () => epSortMode,
      onReorder: (srcId, targetId, placeAfter) => {
        const work = getActiveWork();
        if (reorderArrayById(work.episodes, srcId, targetId, placeAfter)) {
          saveState(false, 'immediate');
          renderEpisodeList();
        }
      }
    });

    document.getElementById('epToggleSelectBtn').addEventListener('click', () => {
      epSelectMode = !epSelectMode;
      if (epSelectMode) epSortMode = false;
      else selectedEpisodeIds.clear();
      renderEpisodeList();
    });

    document.getElementById('epSelectAllChk').addEventListener('change', (e) => {
      const shouldCheck = e.target.checked;
      document.querySelectorAll('#epListContainer [data-ep-card-id]').forEach((card) => {
        const id = card.dataset.epCardId;
        if (shouldCheck) selectedEpisodeIds.add(id);
        else selectedEpisodeIds.delete(id);
      });
      renderEpisodeList();
    });

    document.getElementById('epBulkAddKwBtn').addEventListener('click', () => {
      if (selectedEpisodeIds.size === 0) return showToast('먼저 키워드를 추가할 에피소드를 체크해 주세요.', 'error');
      const rawKw = document.getElementById('epBulkKwInput').value.trim().replace(/^#+/, '');
      if (!rawKw) return showToast('추가할 키워드를 입력해 주세요.', 'error');
      const work = getActiveWork();
      let changed = 0;
      (work.episodes || []).forEach((ep) => {
        if (selectedEpisodeIds.has(ep.id)) {
          const existing = extractEpisodeKeywords(ep);
          if (!existing.some((k) => k.toLowerCase() === rawKw.toLowerCase())) {
            existing.push(rawKw);
            ep.keywords = existing.join(', ');
            changed += 1;
          }
        }
      });
      document.getElementById('epBulkKwInput').value = '';
      saveState(false, 'immediate');
      renderEpisodeList();
      showToast(`선택한 에피소드에 #${rawKw} 키워드를 일괄 추가했습니다! (${changed}건 반영)`, 'success');
    });

    document.getElementById('epBulkRemoveKwBtn').addEventListener('click', () => {
      if (selectedEpisodeIds.size === 0) return showToast('먼저 키워드를 제거할 에피소드를 체크해 주세요.', 'error');
      const rawKw = document.getElementById('epBulkKwInput').value.trim().replace(/^#+/, '');
      if (!rawKw) return showToast('제거할 키워드를 입력해 주세요.', 'error');
      const work = getActiveWork();
      let changed = 0;
      (work.episodes || []).forEach((ep) => {
        if (selectedEpisodeIds.has(ep.id)) {
          const existing = extractEpisodeKeywords(ep);
          const filteredKws = existing.filter((k) => k.toLowerCase() !== rawKw.toLowerCase());
          if (filteredKws.length !== existing.length) {
            ep.keywords = filteredKws.join(', ');
            changed += 1;
          }
        }
      });
      document.getElementById('epBulkKwInput').value = '';
      saveState(false, 'immediate');
      renderEpisodeList();
      showToast(`선택한 에피소드에서 #${rawKw} 키워드를 일괄 제거했습니다! (${changed}건 반영)`, 'success');
    });

    document.getElementById('epBulkCopyOocBtn').addEventListener('click', async () => {
      if (selectedEpisodeIds.size === 0) return showToast('먼저 복사할 에피소드를 체크해 주세요.', 'error');
      const work = getActiveWork();
      const picked = (work.episodes || []).filter((ep) => selectedEpisodeIds.has(ep.id));
      const paragraphs = picked
        .map((ep) => String(ep.summary || '').trim())
        .filter(Boolean)
        .join('\n\n');
      if (!paragraphs) return showToast('선택한 에피소드에 복사할 상세 회상 지문이 없습니다.', 'error');
      const ok = await copyToClipboard(paragraphs);
      showToast(ok ? `📖 선택한 ${picked.length}개 에피소드의 상세 회상 지문을 문단별로 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    document.getElementById('epBulkCopyBriefingBtn').addEventListener('click', async () => {
      if (selectedEpisodeIds.size === 0) return showToast('먼저 브리핑으로 묶을 에피소드를 체크해 주세요.', 'error');
      const work = getActiveWork();
      const picked = (work.episodes || []).filter((ep) => selectedEpisodeIds.has(ep.id));
      const lines = picked.map((ep) => {
        const meta = [ep.when, ep.whoKnows].filter(Boolean).join(' · ');
        const tag = meta ? ` (${meta})` : '';
        return `- [${ep.title}]${tag} ${String(ep.summary || '').replace(/\s*\n+\s*/g, ' ').trim()}`;
      }).join('\n');
      const ooc = `[OOC: 아래 과거 사건 기억을 정확히 상기해 현재 대화와 감정선에 자연스럽게 반영할 것. 각 사건의 아는 사람·모르는 사람 구분(정보 비대칭)을 엄수하며, 별도의 OOC 확인 답변 없이 즉시 롤플레잉을 이어갈 것.\n${lines}]`;
      const ok = await copyToClipboard(ooc);
      showToast(ok ? `💬 선택한 ${picked.length}개 에피소드를 OOC 기억 브리핑으로 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    document.getElementById('epBulkChapterManualBtn').addEventListener('click', async () => {
      if (selectedEpisodeIds.size < 2) return showToast('챕터로 장기압축할 에피소드를 2개 이상 선택해 주세요.', 'error');
      const work = getActiveWork();
      const picked = (work.episodes || []).filter((ep) => selectedEpisodeIds.has(ep.id));
      const promptText = buildEpisodeChapterPrompt(work, picked);
      const ok = await copyToClipboard(promptText);
      if (ok) {
        document.getElementById('epFormBox').classList.add('hidden');
        document.getElementById('epImportBox').classList.remove('hidden');
        showToast(`📋 ${picked.length}개 에피소드 챕터 압축 프롬프트 복사 완료! 외부 웹 AI 답변은 [📥 텍스트 가져오기]에 붙여넣으세요.`, 'success');
      } else {
        showToast('복사에 실패했습니다.', 'error');
      }
    });

    document.getElementById('epBulkChapterApiBtn').addEventListener('click', async () => {
      if (selectedEpisodeIds.size < 2) return showToast('챕터로 장기압축할 에피소드를 2개 이상 선택해 주세요.', 'error');
      const work = getActiveWork();
      const picked = (work.episodes || []).filter((ep) => selectedEpisodeIds.has(ep.id));
      const pickedIds = new Set(picked.map((ep) => ep.id));
      const btn = document.getElementById('epBulkChapterApiBtn');
      const spinner = document.getElementById('epChapterSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const promptText = buildEpisodeChapterPrompt(work, picked);
        const raw = await callGeminiAPI(promptText, null, { rawOutput: true });
        const wrapped = (EPISODE_SEP_REGEX.test(raw) || EP_OPEN_TAG_REGEX.test(raw)) ? raw : `===EPISODE===\n${raw}`;
        const parsed = parseEpisodeOutput(wrapped);
        if (parsed.episodes.length === 0) {
          showToast('챕터 카드 형식을 파싱하지 못했습니다. 다시 시도해 주세요.', 'error');
          return;
        }
        const target = B.getState().works.find((w) => w.id === work.id) || work;
        const chapterEp = parsed.episodes[0];
        const newCard = {
          id: uid('ep'),
          title: chapterEp.title,
          when: chapterEp.when || '',
          keywords: chapterEp.keywords || '챕터',
          whoKnows: chapterEp.whoKnows || '',
          summary: chapterEp.summary || '',
          recallLine: '',
          createdAt: Date.now()
        };
        const firstIdx = target.episodes.findIndex((e) => pickedIds.has(e.id));
        const removeOriginals = await showConfirm(
          `📦 "${newCard.title}" 챕터 카드가 완성되었습니다!\n\n압축에 사용한 원본 에피소드 ${picked.length}개를 삭제하고 챕터 카드로 대체할까요?\n([유지하고 추가]를 누르면 원본을 보존한 채 챕터 카드만 추가됩니다)`,
          { title: '챕터 장기압축 완료', okText: '원본 삭제 후 대체', cancelText: '원본 유지하고 추가' }
        );
        if (removeOriginals === null) {
          showToast('챕터 카드 저장을 취소했습니다.');
          return;
        }
        if (removeOriginals) {
          target.episodes = target.episodes.filter((e) => !pickedIds.has(e.id));
          const insertAt = firstIdx >= 0 && firstIdx <= target.episodes.length ? firstIdx : target.episodes.length;
          target.episodes.splice(insertAt, 0, newCard);
          pickedIds.forEach((id) => selectedEpisodeIds.delete(id));
        } else {
          target.episodes.push(newCard);
        }
        saveState(false, 'immediate');
        if (B.getState().activeWorkId === work.id) renderEpisodeList();
        showToast(
          removeOriginals
            ? `📦 ${picked.length}개 에피소드를 "${newCard.title}" 챕터 카드로 대체했습니다!`
            : `📦 "${newCard.title}" 챕터 카드를 추가했습니다! (원본 유지)`,
          'success'
        );
      } catch (err) {
        showToast(`챕터 장기압축 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    document.getElementById('epBulkDeleteBtn').addEventListener('click', async () => {
      if (selectedEpisodeIds.size === 0) return showToast('먼저 삭제할 에피소드를 체크해 주세요.', 'error');
      const count = selectedEpisodeIds.size;
      const ok = await showConfirm(`선택한 에피소드 카드 ${count}개를 한꺼번에 삭제할까요?`, {
        title: '에피소드 일괄 삭제',
        okText: `${count}개 삭제`,
        danger: true
      });
      if (!ok) return;
      const work = getActiveWork();
      work.episodes = (work.episodes || []).filter((ep) => !selectedEpisodeIds.has(ep.id));
      selectedEpisodeIds.clear();
      saveState(false, 'immediate');
      renderEpisodeList();
      showToast(`에피소드 카드 ${count}개를 일괄 삭제했습니다.`);
    });

    document.getElementById('epListContainer').addEventListener('click', async (e) => {
      if (epSelectMode) {
        const card = e.target.closest('[data-ep-card-id]');
        if (!card) return;
        const id = card.dataset.epCardId;
        if (selectedEpisodeIds.has(id)) selectedEpisodeIds.delete(id);
        else selectedEpisodeIds.add(id);
        renderEpisodeList();
        return;
      }
      const btn = e.target.closest('[data-ep-act]');
      if (!btn) return;
      const work = getActiveWork();
      const ep = work.episodes.find((x) => x.id === btn.dataset.epId);
      if (!ep) return;
      const act = btn.dataset.epAct;
      if (act === 'move-up' || act === 'move-down') {
        const visibleIds = [...document.querySelectorAll('#epListContainer [data-ep-card-id]')].map((el) => el.dataset.epCardId);
        if (stepArrayById(work.episodes, ep.id, act === 'move-up' ? -1 : 1, visibleIds)) {
          saveState(false, 'immediate');
          renderEpisodeList();
        }
      } else if (act === 'copy-detail' || act === 'copy-ooc' || act === 'copy-recall') {
        const detail = String(ep.summary || '').trim();
        if (!detail) return showToast('복사할 상세 회상 지문이 비어 있습니다.', 'error');
        const ok = await copyToClipboard(detail);
        showToast(ok ? '📖 상세 회상 지문을 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'edit') {
        document.getElementById('epImportBox').classList.add('hidden');
        openEpisodeForm(ep);
      } else if (act === 'delete') {
        const ok = await showConfirm(`"${ep.title}" 에피소드 카드를 삭제할까요?`, { title: '에피소드 삭제', okText: '삭제', danger: true });
        if (!ok) return;
        work.episodes = work.episodes.filter((x) => x.id !== ep.id);
        saveState(false, 'immediate');
        renderEpisodeList();
        showToast('에피소드 카드를 삭제했습니다.');
      }
    });



    // Timeline & Relation Analysis Events (기억관리소 통합)
    const bindTlOption = (id, key) => {
      document.getElementById(id).addEventListener('change', (e) => {
        const work = getActiveWork();
        const lab = ensureWorkTimelineData(work);
        lab[key] = e.target.checked;
        saveState(false, 'immediate');
        renderTimelineSourcesUI(work, lab);
      });
    };
    bindTlOption('unTlUseEpChk', 'tlUseEpisodes');
    bindTlOption('unTlUseNoteChk', 'tlUseNote');
    bindTlOption('unTlUseHistChk', 'tlUseHistory');
    bindTlOption('unTlAppendChk', 'tlAppendMode');

    const saveArchiveUndo = (isRel, prevText) => {
      if (!prevText || !prevText.trim()) return;
      if (isRel) {
        prevRelationText = prevText;
        document.getElementById('unUndoRelBtn')?.classList.remove('hidden');
      } else {
        prevTimelineText = prevText;
        document.getElementById('unUndoTlBtn')?.classList.remove('hidden');
      }
    };

    const runArchiveAnalysis = async (mode) => {
      const work = getActiveWork();
      const lab = ensureWorkTimelineData(work);
      const src = gatherArchiveSources(work, lab);
      if (!src.hasAnySource) {
        return showToast('선택된 분석 재료가 비어 있습니다. 에피소드 보관함이나 STEP 2 유저노트를 채워 주세요.', 'error');
      }

      const isRel = mode === 'relation';
      const outEl = document.getElementById(isRel ? 'unRelationOut' : 'unTimelineOut');
      const existingText = outEl.value;
      const btn = document.getElementById(isRel ? 'unGenRelationBtn' : 'unGenTimelineBtn');
      const spinner = document.getElementById(isRel ? 'unRelSpinner' : 'unTlSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const promptText = buildTimelinePrompt(work, lab, mode, existingText);
        const raw = await callGeminiAPI(promptText, null, { rawOutput: true });
        const cleaned = cleanMarkdownNoiseOnly(raw);
        const targetWork = B.getState().works.find((w) => w.id === work.id) || work;
        const tLab = ensureWorkTimelineData(targetWork);
        if (getActiveWork().id === work.id && existingText.trim()) {
          saveArchiveUndo(isRel, existingText);
        }
        if (isRel) tLab.relationOut = cleaned;
        else tLab.timelineOut = cleaned;
        saveState(false, 'immediate');
        if (getActiveWork().id === work.id) {
          outEl.value = cleaned;
        }
        const tag = lab.tlAppendMode && existingText.trim() ? ' (이어쓰기 갱신)' : '';
        showToast(
          isRel ? `💞 관계·감정선 분석 완료!${tag} [${src.usedLabels.join('·')}]` : `📅 사건 연표 정리 완료!${tag} [${src.usedLabels.join('·')}]`,
          'success'
        );
      } catch (err) {
        showToast(`분석 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    };

    document.getElementById('unGenTimelineBtn').addEventListener('click', () => runArchiveAnalysis('timeline'));
    document.getElementById('unGenRelationBtn').addEventListener('click', () => runArchiveAnalysis('relation'));

    document.getElementById('unCopyTlManualBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const lab = ensureWorkTimelineData(work);
      const src = gatherArchiveSources(work, lab);
      if (!src.hasAnySource) {
        return showToast('선택된 분석 재료가 비어 있습니다. 에피소드 보관함이나 STEP 2 유저노트를 채워 주세요.', 'error');
      }
      const existing = document.getElementById('unTimelineOut').value;
      const ok = await copyToClipboard(buildTimelinePrompt(work, lab, 'timeline', existing));
      showToast(ok ? `📅 연표 수동 프롬프트 복사 완료! (${src.usedLabels.join(' · ')})` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    document.getElementById('unCopyRelManualBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const lab = ensureWorkTimelineData(work);
      const src = gatherArchiveSources(work, lab);
      if (!src.hasAnySource) {
        return showToast('선택된 분석 재료가 비어 있습니다. 에피소드 보관함이나 STEP 2 유저노트를 채워 주세요.', 'error');
      }
      const existing = document.getElementById('unRelationOut').value;
      const ok = await copyToClipboard(buildTimelinePrompt(work, lab, 'relation', existing));
      showToast(ok ? `💞 감정선 수동 프롬프트 복사 완료! (${src.usedLabels.join(' · ')})` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    document.getElementById('unUndoTlBtn').addEventListener('click', () => {
      if (!prevTimelineText) return;
      const box = document.getElementById('unTimelineOut');
      const curr = box.value;
      box.value = prevTimelineText;
      prevTimelineText = curr;
      ensureWorkTimelineData().timelineOut = box.value;
      saveState(false, 'immediate');
      showToast('직전 사건 타임라인으로 되돌렸습니다.');
    });

    document.getElementById('unUndoRelBtn').addEventListener('click', () => {
      if (!prevRelationText) return;
      const box = document.getElementById('unRelationOut');
      const curr = box.value;
      box.value = prevRelationText;
      prevRelationText = curr;
      ensureWorkTimelineData().relationOut = box.value;
      saveState(false, 'immediate');
      showToast('직전 관계·감정선 분석으로 되돌렸습니다.');
    });

    document.getElementById('unClearTimelineBtn').addEventListener('click', () => {
      const box = document.getElementById('unTimelineOut');
      if (!box.value.trim()) return;
      saveArchiveUndo(false, box.value);
      box.value = '';
      ensureWorkTimelineData().timelineOut = '';
      saveState(false, 'immediate');
      showToast('사건 타임라인을 비웠습니다. (직전 복구 가능)');
    });

    document.getElementById('unClearRelationBtn').addEventListener('click', () => {
      const box = document.getElementById('unRelationOut');
      if (!box.value.trim()) return;
      saveArchiveUndo(true, box.value);
      box.value = '';
      ensureWorkTimelineData().relationOut = '';
      saveState(false, 'immediate');
      showToast('관계·감정선 분석을 비웠습니다. (직전 복구 가능)');
    });

    document.getElementById('unTimelineOut').addEventListener('input', (e) => {
      ensureWorkTimelineData().timelineOut = e.target.value;
      saveState(false, 'debounce');
    });
    document.getElementById('unRelationOut').addEventListener('input', (e) => {
      ensureWorkTimelineData().relationOut = e.target.value;
      saveState(false, 'debounce');
    });
    document.getElementById('unCopyTimelineBtn').addEventListener('click', async () => {
      const txt = document.getElementById('unTimelineOut').value.trim();
      if (!txt) return showToast('복사할 연표가 비어 있습니다.', 'error');
      const ok = await copyToClipboard(txt);
      showToast(ok ? '사건 타임라인 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });
    document.getElementById('unCopyRelationBtn').addEventListener('click', async () => {
      const txt = document.getElementById('unRelationOut').value.trim();
      if (!txt) return showToast('복사할 관계·감정선 분석이 비어 있습니다.', 'error');
      const ok = await copyToClipboard(txt);
      showToast(ok ? '관계·감정선 분석 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    // Mini Lorebook Events (기억관리소 통합)
    window.addEventListener('studio-archive-updated', () => {
      renderTimelineSection();
      renderLoreSection();
    });

    document.getElementById('unLoreCatInput').addEventListener('change', (e) => {
      applyLoreFormPlaceholders(e.target.value);
    });

    document.getElementById('unToggleLoreFormBtn').addEventListener('click', () => {
      const box = document.getElementById('unLoreFormBox');
      if (!box.classList.contains('hidden') && !editingLoreId) {
        box.classList.add('hidden');
      } else {
        openLoreForm(null);
      }
    });

    document.getElementById('unCancelLoreFormBtn').addEventListener('click', () => {
      editingLoreId = null;
      document.getElementById('unLoreFormBox').classList.add('hidden');
    });

    document.getElementById('unSaveLoreBtn').addEventListener('click', () => {
      const category = document.getElementById('unLoreCatInput').value;
      const title = document.getElementById('unLoreTitleInput').value.trim();
      const keywords = document.getElementById('unLoreKeywordsInput').value.trim();
      const content = document.getElementById('unLoreContentInput').value.trim();
      const statusSummary = document.getElementById('unLoreStatusSummaryInput').value.trim();
      const starred = document.getElementById('unLoreStarInput').checked;
      if (!title || !content) return showToast('카드 이름과 내용을 모두 입력해 주세요.', 'error');

      const cards = ensureWorkLorebook();
      if (editingLoreId) {
        const target = cards.find((c) => c.id === editingLoreId);
        if (target) {
          target.category = category;
          target.title = title;
          target.keywords = keywords;
          target.content = content;
          target.statusSummary = statusSummary;
          target.starred = starred;
        }
        showToast(`"${title}" 카드를 수정했습니다.`, 'success');
      } else {
        cards.push({ id: uid('lore'), category, title, keywords, content, statusSummary, starred });
        showToast(`"${title}" 카드를 추가했습니다!`, 'success');
      }
      editingLoreId = null;
      document.getElementById('unLoreFormBox').classList.add('hidden');
      saveState(false, 'immediate');
      renderLoreSection();
    });

    const addLoreCategory = () => {
      const inp = document.getElementById('unLoreNewCatInput');
      const val = inp.value.trim();
      if (!val) return showToast('추가할 카테고리 이름을 입력해 주세요.', 'error');
      if (val === '전체' || val === '미분류') return showToast(`"${val}"은 예약된 이름입니다.`, 'error');
      const cats = ensureGlobalLoreCategories();
      if (cats.includes(val)) return showToast(`"${val}" 카테고리가 이미 있습니다.`, 'error');
      cats.push(val);
      inp.value = '';
      saveState(false, 'immediate');
      renderLoreSection();
      showToast(`"${val}" 카테고리를 추가했습니다!`, 'success');
    };

    document.getElementById('unLoreAddCatBtn').addEventListener('click', addLoreCategory);
    document.getElementById('unLoreNewCatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addLoreCategory();
    });

    document.getElementById('unLoreFilterBar').addEventListener('click', async (e) => {
      const moveBtn = e.target.closest('[data-un-lore-move-cat]');
      if (moveBtn) {
        e.stopPropagation();
        const dir = moveBtn.dataset.unLoreMoveCat === 'left' ? -1 : 1;
        const idx = parseInt(moveBtn.dataset.catIdx, 10);
        const cats = ensureGlobalLoreCategories();
        const nextIdx = idx + dir;
        if (idx >= 0 && nextIdx >= 0 && nextIdx < cats.length) {
          [cats[idx], cats[nextIdx]] = [cats[nextIdx], cats[idx]];
          saveState(false, 'immediate');
          renderLoreSection();
        }
        return;
      }
      const delBtn = e.target.closest('[data-un-lore-del-cat]');
      if (delBtn) {
        e.stopPropagation();
        const cat = delBtn.dataset.unLoreDelCat;
        const allWorks = Array.isArray(B.getState().works) ? B.getState().works : [getActiveWork()];
        let usedCount = 0;
        allWorks.forEach((w) => {
          const lb = w?.pluginData?.lorebook;
          if (Array.isArray(lb)) usedCount += lb.filter((c) => c.category === cat).length;
        });
        if (usedCount > 0) {
          const ok = await showConfirm(
            `"${cat}" 카테고리를 삭제할까요?\n(전체 작품의 해당 카드 ${usedCount}개는 지워지지 않고 '미분류'로 이동됩니다.)`,
            { title: '카테고리 삭제', okText: '삭제', danger: true }
          );
          if (!ok) return;
          allWorks.forEach((w) => {
            const lb = w?.pluginData?.lorebook;
            if (Array.isArray(lb)) {
              lb.forEach((c) => { if (c.category === cat) c.category = '미분류'; });
            }
          });
        }
        B.getState().pluginData.loreCategories = ensureGlobalLoreCategories().filter((c) => c !== cat);
        if (loreFilterCat === cat) loreFilterCat = '전체';
        saveState(false, 'immediate');
        renderLoreSection();
        showToast(`"${cat}" 카테고리를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-un-lore-cat]');
      if (!btn) return;
      loreFilterCat = btn.dataset.unLoreCat;
      renderLoreSection();
    });

    document.getElementById('unLoreSearchInput').addEventListener('input', (e) => {
      loreSearchQuery = e.target.value;
      renderLoreSection();
    });

    document.getElementById('unToggleLoreSortBtn').addEventListener('click', () => {
      loreSortMode = !loreSortMode;
      if (loreSortMode) {
        loreSelectMode = false;
        selectedLoreIds.clear();
      }
      renderLoreSection();
    });
    document.getElementById('unExitLoreSortBtn').addEventListener('click', () => {
      loreSortMode = false;
      renderLoreSection();
    });
    attachGridSorter({
      containerEl: document.getElementById('unLoreGrid'),
      itemSelector: '.un-lore-card',
      idAttr: 'data-un-lore-card-id',
      isEnabled: () => loreSortMode,
      onReorder: (srcId, targetId, placeAfter) => {
        const cards = ensureWorkLorebook();
        const src = cards.find((c) => c.id === srcId);
        const tgt = cards.find((c) => c.id === targetId);
        if (!src || !tgt) return;
        if (Boolean(src.starred) !== Boolean(tgt.starred)) {
          return showToast('⭐ 중요 카드는 중요 카드끼리, 일반 카드는 일반 카드끼리 정렬할 수 있어요.');
        }
        if (reorderArrayById(cards, srcId, targetId, placeAfter)) {
          saveState(false, 'immediate');
          renderLoreSection();
        }
      }
    });

    document.getElementById('unToggleLoreSelectBtn').addEventListener('click', () => {
      loreSelectMode = !loreSelectMode;
      if (loreSelectMode) loreSortMode = false;
      else selectedLoreIds.clear();
      renderLoreSection();
    });

    document.getElementById('unLoreSelectAllChk').addEventListener('change', (e) => {
      const shouldCheck = e.target.checked;
      document.querySelectorAll('#unLoreGrid [data-un-lore-card-id]').forEach((card) => {
        const id = card.dataset.unLoreCardId;
        if (shouldCheck) selectedLoreIds.add(id);
        else selectedLoreIds.delete(id);
      });
      renderLoreSection();
    });

    document.getElementById('unLoreBulkMoveBtn').addEventListener('click', () => {
      if (selectedLoreIds.size === 0) return showToast('먼저 이동할 카드를 체크해 주세요.', 'error');
      const targetCat = document.getElementById('unLoreBulkCatSelect').value || '미분류';
      let moved = 0;
      ensureWorkLorebook().forEach((c) => {
        if (selectedLoreIds.has(c.id)) {
          c.category = targetCat;
          moved += 1;
        }
      });
      saveState(false, 'immediate');
      renderLoreSection();
      showToast(`선택한 ${moved}개 카드를 [${targetCat}] 카테고리로 일괄 이동했습니다!`, 'success');
    });

    document.getElementById('unLoreBulkStarBtn').addEventListener('click', () => {
      if (selectedLoreIds.size === 0) return showToast('먼저 강조할 카드를 체크해 주세요.', 'error');
      let cnt = 0;
      ensureWorkLorebook().forEach((c) => {
        if (selectedLoreIds.has(c.id)) { c.starred = true; cnt += 1; }
      });
      saveState(false, 'immediate');
      renderLoreSection();
      showToast(`선택한 ${cnt}개 카드를 중요 표시(⭐) 했습니다!`, 'success');
    });

    document.getElementById('unLoreBulkUnstarBtn').addEventListener('click', () => {
      if (selectedLoreIds.size === 0) return showToast('먼저 해제할 카드를 체크해 주세요.', 'error');
      let cnt = 0;
      ensureWorkLorebook().forEach((c) => {
        if (selectedLoreIds.has(c.id)) { c.starred = false; cnt += 1; }
      });
      saveState(false, 'immediate');
      renderLoreSection();
      showToast(`선택한 ${cnt}개 카드의 중요 표시를 해제했습니다.`);
    });

    document.getElementById('unLoreBulkCopyBtn').addEventListener('click', async () => {
      if (selectedLoreIds.size === 0) return showToast('먼저 복사할 카드를 체크해 주세요.', 'error');
      const picked = ensureWorkLorebook().filter((c) => selectedLoreIds.has(c.id));
      const hasSecret = picked.some((c) => isSecretLoreCategory(c.category));
      if (hasSecret) {
        const lines = picked.map((c) => `(${c.category}) ${c.title}: ${c.content}`).join('\n');
        const ooc = `[OOC: 아래 설정 및 떡밥·비밀은 복선·암시로만 은근히 반영하고, 결정적 계기 전에는 직접 폭로하지 말 것. 확인 답 없이 즉시 진행.\n${lines}]`;
        const ok = await copyToClipboard(ooc);
        showToast(ok ? `💬 비밀 카드가 포함되어 스포방지 OOC(${picked.length}건)로 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else {
        const inlineLines = picked.map((c) => formatInlineLoreText(c)).join('\n');
        const ok = await copyToClipboard(inlineLines);
        showToast(ok ? `📌 선택한 ${picked.length}개 카드를 참고 투입 형식으로 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      }
    });

    document.getElementById('unLoreBulkStatusCopyBtn').addEventListener('click', async () => {
      if (selectedLoreIds.size === 0) return showToast('먼저 복사할 카드를 체크해 주세요.', 'error');
      const picked = ensureWorkLorebook().filter((c) => selectedLoreIds.has(c.id));
      const res = formatStatusLoreBulk(picked);
      if (res.usableCount === 0) {
        return showToast('떡밥/비밀 카드는 스포일러 방지를 위해 상태창 복사를 지원하지 않습니다. [📌 선택 참고 복사]를 이용해 주세요.', 'error');
      }
      const ok = await copyToClipboard(res.text);
      if (!ok) return showToast('복사에 실패했습니다.', 'error');
      if (res.excludedSecrets > 0) {
        showToast(`📊 선택한 ${res.usableCount}개 상태창용 복사 완료! (떡밥/비밀 ${res.excludedSecrets}개는 스포 방지를 위해 자동 제외됨)`, 'success');
      } else {
        showToast(`📊 선택한 ${res.usableCount}개 카드를 상태창용 형식으로 복사했습니다!`, 'success');
      }
    });

    document.getElementById('unLoreBulkDeleteBtn').addEventListener('click', async () => {
      if (selectedLoreIds.size === 0) return showToast('먼저 삭제할 카드를 체크해 주세요.', 'error');
      const count = selectedLoreIds.size;
      const ok = await showConfirm(`선택한 로어북 카드 ${count}개를 한꺼번에 삭제할까요?`, {
        title: '로어북 일괄 삭제',
        okText: `${count}개 삭제`,
        danger: true
      });
      if (!ok) return;
      getActiveWork().pluginData.lorebook = ensureWorkLorebook().filter((c) => !selectedLoreIds.has(c.id));
      selectedLoreIds.clear();
      saveState(false, 'immediate');
      renderLoreSection();
      showToast(`로어북 카드 ${count}개를 일괄 삭제했습니다.`);
    });

    document.getElementById('unLoreGrid').addEventListener('click', async (e) => {
      if (loreSelectMode) {
        const card = e.target.closest('[data-un-lore-card-id]');
        if (!card) return;
        const id = card.dataset.unLoreCardId;
        if (selectedLoreIds.has(id)) selectedLoreIds.delete(id);
        else selectedLoreIds.add(id);
        renderLoreSection();
        return;
      }
      const btn = e.target.closest('[data-un-lore-act]');
      if (!btn) return;
      const cards = ensureWorkLorebook();
      const card = cards.find((c) => c.id === btn.dataset.loreId);
      if (!card) return;
      const act = btn.dataset.unLoreAct;

      if (act === 'move-up' || act === 'move-down') {
        const visibleIds = [...document.querySelectorAll('#unLoreGrid [data-un-lore-card-id]')]
          .map((el) => el.dataset.unLoreCardId)
          .filter((id) => {
            const c = cards.find((x) => x.id === id);
            return c && Boolean(c.starred) === Boolean(card.starred);
          });
        if (stepArrayById(cards, card.id, act === 'move-up' ? -1 : 1, visibleIds)) {
          saveState(false, 'immediate');
          renderLoreSection();
        }
      } else if (act === 'star') {
        card.starred = !card.starred;
        saveState(false, 'immediate');
        renderLoreSection();
      } else if (act === 'edit') {
        openLoreForm(card);
      } else if (act === 'delete') {
        const ok = await showConfirm(`"${card.title}" 로어북 카드를 삭제할까요?`, { title: '카드 삭제', okText: '삭제', danger: true });
        if (!ok) return;
        getActiveWork().pluginData.lorebook = cards.filter((c) => c.id !== card.id);
        saveState(false, 'immediate');
        renderLoreSection();
        showToast('카드를 삭제했습니다.');
      } else if (act === 'copy-inline') {
        const txt = formatInlineLoreText(card);
        const ok = await copyToClipboard(txt);
        showToast(ok ? `📌 "${card.title}" 참고 투입 복사 완료! 내 채팅 맨 아래 줄바꿈 후 붙여넣으세요.` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'copy-status') {
        if (isSecretLoreCategory(card.category)) {
          return showToast('떡밥/비밀 카드는 스포일러 방지를 위해 [💬 스포방지 OOC 복사]만 지원합니다.', 'error');
        }
        const txt = formatStatusLoreSingle(card);
        const ok = await copyToClipboard(txt);
        showToast(ok ? `📊 "${card.title}" 상태창용 복사 완료! 직전 AI 상태창 맨 밑에 붙여넣으세요.` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'copy-ooc') {
        const txt = `[OOC: 아래 떡밥·비밀 설정은 복선·암시로만 은근히 반영하고, 결정적 계기 전에는 직접 폭로하거나 드러내지 말 것. 확인 답 없이 즉시 진행.\n(${card.category}) ${card.title}: ${card.content}]`;
        const ok = await copyToClipboard(txt);
        showToast(ok ? `💬 "${card.title}" 스포방지 OOC 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      }
    });

    document.getElementById('unCopyAllLoreBtn').addEventListener('click', async () => {
      const cards = ensureWorkLorebook();
      if (cards.length === 0) return showToast('복사할 로어북 카드가 없습니다.', 'error');
      const text = cards.map((c) => `[${c.category}: ${c.title}] ${c.content}`).join('\n');
      const ok = await copyToClipboard(text);
      showToast(ok ? `로어북 카드 ${cards.length}개 전체 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    const buildLoreCompressPrompt = (cards) => {
      const raw = cards.map((c) => `[${c.category}] ${c.title}${c.keywords ? ` (${c.keywords})` : ''}: ${c.content}`).join('\n');
      return `당신은 롤플레이 로어북 정리 전문가입니다. 아래 조연·장소·떡밥·조직·규칙 카드를 중복 없이 한눈에 들어오는 초압축 설정집으로 정리하세요. 마크다운 기호(*, **, #, -)와 줄 끝 마침표 없이 대괄호 분류와 짧은 한 줄 개조식으로만 출력하세요.\n\n${raw}`;
    };

    document.getElementById('unToggleLoreAiBtn').addEventListener('click', () => {
      const box = document.getElementById('unLoreAiBox');
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) document.getElementById('unLoreAiOutput').focus();
    });

    document.getElementById('unCopyLoreManualBtn').addEventListener('click', async () => {
      const cards = ensureWorkLorebook();
      if (cards.length === 0) return showToast('압축할 로어북 카드가 없습니다.', 'error');
      const ok = await copyToClipboard(buildLoreCompressPrompt(cards));
      if (ok) {
        document.getElementById('unLoreAiBox').classList.remove('hidden');
        document.getElementById('unLoreAiOutput').focus();
        showToast('📋 수동 압축 프롬프트 복사 완료! 외부 웹 AI 답변을 아래 [압축 로어북 결과] 칸에 붙여넣으세요.', 'success');
      } else {
        showToast('복사에 실패했습니다.', 'error');
      }
    });

    document.getElementById('unSummarizeLoreBtn').addEventListener('click', async () => {
      const work = getActiveWork();
      const cards = ensureWorkLorebook(work);
      if (cards.length === 0) return showToast('압축할 로어북 카드가 없습니다.', 'error');
      const btn = document.getElementById('unSummarizeLoreBtn');
      const spinner = document.getElementById('unLoreSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const prompt = buildLoreCompressPrompt(cards);
        const out = await callGeminiAPI(prompt, null, { rawOutput: true });
        const cleaned = cleanForbiddenSymbols(out);
        const targetWork = B.getState().works.find((w) => w.id === work.id) || work;
        setWorkLoreCompressed(cleaned, targetWork);
        saveState(false, 'immediate');
        if (getActiveWork().id === work.id) {
          document.getElementById('unLoreAiOutput').value = cleaned;
          document.getElementById('unLoreAiBox').classList.remove('hidden');
          updateLoreToggleIndicator();
        }
        showToast('로어북 API 압축 정리 완료!', 'success');
      } catch (err) {
        showToast(`압축 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    document.getElementById('unLoreAiOutput').addEventListener('input', (e) => {
      setWorkLoreCompressed(e.target.value);
      updateLoreToggleIndicator();
      saveState(false, 'debounce');
    });

    document.getElementById('unCleanLoreAiBtn').addEventListener('click', () => {
      const box = document.getElementById('unLoreAiOutput');
      if (!box.value.trim()) return showToast('세탁할 압축 로어북 내용이 비어 있습니다.', 'error');
      const cleaned = cleanForbiddenSymbols(box.value);
      box.value = cleaned;
      setWorkLoreCompressed(cleaned);
      updateLoreToggleIndicator();
      saveState(false, 'immediate');
      showToast('압축 로어북의 금지 기호와 마침표를 깔끔하게 세탁했습니다!', 'success');
    });

    document.getElementById('unClearLoreAiBtn').addEventListener('click', () => {
      const box = document.getElementById('unLoreAiOutput');
      if (!box.value.trim()) return;
      box.value = '';
      setWorkLoreCompressed('');
      updateLoreToggleIndicator();
      saveState(false, 'immediate');
      showToast('압축 로어북 결과 칸을 비웠습니다.');
    });

    document.getElementById('unCopyLoreAiBtn').addEventListener('click', async () => {
      const text = document.getElementById('unLoreAiOutput').value.trim();
      if (!text) return showToast('복사할 압축 로어북이 비어 있습니다.', 'error');
      const ok = await copyToClipboard(text);
      showToast(ok ? '압축 로어북 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    document.getElementById('unCloseLoreAiBtn').addEventListener('click', () => {
      document.getElementById('unLoreAiBox').classList.add('hidden');
    });
  }

  /* ---------- Register Memory API & Tab ---------- */
  function registerBridgeApi() {
    B.registerMemoryApi({
      renderAll,
      renderPresetChips,
      renderMemoState,
      renderHistoryBtnBadge,
      syncPromptPreview() {
        const box = document.getElementById('prompt1PreviewBox');
        if (box) box.textContent = B.getState().settings.prompt1;
      },
      syncCurrentNoteFromWork() {
        const work = getActiveWork();
        const inp = document.getElementById('currentNoteInput');
        if (inp) inp.value = work.currentNote || '';
        updateStep2Diagnostics();
        if (compareModeOpen) renderCompareView();
      },
      applyToStep3(text) {
        const box = document.getElementById('resultNoteInput');
        if (box && box.value.trim()) saveUndoSnapshot(box.value);
        setResultNoteValue(text);
      },
      flashSaveStatus() {
        const el = document.getElementById('step2SaveStatus');
        if (!el) return;
        el.textContent = '저장됨 · 방금';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(() => { el.textContent = '자동 저장됨'; }, 1500);
      },
      resetUndoSnapshot,
      resetTransientUI: resetEpisodeTransientUI,
      clearWorkDrafts(workId) {
        saveStep3Draft(workId, '');
        saveEpSourceDraft(workId, '');
        delete lastClearedReportByWork[workId];
      },
      clearAllDrafts() {
        step3Drafts = {};
        epSourceDrafts = {};
        Object.keys(lastClearedReportByWork).forEach((k) => delete lastClearedReportByWork[k]);
        try {
          localStorage.removeItem(STEP3_DRAFT_KEY);
          localStorage.removeItem(EP_SOURCE_DRAFT_KEY);
        } catch {}
      }
    });
  }

  B.registerTab({
    id: 'usernote',
    label: '🧠 기억관리소',
    defaultActive: true,
    mount(panelEl) {
      injectStyles();
      renderSkeleton(panelEl);
      step3Drafts = loadStep3Drafts();
      epSourceDrafts = loadEpSourceDrafts();
      registerBridgeApi();
      bindMemoryEvents();
      renderAll();
    },
    onActivate() {
      renderMemoState();
      updateStep2Diagnostics();
      updateStep3Diagnostics();
      if (activeUnSubTab === 'episodes') renderEpisodeList();
      else if (activeUnSubTab === 'timeline') renderTimelineSection();
      else if (activeUnSubTab === 'lore') renderLoreSection();
    },
    onWorkChange() {
      renderAll();
    },
    onStateReload() {
      renderAll();
    }
  });
})();
