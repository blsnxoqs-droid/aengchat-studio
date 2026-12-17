(() => {
  'use strict';

  const B = window.StudioBridge;
  if (!B) return;

  const OOC_FOOTER = '지금까지의 사건·감정선·캐릭터 말투는 유지하되, 별도의 OOC 확인 답변 없이 위 상황을 자연스럽게 전개하며 즉시 롤플레잉을 이어갈 것.';

  const DEFAULT_GACHA_GENRES = ['로맨스', '캠퍼스/일상', '스릴러/미스터리', '코미디/티키타카', '오피스/현대극', '판타지/오컬트'];
  const DEFAULT_GACHA_MOODS = ['설렘·밀착', '질투·신경전', '오해·갈등', '일상·코미디', '반전·스릴'];
  const MOOD_ICON_MAP = {
    '설렘·밀착': '💕 ',
    '질투·신경전': '⚡ ',
    '오해·갈등': '🌧️ ',
    '일상·코미디': '😆 ',
    '반전·스릴': '🔮 '
  };

  /* 무료 오프라인 풀 (장르별 + 분위기 태그 매칭) */
  const OFFLINE_EVENTS = {
    '로맨스': [
      { mood: '설렘·밀착', text: '갑작스러운 소나기에 두 사람만 좁은 처마 아래나 카페 구석에 갇혀 옷을 말리며 가까워지는 상황' },
      { mood: '설렘·밀착', text: '상대가 평소와 다르게 열이 살짝 오르거나 컨디션이 무너져, 약해진 모습으로 유저에게 기대오는 상황' },
      { mood: '일상·코미디', text: '우연히 마주친 제3자가 둘의 관계를 연인이나 특별한 사이로 오해해, 어색하게 말을 맞추게 되는 상황' },
      { mood: '설렘·밀착', text: '유저가 무심코 흘린 소지품이나 옷에 밴 향기를 상대가 남몰래 챙겨두고 있었던 사실이 들키는 상황' },
      { mood: '설렘·밀착', text: '정전이나 엘리베이터 일시 멈춤으로 어둠 속에 단둘이 남아, 평소 못 하던 진심이 새어 나오는 상황' },
      { mood: '질투·신경전', text: '상대가 유저가 다른 사람과 다정하게 웃는 모습을 목격하고, 애써 티 안 내려다 질투가 터지는 상황' },
      { mood: '질투·신경전', text: '유저에게 호감을 보이는 낯선 인물이나 경쟁 캐릭터가 등장해, 상대가 노골적으로 소유욕을 드러내는 상황' },
      { mood: '오해·갈등', text: '상대가 유저를 지키려다 숨긴 사소한 거짓말이 들통나며, 서운함과 진심이 정면으로 부딪히는 상황' },
      { mood: '반전·스릴', text: '오래전 두 사람이 이미 스쳐 지나갔거나 잊고 있던 결정적 인연의 흔적이 뜻밖의 장소에서 드러나는 상황' }
    ],
    '캠퍼스/일상': [
      { mood: '설렘·밀착', text: '갑자기 교수님이나 선배의 급한 호출·과제 변경으로, 두 사람이 밤늦게 빈 강의실이나 동아리방에 남게 되는 상황' },
      { mood: '일상·코미디', text: '축제나 MT 준비 도중 예상치 못한 사고(재료 누락, 우천 등)가 터져 둘이 급하게 수습하러 나서는 상황' },
      { mood: '일상·코미디', text: '편의점이나 학교 앞 골목에서 평소 완벽해 보이던 상대의 허당기 넘치는 의외의 사생활을 목격하는 상황' },
      { mood: '반전·스릴', text: '도서관이나 카페에서 자리가 없어 우연히 합석했다가, 노트나 핸드폰 화면에 뜬 뜻밖의 메모를 보게 되는 상황' },
      { mood: '질투·신경전', text: '갑작스러운 팀플 조 편성이나 자리 배정으로 어색했던 인물과 억지로 한 팀이 되어 미묘한 신경전이 벌어지는 상황' },
      { mood: '설렘·밀착', text: '막차를 놓치거나 지갑을 두고 나와, 어쩔 수 없이 상대의 도움을 받아 밤거리를 함께 걷게 되는 상황' },
      { mood: '오해·갈등', text: '학과나 동아리 내 헛소문 때문에 두 사람 사이에 어색한 기류가 흐르며 단둘이 해명할 자리가 생기는 상황' }
    ],
    '스릴러/미스터리': [
      { mood: '반전·스릴', text: '아무도 없어야 할 공간에서 발신인 불명의 쪽지나 낯선 물건이 발견되어 긴장감이 감도는 상황' },
      { mood: '오해·갈등', text: '상대가 평소 절대 꺼내지 않던 과거의 흔적이나 숨겨둔 상처를 유저가 우연히 목격하고 정적이 흐르는 상황' },
      { mood: '반전·스릴', text: '외부 연락이 갑자기 끊기거나 출입구가 잠겨, 누군가 의도적으로 판을 짰다는 의심이 드는 상황' },
      { mood: '오해·갈등', text: '믿고 있던 조연의 말과 실제 정황이 미세하게 어긋나, 상대와 유저 중 한 명이 거짓말을 눈치채는 상황' },
      { mood: '설렘·밀착', text: '추격자나 수상한 시선을 피해 좁은 공간에 급히 몸을 숨기며 숨소리가 들릴 만큼 밀착하게 되는 상황' },
      { mood: '질투·신경전', text: '유저의 안전을 두고 상대와 다른 인물이 서로 다른 방식을 고집하며 팽팽한 기싸움을 벌이는 상황' }
    ],
    '코미디/티키타카': [
      { mood: '일상·코미디', text: '사소한 내기나 게임에서 진 쪽이 하루 동안 상대의 소원을 들어주기로 했는데, 예상 밖의 조건이 걸리는 상황' },
      { mood: '일상·코미디', text: '상대가 유저에게 보낼 메시지를 잘못 보내거나 말실수를 해서, 필사적으로 수습하려다 일이 더 커지는 상황' },
      { mood: '일상·코미디', text: '요리나 조립 같은 간단한 일을 같이 하다가 대참사가 벌어져, 서로 네 탓이라며 투닥거리는 상황' },
      { mood: '설렘·밀착', text: '길에서 만난 길고양이나 강아지가 유독 무뚝뚝한 상대에게만 달라붙어, 상대가 당황하며 의외의 다정한 면모를 보이는 상황' },
      { mood: '반전·스릴', text: '둘이 몰래 땡땡이치거나 엉뚱한 일을 꾸미다가 하필 제일 걸리면 안 되는 사람과 딱 마주치는 상황' },
      { mood: '질투·신경전', text: '상대가 인터넷에서 배운 어설픈 플러팅을 진지하게 써먹었다가, 옆 인물이 비웃으며 끼어드는 상황' }
    ],
    '오피스/현대극': [
      { mood: '설렘·밀착', text: '중요한 미팅 직전 자료나 의상에 돌발 문제가 생겨, 두 사람이 비상계단이나 회의실에서 급히 수습하며 가까워지는 상황' },
      { mood: '설렘·밀착', text: '야근 후 건물 난방이나 조명이 꺼진 사무실에 단둘이 남아, 직함 떼고 속마음을 나누게 되는 상황' },
      { mood: '질투·신경전', text: '갑작스러운 지방 출장이나 외근 일정이 겹쳐, 경쟁 인물과 함께 같은 차를 타고 이동하게 되는 상황' },
      { mood: '오해·갈등', text: '회식 자리에서 취한 상사나 동료를 피해 옥상으로 잠깐 도망쳐 나왔다가, 뜻밖의 속사정을 듣게 되는 상황' },
      { mood: '일상·코미디', text: '사내에 두 사람과 관련된 엉뚱한 소문이 돌기 시작해, 해명할지 모른 척할지 진지하게 논의하게 되는 상황' },
      { mood: '반전·스릴', text: '프로젝트 내부 기밀이나 경쟁 팀의 움직임과 관련해 상대가 숨겨왔던 진짜 목적이 드러나는 상황' }
    ],
    '판타지/오컬트': [
      { mood: '설렘·밀착', text: '갑작스러운 마력 폭주나 저주의 여파로 두 사람 사이에 일시적인 신체 감각 공유나 거리 제한이 걸리는 상황' },
      { mood: '반전·스릴', text: '금지된 유물이나 고서에서 정체불명의 빛이 새어 나와, 주변 공간이 잠시 과거의 기억을 비추는 상황' },
      { mood: '오해·갈등', text: '상대가 숨겨왔던 비인간적 본능이나 약점이 특정 조건 때문에 제어되지 않아 유저가 직접 진정시켜야 하는 상황' },
      { mood: '설렘·밀착', text: '안전지대라 믿었던 거점에 낯선 결계 침입 흔적이 남아, 긴급히 몸을 숨기며 밀착하는 상황' },
      { mood: '질투·신경전', text: '계약이나 표식을 둘러싸고 다른 세력의 인물이 유저에게 접근해 상대의 경계심과 독점욕이 폭발하는 상황' }
    ]
  };

  const DEFAULT_LORE_CATEGORIES = ['조연/인물', '장소/배경', '떡밥/비밀', '아이템/설정'];
  const DEFAULT_QNA_CATEGORIES = ['관계별', '외전', '기타'];

  let activeSubTab = 'gacha';
  let lastOfflineText = '';
  let prevTimelineText = '';
  let prevRelationText = '';
  let qnaFilterCat = '전체';
  let activeQnaSetId = null;
  let editingQnaSetId = null;
  let editingQnaStepId = null;
  let loreFilterCat = '전체';
  let loreSearchQuery = '';
  let editingLoreId = null;
  let loreSelectMode = false;
  let loreSortMode = false;
  const selectedLoreIds = new Set();
  let rootEl = null;

  /* ---------- Scoped Styles ---------- */
  function injectStyles() {
    if (document.getElementById('tab-lab-styles')) return;
    const style = document.createElement('style');
    style.id = 'tab-lab-styles';
    style.textContent = `
      .lb-subpanel { width: 100%; min-width: 0; }
      .lb-subtabs {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        width: 100%;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        padding: 8px 10px;
        box-shadow: var(--shadow-sm);
      }
      .lb-subtab-btn {
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-sub);
        padding: 7px 13px;
        border-radius: 9px;
        font-size: 13px;
        font-weight: 700;
      }
      .lb-subtab-btn:hover { background: var(--surface-hover); color: var(--text); }
      .lb-subtab-btn.active {
        background: var(--primary-soft);
        border-color: var(--primary-border);
        color: var(--primary);
      }
      .lb-grid-2 {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 14px;
        align-items: start;
        width: 100%;
      }
      .lb-grid-2 > * { min-width: 0; }
      .lb-chip-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }
      .lb-mood-chip {
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid var(--border);
        background: var(--surface-sub);
        color: var(--text-sub);
        font-size: 12.5px;
        font-weight: 700;
      }
      .lb-mood-chip:hover { background: var(--surface-hover); }
      .lb-mood-chip.active {
        background: var(--primary-soft);
        border-color: var(--primary);
        color: var(--primary);
      }
      .lb-ooc-bar {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
        padding: 8px 10px;
        margin-bottom: 8px;
        border: 1px solid var(--success-border);
        background: var(--success-soft);
        border-radius: var(--radius-sm);
      }
      .lb-tail-preview {
        padding: 8px 10px;
        margin-bottom: 10px;
        border: 1px solid var(--primary-border);
        background: var(--primary-soft);
        border-radius: var(--radius-sm);
        font-size: 12px;
        color: var(--text-sub);
        word-break: break-word;
      }
      .lb-tail-preview code {
        color: var(--primary);
        font-weight: 700;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      }
      .lb-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 10px;
      }
      .lb-item-card, .lb-lore-card, .lb-qna-step {
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--surface-sub);
        padding: 11px 12px;
      }
      .lb-item-head, .lb-lore-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 6px;
      }
      .lb-item-body, .lb-lore-body {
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
      .lb-lore-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      .lb-lore-grid .lb-lore-card {
        display: flex;
        flex-direction: column;
      }
      .lb-lore-grid .lb-lore-card .action-row {
        margin-top: auto !important;
        padding-top: 8px;
      }
      .lb-lore-card.starred {
        border-color: var(--warn-border);
        background: var(--warn-soft);
      }
      .lb-lore-card.selectable { cursor: pointer; }
      .lb-lore-card.selected {
        border-color: var(--primary);
        background: var(--primary-soft);
        box-shadow: 0 0 0 1.5px var(--primary-border);
      }
      .lb-bulk-bar {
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
      .lb-bulk-group {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .lb-bulk-bar select {
        width: auto;
        min-width: 115px;
        padding: 4px 8px;
        font-size: 12px;
        height: 28px;
      }
      .lb-card-chk {
        width: 16px;
        height: 16px;
        margin: 0;
        accent-color: var(--primary);
        cursor: pointer;
        flex-shrink: 0;
      }
      .lb-keywords {
        font-size: 11.5px;
        color: var(--primary);
        font-weight: 600;
        margin-bottom: 6px;
      }
      .lb-qna-bar {
        display: flex;
        gap: 8px;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        padding: 10px 12px;
        margin-bottom: 12px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--surface-sub);
      }
      .lb-qna-set-box {
        border: 1px solid var(--border);
        border-radius: 11px;
        background: var(--surface);
        padding: 13px 14px;
        margin-top: 10px;
      }
      .lb-empty {
        text-align: center;
        color: var(--text-muted);
        padding: 26px 12px;
        font-size: 13px;
        border: 1px dashed var(--border-strong);
        border-radius: 10px;
      }
      .lb-check-line {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--text-sub);
        cursor: pointer;
        user-select: none;
      }
      .lb-check-line input { width: auto; margin: 0; accent-color: var(--primary); }
      .lb-pill-check {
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
      .lb-pill-check:hover { background: var(--surface-hover); }
      .lb-pill-check.checked {
        background: var(--primary-soft);
        border-color: var(--primary-border);
        color: var(--primary);
      }
      .lb-pill-check.append-on {
        background: var(--success-soft);
        border-color: var(--success-border);
        color: var(--success);
      }
      .lb-pill-check input { width: auto; margin: 0; accent-color: var(--primary); }
      .lb-pill-check.append-on input { accent-color: var(--success); }
      .lb-source-controls {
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
      .lb-source-group {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .lb-mini-grid-2 {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 8px;
      }
      .lb-cat-chip {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface-sub);
        overflow: hidden;
        transition: border-color 0.12s, background 0.12s;
      }
      .lb-cat-chip.active {
        background: var(--primary);
        border-color: var(--primary);
      }
      .lb-cat-chip-btn {
        border: none;
        background: transparent;
        padding: 3px 6px 3px 9px;
        font-size: 12px;
        font-weight: 700;
        color: var(--text-sub);
        border-radius: 0;
      }
      .lb-cat-chip-btn:hover { background: var(--surface-hover); }
      .lb-cat-chip.active .lb-cat-chip-btn { color: var(--primary-contrast, #fff); }
      .lb-cat-chip.active .lb-cat-chip-btn:hover { background: transparent; opacity: 0.92; }
      .lb-cat-chip-del {
        border: none;
        background: transparent;
        padding: 3px 7px 3px 3px;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        border-radius: 0;
      }
      .lb-cat-chip-del:hover { color: var(--danger); background: transparent; }
      .lb-cat-chip.active .lb-cat-chip-del { color: var(--primary-contrast, #fff); opacity: 0.85; }
      .lb-cat-chip.active .lb-cat-chip-del:hover { opacity: 1; color: #fecaca; }
      .lb-cat-add {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .lb-cat-add input {
        width: 116px;
        padding: 4px 9px;
        font-size: 12px;
        border-radius: 999px;
      }
      @media (max-width: 1024px) {
        .lb-grid-2 { grid-template-columns: 1fr; }
      }
      .lb-tall-textarea {
        min-height: 460px;
      }
      @media (max-width: 960px), (max-height: 620px) {
        .lb-tall-textarea {
          min-height: 260px;
        }
      }
      @media (max-width: 640px) {
        .lb-mini-grid-2 { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Helpers ---------- */
  function extractOocBlocks(text) {
    if (!text) return [];
    const src = String(text);
    const results = [];
    const startRe = /(\[|\()\s*OOC(?:\s*[:：]|\s+)/gi;
    let m;
    let cursor = 0;
    while ((m = startRe.exec(src)) !== null) {
      if (m.index < cursor) continue;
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
        const block = src.slice(m.index, endIdx).trim();
        if (block) results.push(block);
        cursor = endIdx;
        startRe.lastIndex = endIdx;
      }
    }
    return results;
  }

  function ensureGlobalGachaCats() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.gachaGenres) || st.pluginData.gachaGenres.length === 0) {
      st.pluginData.gachaGenres = [...DEFAULT_GACHA_GENRES];
    }
    if (!Array.isArray(st.pluginData.gachaMoods)) {
      st.pluginData.gachaMoods = [...DEFAULT_GACHA_MOODS];
    }
    return st.pluginData;
  }

  function normalizeMood(val) {
    const legacyMap = {
      '잔잔·설렘': '설렘·밀착',
      '아찔·밀착': '설렘·밀착',
      '유쾌·티키타카': '일상·코미디',
      '긴장·갈등': '오해·갈등',
      '반전·충격': '반전·스릴'
    };
    const mapped = legacyMap[val] || val;
    const moods = ensureGlobalGachaCats().gachaMoods;
    if (mapped === '전체 랜덤' || moods.includes(mapped)) return mapped;
    return moods[0] || '전체 랜덤';
  }

  const DEFAULT_PIXAI_NEG = 'lowres, bad anatomy, bad hands, text, error, missing fingers, extra digit, fewer digits, cropped, worst quality, low quality, jpeg artifacts, signature, watermark, blurry';
  const DEFAULT_NAI_STYLE = 'best quality, amazing quality, very aesthetic, absurdres';
  const DEFAULT_NAI_UC = 'nsfw, lowres, {bad}, error, fewer, extra, missing, worst quality, jpeg artifacts, bad quality, watermark, unfinished, displeasing, chromatic aberration, signature, extra digits, artistic error, username, scan, [abstract]';

  function normalizeImgEngine(val) {
    if (val === 'tags') return 'pixai';
    if (['niji', 'pixai', 'pixai-nat', 'nai', 'natural'].includes(val)) return val;
    return 'niji';
  }

  function getImgEngineLabel(engine) {
    const map = {
      niji: 'Niji/MJ',
      pixai: 'PixAI 태그',
      'pixai-nat': 'PixAI 자연어',
      nai: 'NovelAI',
      natural: '범용 자연어'
    };
    return map[normalizeImgEngine(engine)] || 'Niji/MJ';
  }

  function isNegCapableEngine(engine) {
    const e = normalizeImgEngine(engine);
    return e === 'pixai' || e === 'pixai-nat' || e === 'nai';
  }

  function cleanMarkdownNoiseOnly(raw) {
    if (!raw) return '';
    let out = String(raw).replace(/\r\n/g, '\n');
    out = out.replace(/\x60{3}[a-zA-Z0-9_-]*\n?/g, '');
    out = out.replace(/\x60/g, '');
    out = out.replace(/\*\*/g, '').replace(/__/g, '');
    out = out.replace(/^\s*#{1,6}\s+/gm, '');
    return out.replace(/\n{3,}/g, '\n\n').trim();
  }

  function ensureWorkLabData(work = B.getActiveWork()) {
    if (!work.pluginData || typeof work.pluginData !== 'object') work.pluginData = {};
    if (!work.pluginData.lab || typeof work.pluginData.lab !== 'object') {
      work.pluginData.lab = {
        genre: '로맨스',
        mood: '설렘·밀착',
        gachaOutput: '',
        savedEvents: [],
        charAppearance: '',
        sceneInput: '',
        imgEngine: 'niji',
        imgRatio: '--ar 2:3',
        imgLighting: '자동 추출',
        imgShot: '자동 추출',
        imgNaiV4Split: false,
        imgPromptOut: '',
        imgNegOut: '',
        imgKoSummary: '',
        imgDraftsByEngine: {},
        savedPrompts: [],
        timelineOut: '',
        relationOut: '',
        tlUseEpisodes: true,
        tlUseNote: true,
        tlUseHistory: true,
        tlAppendMode: false,
        loreCompressed: ''
      };
    }
    const lab = work.pluginData.lab;
    lab.mood = normalizeMood(lab.mood);
    lab.imgEngine = normalizeImgEngine(lab.imgEngine);
    if (typeof lab.charAppearance !== 'string') lab.charAppearance = '';
    if (typeof lab.imgPromptOut !== 'string') lab.imgPromptOut = '';
    if (typeof lab.imgNegOut !== 'string') lab.imgNegOut = '';
    if (typeof lab.imgKoSummary !== 'string') lab.imgKoSummary = '';
    if (!lab.imgDraftsByEngine || typeof lab.imgDraftsByEngine !== 'object' || Array.isArray(lab.imgDraftsByEngine)) {
      lab.imgDraftsByEngine = {};
    }
    // Migrate legacy single-slot output into current engine slot once (preserves existing user data)
    if (
      Object.keys(lab.imgDraftsByEngine).length === 0 &&
      (lab.imgPromptOut || lab.imgNegOut || lab.imgKoSummary)
    ) {
      lab.imgDraftsByEngine[lab.imgEngine] = {
        prompt: lab.imgPromptOut,
        negative: isNegCapableEngine(lab.imgEngine) ? lab.imgNegOut : '',
        summary: lab.imgKoSummary
      };
    }
    if (typeof lab.imgNaiV4Split !== 'boolean') lab.imgNaiV4Split = false;
    if (typeof lab.loreCompressed !== 'string') lab.loreCompressed = '';
    if (!Array.isArray(lab.savedEvents)) lab.savedEvents = [];
    if (!Array.isArray(lab.savedPrompts)) lab.savedPrompts = [];
    if (typeof lab.tlUseEpisodes !== 'boolean') lab.tlUseEpisodes = true;
    if (typeof lab.tlUseNote !== 'boolean') lab.tlUseNote = true;
    if (typeof lab.tlUseHistory !== 'boolean') lab.tlUseHistory = true;
    if (typeof lab.tlAppendMode !== 'boolean') lab.tlAppendMode = false;
    return lab;
  }

  function getImgEngineDraft(lab, engine = lab.imgEngine) {
    const eng = normalizeImgEngine(engine);
    if (!lab.imgDraftsByEngine || typeof lab.imgDraftsByEngine !== 'object' || Array.isArray(lab.imgDraftsByEngine)) {
      lab.imgDraftsByEngine = {};
    }
    if (!lab.imgDraftsByEngine[eng] || typeof lab.imgDraftsByEngine[eng] !== 'object') {
      lab.imgDraftsByEngine[eng] = { prompt: '', negative: '', summary: '' };
    }
    const d = lab.imgDraftsByEngine[eng];
    if (typeof d.prompt !== 'string') d.prompt = '';
    if (typeof d.negative !== 'string') d.negative = '';
    if (typeof d.summary !== 'string') d.summary = '';
    return d;
  }

  function setImgEngineDraft(lab, engine, patch) {
    const eng = normalizeImgEngine(engine);
    const d = getImgEngineDraft(lab, eng);
    if (patch && typeof patch.prompt === 'string') d.prompt = patch.prompt;
    if (patch && typeof patch.negative === 'string') d.negative = isNegCapableEngine(eng) ? patch.negative : '';
    if (patch && typeof patch.summary === 'string') d.summary = patch.summary;
    if (normalizeImgEngine(lab.imgEngine) === eng) {
      lab.imgPromptOut = d.prompt;
      lab.imgNegOut = d.negative;
      lab.imgKoSummary = d.summary;
    }
    return d;
  }

  function ensureGlobalImgPrefs() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (typeof st.pluginData.imgStyle !== 'string') st.pluginData.imgStyle = '';
    if (typeof st.pluginData.imgSuffix !== 'string') st.pluginData.imgSuffix = '--niji 8';
    if (typeof st.pluginData.imgAutoTail !== 'boolean') st.pluginData.imgAutoTail = true;
    if (typeof st.pluginData.pixaiStyle !== 'string') st.pluginData.pixaiStyle = '';
    if (typeof st.pluginData.pixaiNegative !== 'string') st.pluginData.pixaiNegative = DEFAULT_PIXAI_NEG;
    if (typeof st.pluginData.naiStyle !== 'string') st.pluginData.naiStyle = DEFAULT_NAI_STYLE;
    if (typeof st.pluginData.naiUc !== 'string') st.pluginData.naiUc = DEFAULT_NAI_UC;
    return st.pluginData;
  }

  function mergeCommaTagsUnique(primaryStr, extraStr, prependExtra = false) {
    const a = String(primaryStr || '').trim().replace(/^,+|,+$/g, '').trim();
    const b = String(extraStr || '').trim().replace(/^,+|,+$/g, '').trim();
    if (!a) return b;
    if (!b) return a;
    if (a.toLowerCase().includes(b.toLowerCase())) return a;
    const seen = new Set();
    const list = [];
    const order = prependExtra ? [b, a] : [a, b];
    order.forEach((chunk) => {
      chunk.split(',').forEach((part) => {
        const t = part.trim();
        if (!t) return;
        const key = t.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        list.push(t);
      });
    });
    return list.join(', ');
  }

  function extractNaiV4Blocks(text) {
    const src = String(text || '').replace(/\r\n/g, '\n').trim();
    if (!src) return [];
    const blocks = [];
    const headerRegex = /^[ \t]*(?:[-•*][ \t]+|\d+[.)][ \t]+|#{1,6}[ \t]+)?(?:\*{1,2})?(?:\[)?(BASE|CHAR\s*\d+|CHARACTER\s*\d+)(?:\])?(?:\*{1,2})?[ \t]*(?:[:：][ \t]*(?:\*{1,2})?[ \t]*|(?=\n|$))/gim;
    const matches = [...src.matchAll(headerRegex)];
    if (matches.length === 0) return [];
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      const rawName = m[1].toUpperCase().replace(/\s+/g, ' ').replace('CHARACTER', 'CHAR');
      const start = m.index + m[0].length;
      const end = i + 1 < matches.length ? matches[i + 1].index : src.length;
      const body = src.slice(start, end)
        .replace(/^\*{1,2}\s*|\s*\*{1,2}$/g, '')
        .replace(/\s*\n+\s*/g, ' ')
        .trim();
      if (body) blocks.push({ label: rawName, text: body });
    }
    return blocks;
  }

  /* 엔진별 공용 화풍/품질 + 비율 + 꼬리표 중복 없이 자동 결합 */
  function assembleFinalImagePrompt(purePrompt, opts) {
    const engine = normalizeImgEngine(opts.engine);
    let base = String(purePrompt || '').trim();
    if (!base) return '';
    if (!opts.autoTail) return base;

    if (engine === 'niji') {
      const cleanStyle = String(opts.style || '').trim().replace(/^,+|,+$/g, '').trim();
      const cleanRatio = opts.ratio && opts.ratio !== 'none' ? String(opts.ratio).trim() : '';
      const cleanSuffix = String(opts.suffix || '').trim();
      base = base.replace(/\s+--(?:ar|niji|v|p|sref|s|stylize|q|chaos|iw|no)\b[\s\S]*$/i, '').trim();
      base = base.replace(/,+$/g, '').trim();
      if (cleanStyle && !base.toLowerCase().includes(cleanStyle.toLowerCase())) {
        base = `${base}, ${cleanStyle}`;
      }
      const tailParams = [cleanRatio, cleanSuffix].filter(Boolean).join(' ');
      return tailParams ? `${base} ${tailParams}` : base;
    }

    if (engine === 'pixai' || engine === 'pixai-nat') {
      const pStyle = String(opts.pixaiStyle || '').trim();
      if (!pStyle) return base;
      if (engine === 'pixai-nat') {
        return base.toLowerCase().includes(pStyle.toLowerCase()) ? base : `${base.replace(/,+$/g, '').trim()}, ${pStyle}`;
      }
      return mergeCommaTagsUnique(base, pStyle, true);
    }

    if (engine === 'nai') {
      const nStyle = String(opts.naiStyle || '').trim();
      if (!nStyle) return base;
      const v4 = extractNaiV4Blocks(base);
      if (v4.length > 0) {
        return v4.map((blk) => {
          const content = blk.label === 'BASE' ? mergeCommaTagsUnique(blk.text, nStyle, false) : blk.text;
          return `[${blk.label}]: ${content}`;
        }).join('\n');
      }
      return mergeCommaTagsUnique(base, nStyle, false);
    }

    // natural
    const cleanStyle = String(opts.style || '').trim().replace(/^,+|,+$/g, '').trim();
    if (cleanStyle && !base.toLowerCase().includes(cleanStyle.toLowerCase())) {
      return `${base.replace(/,+$/g, '').trim()}, ${cleanStyle}`;
    }
    return base;
  }

  function assembleNegativePrompt(sceneNeg, opts) {
    const engine = normalizeImgEngine(opts.engine);
    const localNeg = String(sceneNeg || '').trim();
    if (!opts.autoTail) return localNeg;
    const globalNeg = engine === 'nai' ? String(opts.naiUc || '').trim() : String(opts.pixaiNegative || '').trim();
    if (!localNeg) return globalNeg;
    if (!globalNeg) return localNeg;
    return mergeCommaTagsUnique(globalNeg, localNeg, false);
  }

  /* ---------- Prompt Builders ---------- */
  function buildGachaPrompt({ genre, mood, keyword, useNote, currentNote }) {
    const noteBlock = useNote && currentNote.trim()
      ? `\n\n=== [현재 작품 유저노트 (관계·상황 참고)] ===\n${currentNote.trim()}`
      : '';
    const kwBlock = keyword.trim() ? `\n추가 반영 키워드/요소: ${keyword.trim()}` : '';
    const moodText = mood === '전체 랜덤' ? '장르에 어울리는 다채로운 분위기 (설렘·긴장·코미디 골고루)' : mood;

    return `당신은 장편 AI 캐릭터 롤플레이의 전개 막힘을 뚫어주는 시나리오 디렉터입니다.
아래 조건에 맞춰 대화를 흥미롭게 흔들어줄 **돌발 이벤트 3가지**를 제안하세요. (뻔한 교통사고·기억상실 같은 클리셰 금지, 캐릭터의 감정선과 관계가 살아나는 구체적 상황 위주)

[조건]
장르: ${genre}
분위기 필터: ${moodText}${kwBlock}

[출력 형식 - 정확히 아래 형태로만 출력]
[이벤트 1] 한 줄 제목
상황: 사건 내용과 캐릭터의 예상 반응 (2줄 이내)
OOC: [OOC: 다음 턴부터 자연스럽게 (여기에 바로 복붙할 수 있는 구체적 상황 투입 지시문 작성). ${OOC_FOOTER}]

[이벤트 2] 한 줄 제목
상황: ...
OOC: [OOC: ... ${OOC_FOOTER}]

[이벤트 3] 한 줄 제목
상황: ...
OOC: [OOC: ... ${OOC_FOOTER}]${noteBlock}`;
  }

  function buildImagePromptRequest({ sceneText, charAppearance, engine, lighting, shot, naiV4Split, useNote, currentNote }) {
    const eng = normalizeImgEngine(engine);
    const appBlock = charAppearance.trim()
      ? `\n\n=== [작품 캐릭터 고정 외형 (최우선 반영 · 이름 대신 이 외형 특징으로 정확히 치환)] ===\n${charAppearance.trim()}`
      : '';
    const noteBlock = useNote && currentNote.trim()
      ? `\n\n=== [캐릭터 분위기·상황 참고용 유저노트] ===\n${currentNote.trim()}`
      : '';

    let formatRule = '';
    let outputSchema = `===PROMPT===
(여기에 순수 영문 프롬프트만 작성 — 공용 화풍·꼬리 파라미터 제외)
===SUMMARY===
(각 인물을 어떤 외형·의상·표정으로 치환했는지 + 배경·조명 포인트를 한국어 3~4줄로 간략 요약)`;

    if (eng === 'niji') {
      formatRule = `엔진: Niji Journey / Midjourney용 영문 순수 장면 프롬프트.
1) 인원수·피사체 외형·의상·표정·포즈 → 주변 인물 외형·배치 → 배경·소품 → 조명·색감 → 구도·분위기 순으로, 자연스러운 영어 구문과 쉼표로 이어진 **단일 문단(한 덩어리)**으로 작성하세요.
2) "(Subject: ...)", "Setting:", "Lighting:", "Style:", "Camera:" 같은 섹션 라벨, 괄호(), 줄바꿈 목록, 마크다운 기호를 절대 넣지 마세요.
3) 중요: "--ar", "--niji", "--p", "--sref" 같은 꼬리 파라미터는 프로그램이 복사 시 자동으로 붙이므로 프롬프트 끝에 절대 적지 마세요.`;
    } else if (eng === 'pixai') {
      formatRule = `엔진: PixAI 일반 애니/SD 모델용 Danbooru 쉼표 태그형.
1) ===PROMPT=== 영역: 영문 소문자 쉼표 태그 1줄로 작성 (인원수 예: 1boy, 1girl → 인물 외형·의상·표정·포즈 → 배경·소품 → 조명·구도 순). "masterpiece, best quality" 같은 공용 품질 태그는 프로그램이 자동 결합하므로 생략하고 장면 묘사 태그만 적으세요. 강조가 꼭 필요할 때만 PixAI 문법 (keyword:1.2)를 제한적으로 사용하세요.
2) ===NEGATIVE=== 영역: 이 장면에서 특히 피해야 할 요소만 영문 소문자 쉼표 태그로 1줄 작성 (기본 저화질·손가락 오류 태그는 프로그램이 자동 결합하므로 장면 특화 제외 요소만 적거나 없으면 빈칸/없음).`;
      outputSchema = `===PROMPT===
(PixAI 긍정 영문 쉼표 태그 1줄 — 공용 품질 태그 제외)
===NEGATIVE===
(이 장면에 추가로 제외할 영문 태그 1줄 — 없으면 '없음')
===SUMMARY===
(각 인물을 어떤 외형·의상·표정으로 치환했는지 + 배경·조명 포인트를 한국어 3~4줄로 간략 요약)`;
    } else if (eng === 'pixai-nat') {
      formatRule = `엔진: PixAI 최신 자연어 모델(Tsubaki 등)용 영문 자연어 프롬프트.
1) ===PROMPT=== 영역: 인물 외형·의상·표정·포즈·상호작용·배경·조명·카메라 구도를 자연스럽고 생생한 영문 서술 문단(2~4문장)으로 작성하세요. 섹션 라벨("(Subject:...)")이나 마크다운 기호를 쓰지 마세요.
2) ===NEGATIVE=== 영역: 이 장면에서 피해야 할 시각적 요소가 있다면 영문 쉼표 태그로 1줄 작성 (없으면 '없음').`;
      outputSchema = `===PROMPT===
(PixAI 자연어 모델용 영문 장면 서술 단일 문단)
===NEGATIVE===
(이 장면에 추가로 제외할 영문 태그 1줄 — 없으면 '없음')
===SUMMARY===
(각 인물을 어떤 외형·의상·표정으로 치환했는지 + 배경·조명 포인트를 한국어 3~4줄로 간략 요약)`;
    } else if (eng === 'nai') {
      if (naiV4Split) {
        formatRule = `엔진: NovelAI (NAI V4) 캐릭터별 분리 프롬프트 (투샷·다인 색 번짐 방지).
1) ===PROMPT=== 영역을 반드시 아래 [BASE] / [CHAR 1] / [CHAR 2](인원 수만큼) 줄로 나누어 영문 쉼표 태그+짧은 자연어 구문으로 작성하세요.
   [BASE]: 전체 인원수(예: 1boy, 1girl), 구도·샷, 배경·장소, 소품, 조명·색감·분위기 (개별 인물 외형 제외)
   [CHAR 1]: 첫 번째 인물의 성별(boy/girl), 머리·눈·인상, 의상, 표정, 포즈·시선 (타 인물과 색·의상 섞이지 않게 독립 서술)
   [CHAR 2]: 두 번째 인물의 성별, 머리·눈·인상, 의상, 표정, 포즈·시선 (인물이 1명이면 [CHAR 1]만 작성)
   중요: "best quality, amazing quality" 같은 공용 품질 태그와 기본 UC는 프로그램이 자동 결합하므로 생략하세요. 강조 시 NAI 문법 {keyword} 또는 1.2::keyword::만 사용하세요.
2) ===NEGATIVE=== 영역: 이 장면에서 추가로 제외할 UC 태그가 있으면 1줄 작성 (없으면 '없음').`;
        outputSchema = `===PROMPT===
[BASE]: (전체 인원수, 구도, 배경, 조명, 분위기)
[CHAR 1]: (인물 1 성별, 외형, 의상, 표정, 포즈)
[CHAR 2]: (인물 2 성별, 외형, 의상, 표정, 포즈 — 1인이면 생략)
===NEGATIVE===
(이 장면에 추가로 제외할 NAI UC 태그 1줄 — 없으면 '없음')
===SUMMARY===
(CHAR 1/2가 각각 누구이며 어떤 외형·의상·표정으로 치환했는지 + 배경·조명 포인트를 한국어 3~4줄로 간략 요약)`;
      } else {
        formatRule = `엔진: NovelAI (NAI) 영문 태그+짧은 구문 프롬프트.
1) ===PROMPT=== 영역: 영문 소문자 쉼표 태그와 짧은 영어 구문으로 작성 (인원수 예: 1boy, 1girl → 외형·의상·표정·포즈 → 배경·조명·구도 순). "best quality, amazing quality" 같은 공용 품질 태그는 프로그램이 자동 결합하므로 생략하고, 강조가 꼭 필요할 때만 NAI 문법 {keyword}를 제한적으로 사용하세요.
2) ===NEGATIVE=== 영역: 이 장면에서 추가로 제외할 UC 태그가 있으면 1줄 작성 (없으면 '없음').`;
        outputSchema = `===PROMPT===
(NovelAI 긍정 영문 프롬프트 1줄 — 공용 품질 태그 제외)
===NEGATIVE===
(이 장면에 추가로 제외할 NAI UC 태그 1줄 — 없으면 '없음')
===SUMMARY===
(각 인물을 어떤 외형·의상·표정으로 치환했는지 + 배경·조명 포인트를 한국어 3~4줄로 간략 요약)`;
      }
    } else {
      formatRule = `엔진: 범용 자연어 이미지 생성 모델 (Flux, Imagen, Whisk 등).
"(Subject: ...)", "Setting:" 같은 라벨이나 괄호 없이, 시각적 디테일이 풍부한 2~4문장의 자연스러운 영문 장면 묘사 단일 문단으로 작성하세요.`;
    }

    return `당신은 웹소설·롤플레이 명장면을 AI 일러스트 생성용 영문 프롬프트로 변환하는 비주얼 디렉터입니다.
아래 [명장면 텍스트]에서 시각적 요소를 추출해 바로 쓸 수 있는 영문 프롬프트를 작성하세요.

[필수 공통 규칙]
1. 캐릭터 고유 이름 절대 금지: 이미지 AI는 캐릭터 이름(예: Seo Yi-hyun, Yu Geon 등)을 인식하지 못합니다. 영문 프롬프트에는 인물의 고유 이름을 절대 쓰지 말고, 반드시 [작품 캐릭터 고정 외형]을 최우선으로 참고해 성별·나이대·머리색과 헤어스타일·눈색·인상·체격·의상·표정·포즈 같은 **순수 시각 묘사**로 치환하세요.
2. 불필요한 꼬리표 금지: "(Subject: ...)", "Setting:", "Lighting:", "Style:", 마크다운(*, #, -) 등 구조 꼬리표 없이 지정된 출력 형식만 깔끔하게 작성하세요.
3. 시각화 원칙: 추상적인 심리·서사 단어 대신 카메라에 찍히는 표정, 시선, 손짓, 빛, 공간감으로 번역하고, 특정 실존 작가명이나 저작권 작품명은 절대 넣지 마세요.

[엔진별 출력 조건]
${formatRule}
조명/분위기 지정: ${lighting}
구도/샷 지정: ${shot}

[출력 형식 - 반드시 아래 구분선 그대로 출력]
${outputSchema}

=== [명장면 텍스트] ===
${sceneText.trim()}${appBlock}${noteBlock}`;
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
    // history는 최신순이므로 오래된 순(시간순)으로 뒤집어 대표 시점 최대 3개 선별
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
아래 [기존 사건 타임라인]에 정리된 과거 사건은 최대한 유지하되, 새로 추가된 에피소드와 유저노트 사건을 시간순에 맞게 덧붙이고 [현재 시점 & 직전 상황]과 [미해결 떡밥 · 약속 · 갈등]을 최신 상태로 갱신하세요.

=== [기존 사건 타임라인] ===
${existing}
`
      : '';

    return `당신은 장편 AI 롤플레이의 사건 연대기를 정리하는 서사 아키비스트입니다.
아래 제공된 자료에서 **[에피소드 보관함]의 구체적 사건·장면·아는 사람을 중심 뼈대**로 삼고, [STEP 2 유저노트]의 흐름·최근 사건·현재 상황·장치(와 과거 히스토리)로 빈 구간을 보완해 **시간순 전체 연표**로 재구성하세요. 자료 속 날짜·인과를 기준으로 시간순을 맞추고, 없는 날짜나 사건을 날조하지 마세요. 코드블록·굵게 강조(**, __)·제목 기호(#) 없이 대괄호 제목과 읽기 편한 줄바꿈으로 정리하세요. 문장 끝 마침표(.), 하이픈(-), 물결(~), 따옴표(") 등 자연스러운 문장 부호는 그대로 사용해도 됩니다.

[출력 구성]
[서사 타임라인]
시점/단계 | 핵심 사건 제목 — 누가 누구에게 무엇을 했고 어떤 변화가 생겼는지 1~2줄 요약 (동석/미인지 인물이 중요하면 괄호로 병기)

[현재 시점 & 직전 상황]
마지막 대화 기준 날짜·장소와 지금 막 이어지고 있는 상황 1~2줄

[미해결 떡밥 · 약속 · 갈등]
아직 해소되지 않은 비밀(누가 알고 누가 모르는지), 유효한 약속, 진행 중인 갈등만 한 줄씩 정리${appendGuide}

${src.blocksText}`;
  }

  function matchImgSectionLine(rawLine) {
    const line = String(rawLine || '').trim();
    if (!line) return null;
    const core = line
      .replace(/^#{1,6}\s+/, '')
      .replace(/^[-•*]\s+/, '')
      .replace(/^\*{1,2}/, '')
      .replace(/\*{1,2}$/, '')
      .trim();

    const delimRe = /^(?:(?:={1,}|-{1,})\s*(PROMPT|POSITIVE(?:\s+PROMPT)?|NEGATIVE(?:\s+PROMPT)?|UC|UNDESIRED\s+CONTENT|SUMMARY|요약|한국어\s*요약)\s*(?:={1,}|-{1,})|(?:\[|【)\s*(PROMPT|POSITIVE(?:\s+PROMPT)?|NEGATIVE(?:\s+PROMPT)?|UC|UNDESIRED\s+CONTENT|SUMMARY|요약|한국어\s*요약)\s*(?:\]|】))(?:\*{1,2})?\s*[:：]?\s*(.*)$/i;
    const dm = core.match(delimRe);
    if (dm) {
      const key = (dm[1] || dm[2] || '').toUpperCase().replace(/\s+/g, ' ');
      const rest = (dm[3] || '').trim();
      const bucket = /^(NEGATIVE|UC|UNDESIRED)/.test(key) ? 'negative'
        : /^(SUMMARY|요약|한국어)/.test(key) ? 'summary' : 'prompt';
      return { bucket, rest, strong: true };
    }

    const labelRe = /^(PROMPT|POSITIVE(?:\s+PROMPT)?|NEGATIVE(?:\s+PROMPT)?|UC|UNDESIRED\s+CONTENT|SUMMARY|요약|한국어\s*요약)\s*(?:[:：]\s*(.*)|$)/i;
    const lm = core.match(labelRe);
    if (lm) {
      const key = lm[1].toUpperCase().replace(/\s+/g, ' ');
      const rest = (lm[2] || '').trim();
      const isHeadingOrBold = /^#{1,6}\s+/.test(line) || /^\*{2}.+\*{2}$/.test(line);
      const hasColon = /[:：]/.test(core);
      if (hasColon || isHeadingOrBold || rest === '') {
        const bucket = /^(NEGATIVE|UC|UNDESIRED)/.test(key) ? 'negative'
          : /^(SUMMARY|요약|한국어)/.test(key) ? 'summary' : 'prompt';
        return { bucket, rest, strong: isHeadingOrBold || hasColon };
      }
    }
    return null;
  }

  function hasAutoSplitImgHeaders(rawText) {
    const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
    const seen = new Set();
    let hasStrongDelim = false;
    for (const ln of lines) {
      const m = matchImgSectionLine(ln);
      if (m) {
        seen.add(m.bucket);
        if (m.strong && /(?:^|\s)(?:={1,}|-{1,})\s*(?:PROMPT|NEGATIVE|UC|SUMMARY)|^[\[#【*]/i.test(ln.trim())) {
          hasStrongDelim = true;
        }
      }
    }
    return seen.size >= 2 || (hasStrongDelim && seen.size >= 1);
  }

  function parseImageAiOutput(raw, engine = 'niji') {
    const eng = normalizeImgEngine(engine);
    const text = String(raw || '').replace(/\r\n/g, '\n').trim();
    const stripFence = (s) => String(s || '')
      .trim()
      .replace(/^\x60{3}[a-zA-Z0-9_-]*\n?/, '')
      .replace(/\n?\x60{3}$/, '')
      .trim();

    const lines = text.split('\n');
    const buckets = { prompt: [], negative: [], summary: [] };
    let currentBucket = null;
    let foundHeaders = 0;

    for (const rawLine of lines) {
      const m = matchImgSectionLine(rawLine);
      if (m) {
        foundHeaders += 1;
        currentBucket = m.bucket;
        if (m.rest) buckets[currentBucket].push(m.rest);
      } else if (currentBucket) {
        buckets[currentBucket].push(rawLine);
      }
    }

    let prompt = '';
    let negative = '';
    let summary = '';

    if (foundHeaders > 0) {
      prompt = stripFence(buckets.prompt.join('\n'));
      negative = stripFence(buckets.negative.join('\n'));
      summary = stripFence(buckets.summary.join('\n'));
      if (!prompt) {
        const preLines = [];
        for (const rawLine of lines) {
          if (matchImgSectionLine(rawLine)) break;
          preLines.push(rawLine);
        }
        prompt = stripFence(preLines.join('\n'));
      }
    } else {
      prompt = stripFence(text);
    }

    if (/^(?:없음|none|n\/a|-)\.?$/i.test(negative)) {
      negative = '';
    }

    const hasV4 = extractNaiV4Blocks(prompt).length > 0;
    if (!hasV4 && (eng === 'niji' || eng === 'natural' || eng === 'pixai-nat')) {
      prompt = prompt.replace(/\s*\n+\s*/g, ' ').trim();
    }

    const hasStructuredMarkers = foundHeaders > 0;
    return { prompt, negative, summary, hasStructuredMarkers };
  }

  /* ---------- Q&A & Lorebook Data Helpers ---------- */
  function ensureGlobalQnaData() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.rpQnaSets)) st.pluginData.rpQnaSets = [];
    if (!Array.isArray(st.pluginData.qnaCategories)) {
      st.pluginData.qnaCategories = [...DEFAULT_QNA_CATEGORIES];
    }
    if (typeof st.pluginData.qnaUserName !== 'string') st.pluginData.qnaUserName = '';
    return st.pluginData;
  }

  function ensureGlobalLoreCategories() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.loreCategories)) {
      st.pluginData.loreCategories = [...DEFAULT_LORE_CATEGORIES];
    }
    return st.pluginData.loreCategories;
  }

  function ensureWorkLorebook(work = B.getActiveWork()) {
    if (!work.pluginData || typeof work.pluginData !== 'object') work.pluginData = {};
    if (!Array.isArray(work.pluginData.lorebook)) work.pluginData.lorebook = [];
    return work.pluginData.lorebook;
  }

  function populateSelectOptions(selectEl, cats, selectedValue = '') {
    if (!selectEl) return;
    const opts = [...cats];
    if (!opts.includes('미분류')) opts.push('미분류');
    if (selectedValue && !opts.includes(selectedValue)) opts.unshift(selectedValue);
    selectEl.innerHTML = opts.map((c) => `<option value="${B.escapeHtml(c)}">${B.escapeHtml(c)}</option>`).join('');
    selectEl.value = selectedValue && opts.includes(selectedValue) ? selectedValue : opts[0];
  }

  function applyQnaUserName(text) {
    const name = (ensureGlobalQnaData().qnaUserName || '').trim();
    if (!name) return String(text || '');
    return String(text || '').replace(/\{유저\}/g, name);
  }

  /* ---------- Rendering ---------- */
  function renderSkeleton(panelEl) {
    rootEl = panelEl;

    panelEl.innerHTML = `
      <!-- Sub-navigation (요청 순서: 사건가챠 -> 타임라인&감정정리 -> 롤플레잉 질답 -> 명장면 이미지 -> 미니 로어북) -->
      <div class="lb-subtabs">
        <button type="button" class="lb-subtab-btn active" data-lb-subtab="gacha">🎲 돌발 이벤트 뽑기</button>
        <button type="button" class="lb-subtab-btn" data-lb-subtab="timeline">🗺️ 타임라인 &amp; 감정정리</button>
        <button type="button" class="lb-subtab-btn" data-lb-subtab="qna">💬 롤플레잉 질답</button>
        <button type="button" class="lb-subtab-btn" data-lb-subtab="img">🎨 이미지 프롬프트</button>
        <button type="button" class="lb-subtab-btn" data-lb-subtab="lore">📚 미니 로어북</button>
      </div>

      <!-- Sub-tab 1: Sudden Event Gacha -->
      <div id="lbPanel-gacha" class="lb-subpanel">
        <div class="lb-grid-2">
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">GACHA</span>
                <div>
                  <h2 class="step-title">돌발 이벤트 생성기</h2>
                  <p class="step-desc">원하는 분위기 필터를 골라 바로 투입할 사건과 OOC 지시문을 뽑아줍니다.</p>
                </div>
              </div>
            </div>

            <div class="field-group">
              <label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:6px;">장르 (클릭 선택 · 커스텀 추가/삭제 가능)</label>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <div id="lbGenreChipRow" class="lb-chip-row"></div>
                <div class="lb-cat-add">
                  <input id="lbNewGenreInput" type="text" placeholder="장르 추가" maxlength="20" />
                  <button id="lbAddGenreBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
                </div>
              </div>
            </div>

            <div class="field-group">
              <label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:6px;">분위기 필터 칩 (오프라인 랜덤 · API 생성 모두 반영)</label>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <div id="lbMoodChipRow" class="lb-chip-row"></div>
                <div class="lb-cat-add">
                  <input id="lbNewMoodInput" type="text" placeholder="분위기 추가" maxlength="20" />
                  <button id="lbAddMoodBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
                </div>
              </div>
            </div>

            <div class="field-group">
              <label style="font-size:12.5px;font-weight:700;display:block;margin-bottom:5px;">추가 키워드 / 원하는 요소 (AI 생성용 · 선택)</label>
              <input id="lbKeywordInput" type="text" placeholder="예: 비 오는 밤, 질투 유발, 과거 비밀 단서, 단둘이 갇힘" />
            </div>

            <div class="field-group">
              <label class="lb-check-line">
                <input id="lbUseNoteChk" type="checkbox" checked />
                <span>현재 작품의 유저노트(STEP 2) 관계·상황 자동 반영</span>
              </label>
              <div id="lbNoteStatusHint" class="form-help"></div>
            </div>

            <div class="action-row">
              <button id="lbOfflineRollBtn" type="button" class="btn-soft grow">🎲 오프라인 랜덤 뽑기</button>
              <button id="lbAiRollBtn" type="button" class="btn-primary grow">
                <span id="lbGachaSpinner" class="spinner hidden"></span>
                <span>✨ API 맞춤 이벤트 3종</span>
              </button>
            </div>
            <div class="action-row" style="margin-top:8px;">
              <button id="lbCopyGachaPromptBtn" type="button" class="btn-sm btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 돌발 이벤트 생성 프롬프트 복사">📋 수동 생성 프롬프트 복사</button>
            </div>
          </section>

          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">RESULT</span>
                <h2 class="step-title">뽑힌 이벤트 &amp; 보관함</h2>
              </div>
              <div class="lb-chip-row">
                <button type="button" class="btn-xs" data-expand-target="lbGachaOutput">↕️ 넓게 보기</button>
                <button id="lbCopyOocOnlyBtn" type="button" class="btn-xs btn-success" title="채팅창에 바로 붙여넣을 [OOC: ...] 부분만 복사">📋 OOC만 복사</button>
                <button id="lbCopyGachaOutBtn" type="button" class="btn-xs">📋 전체 복사</button>
                <button id="lbSaveEventBtn" type="button" class="btn-xs btn-soft">⭐ 보관함 저장</button>
              </div>
            </div>

            <div id="lbOocQuickBar" class="lb-ooc-bar hidden"></div>

            <textarea id="lbGachaOutput" rows="10" placeholder="왼쪽에서 분위기 칩을 고르고 뽑거나, 외부 웹 AI에서 받은 이벤트 3종 답변을 그대로 붙여넣어 보세요.&#10;[OOC: ...] 블록이 여러 개면 상단에 [이벤트 1·2·3 OOC 복사] 버튼이 자동으로 생성됩니다."></textarea>

            <hr style="border:none;border-top:1px solid var(--border);margin:14px 0 10px;" />

            <div class="field-header">
              <span class="field-label">⭐ 이 작품에 찜해둔 전개 아이디어</span>
              <span id="lbSavedEventsCount" style="font-size:12px;color:var(--text-muted);">0개</span>
            </div>
            <div id="lbSavedEventsList" class="lb-list"></div>
          </section>
        </div>
      </div>

      <!-- Sub-tab 2: Timeline & Relation Map (에피소드 보관함 · 유저노트 · 히스토리 교차 분석 + 누적 이어쓰기) -->
      <div id="lbPanel-timeline" class="lb-subpanel hidden">
        <div style="display:flex;flex-direction:column;gap:14px;">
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
              <span id="lbTlStatusPill" class="badge ok">연동 준비</span>
            </div>

            <div class="lb-source-controls">
              <div class="lb-source-group">
                <span style="font-size:12px;font-weight:700;color:var(--text-muted);">분석 재료:</span>
                <label class="lb-pill-check" id="lbTlUseEpLabel" title="구체적인 과거 사건·대사·아는 사람(정보 비대칭)을 연표 메인 재료로 포함">
                  <input id="lbTlUseEpChk" type="checkbox" checked />
                  <span id="lbTlUseEpText">🎞️ 에피소드 보관함 (0건)</span>
                </label>
                <label class="lb-pill-check" id="lbTlUseNoteLabel" title="현재 관계·흐름·최신 시점·장치를 함께 포함">
                  <input id="lbTlUseNoteChk" type="checkbox" checked />
                  <span id="lbTlUseNoteText">📝 STEP 2 유저노트 (0자)</span>
                </label>
                <label class="lb-pill-check" id="lbTlUseHistLabel" title="과거 저장 히스토리(초기·중기·직전)를 비교해 태도·감정선 변화 궤적 추출">
                  <input id="lbTlUseHistChk" type="checkbox" checked />
                  <span id="lbTlUseHistText">🕒 히스토리 비교 (0건)</span>
                </label>
              </div>
              <div class="lb-source-group">
                <label class="lb-pill-check" id="lbTlAppendLabel" title="켜두면 아래 칸에 이미 적힌 정리본을 유지한 채 새로 추가된 사건·변화만 덧붙여 갱신합니다">
                  <input id="lbTlAppendChk" type="checkbox" />
                  <span>➕ 기존 정리본 이어쓰기</span>
                </label>
              </div>
            </div>
            <div id="lbTlSourceBanner" class="form-help" style="margin-top:8px;"></div>
          </section>

          <!-- 2-Column Workspace Cards (STEP 2 & STEP 3 동일 비율·버튼 규격) -->
          <div class="lb-grid-2">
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
                <div class="lb-chip-row">
                  <button type="button" class="btn-xs" data-expand-target="lbTimelineOut">↕️ 넓게 보기</button>
                  <button id="lbUndoTlBtn" type="button" class="btn-xs btn-warn-soft hidden">↩️ 직전 복구</button>
                  <button id="lbCopyTimelineBtn" type="button" class="btn-xs btn-success">📋 결과 복사</button>
                  <button id="lbClearTimelineBtn" type="button" class="btn-xs">비우기</button>
                </div>
              </div>

              <textarea id="lbTimelineOut" class="lb-tall-textarea" rows="16" placeholder="[✨ API 사건 연표 정리] 버튼을 누르거나 [📋 수동 연표 프롬프트 복사]로 외부 웹 AI에서 정리해 보세요."></textarea>

              <div class="action-row">
                <button id="lbGenTimelineBtn" type="button" class="btn-primary grow">
                  <span id="lbTlSpinner" class="spinner hidden"></span>
                  <span>✨ API 사건 연표 정리</span>
                </button>
                <button id="lbCopyTlManualBtn" type="button" class="btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 연표 정리 프롬프트 복사">📋 수동 연표 프롬프트 복사</button>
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
                <div class="lb-chip-row">
                  <button type="button" class="btn-xs" data-expand-target="lbRelationOut">↕️ 넓게 보기</button>
                  <button id="lbUndoRelBtn" type="button" class="btn-xs btn-warn-soft hidden">↩️ 직전 복구</button>
                  <button id="lbCopyRelationBtn" type="button" class="btn-xs btn-success">📋 결과 복사</button>
                  <button id="lbClearRelationBtn" type="button" class="btn-xs">비우기</button>
                </div>
              </div>

              <textarea id="lbRelationOut" class="lb-tall-textarea" rows="16" placeholder="[✨ API 관계·감정선 분석] 버튼을 누르거나 [📋 수동 감정선 프롬프트 복사]로 외부 웹 AI에서 정리해 보세요."></textarea>

              <div class="action-row">
                <button id="lbGenRelationBtn" type="button" class="btn-primary grow">
                  <span id="lbRelSpinner" class="spinner hidden"></span>
                  <span>✨ API 관계·감정선 분석</span>
                </button>
                <button id="lbCopyRelManualBtn" type="button" class="btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 감정선 분석 프롬프트 복사">📋 수동 감정선 프롬프트 복사</button>
              </div>
            </section>
          </div>
        </div>
      </div>

      <!-- Sub-tab 3: Roleplay Q&A Sets (수정 · 새 세트 추가 · 단계 추가 · {유저} 이름 자동 치환) -->
      <div id="lbPanel-qna" class="lb-subpanel hidden">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">Q&amp;A</span>
              <div>
                <h2 class="step-title">롤플레잉 중단 후 질답 세트</h2>
                <p class="step-desc">관계 단계별 OOC 질답 세트를 보관하고, {유저} 이름을 자동 치환해 복사하거나 새 질답·단계를 자유롭게 수정·추가합니다.</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="lbNewQnaSetBtn" type="button" class="btn-primary btn-sm">+ 새 질답 세트 추가</button>
              <button id="lbQnaExportBtn" type="button" class="btn-sm">📤 보관함 백업</button>
              <button id="lbQnaImportBtn" type="button" class="btn-sm">📥 보관함 불러오기</button>
            </div>
          </div>

          <!-- {유저} Name Substitution Bar -->
          <div class="lb-qna-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:220px;">
              <span style="font-size:12.5px;font-weight:700;color:var(--text-sub);">🏷️ {유저} 자동 치환 이름:</span>
              <input id="lbQnaUserNameInput" type="text" placeholder="비워두면 {유저} 그대로 복사 (예: 래블)" style="max-width:220px;padding:5px 9px;font-size:13px;" />
            </div>
            <span style="font-size:12px;color:var(--text-muted);">복사할 때 본문의 <code>{유저}</code>가 입력한 이름으로 자동 치환됩니다.</span>
          </div>

          <!-- Add/Edit Set Form -->
          <div id="lbQnaSetFormBox" class="hidden" style="padding:14px;margin-bottom:14px;border:1px solid var(--primary-border);border-radius:11px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:10px;">
              <span id="lbQnaSetFormTitle" class="field-label">➕ 새 질답 세트 만들기</span>
              <button id="lbCancelQnaSetBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div class="studio-form-grid-3">
              <select id="lbQnaSetCatInput"></select>
              <input id="lbQnaSetTitleInput" type="text" placeholder="세트 이름 (예: 관계 단계별 본심 질답)" />
              <input id="lbQnaSetDescInput" type="text" placeholder="간단 설명 / 투입 팁 (선택)" />
            </div>
            <textarea id="lbQnaSetPrepInput" rows="4" placeholder="질답 전 유저노트에 넣어둘 사전 설정이 있다면 입력하세요 (선택)"></textarea>
            <div class="action-row" style="margin-top:8px;">
              <div style="flex:1;"></div>
              <button id="lbSaveQnaSetBtn" type="button" class="btn-primary btn-sm">💾 세트 저장</button>
            </div>
          </div>

          <!-- Q&A Category Filter Bar -->
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:10px;padding-bottom:10px;border-bottom:1px dashed var(--border);">
            <span style="font-size:12px;font-weight:700;color:var(--text-muted);">카테고리:</span>
            <div id="lbQnaCatFilterBar" class="lb-chip-row"></div>
            <div class="lb-cat-add">
              <input id="lbQnaNewCatInput" type="text" placeholder="카테고리 추가" maxlength="20" />
              <button id="lbQnaAddCatBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
            </div>
          </div>

          <!-- Set Selector Chips -->
          <div id="lbQnaSetTabs" class="lb-chip-row" style="margin-bottom:10px;"></div>

          <!-- Active Set Content -->
          <div id="lbQnaActiveArea"></div>
        </section>
      </div>

      <!-- Sub-tab 4: Scene -> Image Prompt Extractor (Niji / PixAI / NovelAI 3종 맞춤 + 수동 답변 자동 분리) -->
      <div id="lbPanel-img" class="lb-subpanel hidden">
        <div class="lb-grid-2">
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">SCENE</span>
                <div>
                  <h2 class="step-title">명장면 → 이미지 프롬프트 추출기</h2>
                  <p class="step-desc">Niji · PixAI · NovelAI 엔진별 전용 옵션을 자동 전환하고 공용 화풍·꼬리표·네거티브를 원클릭 결합합니다.</p>
                </div>
              </div>
            </div>

            <div class="field-group">
              <div class="field-header">
                <span class="field-label">👤 이 작품 캐릭터 고정 외형 (작품별 자동 저장)</span>
                <button id="lbClearCharAppBtn" type="button" class="btn-xs">비우기</button>
              </div>
              <textarea id="lbCharAppearanceInput" rows="3" placeholder="예: 서이현: 흑발 덮머리, 날카로운 흑안, 마른 체격, 깔끔한 셔츠 / 유저: 긴 갈색 웨이브 머리, 부드러운 인상&#10;(명장면에 외형 묘사가 빠져 있어도 이 설정을 우선 반영해 영문 시각 묘사로 치환합니다)"></textarea>
            </div>

            <div class="field-group">
              <div class="field-header">
                <span class="field-label">추출할 명장면 구간</span>
                <div class="lb-chip-row"><button type="button" class="btn-xs" data-expand-target="lbSceneInput">↕️ 넓게 보기</button><button id="lbClearSceneBtn" type="button" class="btn-xs">비우기</button></div>
              </div>
              <textarea id="lbSceneInput" rows="6" placeholder="마음에 드는 채팅 답변이나 장면 묘사를 여기에 붙여넣으세요."></textarea>
            </div>

            <div class="field-group lb-mini-grid-2">
              <div>
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">프롬프트 엔진</label>
                <select id="lbImgEngine">
                  <option value="niji">Niji / Midjourney (자연어 · --ar/--niji)</option>
                  <option value="pixai">PixAI 태그형 (일반 애니/SD · 긍정/부정)</option>
                  <option value="pixai-nat">PixAI 자연어형 (Tsubaki 등 · 긍정/부정)</option>
                  <option value="nai">NovelAI (NAI · UC + V4 캐릭터 분리)</option>
                  <option value="natural">범용 자연어 (Flux / Imagen 등)</option>
                </select>
              </div>
              <div id="lbImgRatioWrap">
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">비율 파라미터 (Niji/MJ 전용)</label>
                <select id="lbImgRatio">
                  <option value="--ar 2:3">세로 포트레이트 (--ar 2:3)</option>
                  <option value="--ar 3:4">세로 스탠다드 (--ar 3:4)</option>
                  <option value="--ar 1:1">정사각형 (--ar 1:1)</option>
                  <option value="--ar 4:3">가로 스탠다드 (--ar 4:3)</option>
                  <option value="--ar 16:9">시네마틱 와이드 (--ar 16:9)</option>
                  <option value="none">비율 파라미터 없음</option>
                </select>
              </div>
              <div id="lbImgRatioNoteWrap" class="hidden" style="display:flex;align-items:flex-end;">
                <div class="form-help" style="margin:0;padding:8px 10px;border:1px solid var(--border);border-radius:var(--radius-sm);background:var(--surface-sub);width:100%;">
                  📐 비율·해상도는 해당 사이트 UI에서 직접 선택합니다.
                </div>
              </div>
            </div>

            <div class="field-group lb-mini-grid-2">
              <div>
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">조명 · 분위기 보정</label>
                <select id="lbImgLighting">
                  <option value="자동 추출">장면에서 자동 추출</option>
                  <option value="따뜻한 노을·골든아워">따뜻한 노을 · 골든아워</option>
                  <option value="차가운 밤·달빛·도시 네온">차가운 밤 · 달빛 · 네온</option>
                  <option value="부드러운 실내 창가 자연광">부드러운 실내 자연광</option>
                  <option value="비 오는 날·촉촉하고 몽환적인 분위기">비 오는 날 · 몽환적</option>
                  <option value="드라마틱한 역광·강한 명암">드라마틱 역광 · 시네마틱</option>
                  <option value="따뜻한 밤 실내·스탠드/무드등 (warm dim indoor night light, soft lamp glow)">따뜻한 밤 실내 · 스탠드/무드등</option>
                  <option value="맑고 화사한 야외 햇살 (bright sunny daylight, crisp natural sunlight)">맑고 화사한 야외 햇살</option>
                  <option value="어둡고 서늘한 로우키·짙은 그림자 (dark moody low-key lighting, deep shadows)">어둡고 서늘한 로우키 (긴장·집착)</option>
                </select>
              </div>
              <div>
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">구도 · 샷</label>
                <select id="lbImgShot">
                  <option value="자동 추출">장면에서 자동 추출</option>
                  <option value="얼굴 클로즈업 (close-up portrait)">얼굴 클로즈업</option>
                  <option value="상반신 포트레이트 (upper body)">상반신 포트레이트</option>
                  <option value="투샷/커플 구도 (two-shot, eye contact)">투샷 · 커플 구도</option>
                  <option value="전신 및 배경 강조 (full body, wide background)">전신 + 배경 강조</option>
                  <option value="다인 구도·그룹샷 (group shot, three or more characters in frame)">다인 구도 · 그룹샷 (3인 이상)</option>
                  <option value="초밀착·스킨십 프레이밍 (intimate close-up, very close distance, faces near each other)">초밀착 · 스킨십 프레이밍</option>
                  <option value="어깨 너머·시점 샷 (over-the-shoulder shot, POV gaze)">어깨 너머 · 시점 샷 (POV)</option>
                </select>
              </div>
            </div>

            <!-- Engine-specific Prefs: Niji / Natural -->
            <div id="lbImgStyleGroup" class="field-group">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">공용 화풍·스타일 키워드 (전 작품 자동 저장 · 복사 시 자동 결합)</label>
              <input id="lbImgStyleInput" type="text" placeholder="예: semi-realistic 2.5D anime illustration, soft cel shading, detailed eyes (비워도 됨)" />
            </div>

            <div id="lbImgSuffixGroup" class="field-group">
              <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">공용 꼬리 파라미터 (Niji/MJ 전용 · 전 작품 자동 저장 · 복사 시 자동 결합)</label>
              <input id="lbImgSuffixInput" type="text" placeholder="예: --niji 8 --p 내코드 --s 250 (비워도 됨)" />
            </div>

            <!-- Engine-specific Prefs: PixAI -->
            <div id="lbImgPixaiGroup" class="hidden">
              <div class="field-group">
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">PixAI 공용 품질·화풍 태그 (전 작품 저장 · Tsubaki 등 자연어 모델은 비워도 됨)</label>
                <input id="lbPixaiStyleInput" type="text" placeholder="예: masterpiece, best quality, ultra-detailed (자연어 모델은 비워두기 권장)" />
              </div>
              <div class="field-group">
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">PixAI 공용 네거티브 (Negative · 전 작품 저장 · [📋 부정 복사] 시 자동 결합)</label>
                <textarea id="lbPixaiNegInput" rows="2" placeholder="lowres, bad anatomy, bad hands, ..."></textarea>
              </div>
            </div>

            <!-- Engine-specific Prefs: NovelAI (NAI) -->
            <div id="lbImgNaiGroup" class="hidden">
              <div class="field-group">
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">NAI 공용 품질·분위기 태그 (전 작품 저장 · Base 프롬프트 뒤에 자동 결합)</label>
                <input id="lbNaiStyleInput" type="text" placeholder="예: best quality, amazing quality, very aesthetic, absurdres" />
              </div>
              <div class="field-group">
                <label style="font-size:12px;font-weight:700;display:block;margin-bottom:4px;">NAI 공용 제외 태그 (UC · 전 작품 저장 · [📋 UC 복사] 시 자동 결합)</label>
                <textarea id="lbNaiUcInput" rows="2" placeholder="nsfw, lowres, {bad}, ..."></textarea>
              </div>
              <div class="field-group">
                <label class="lb-check-line">
                  <input id="lbNaiV4SplitChk" type="checkbox" />
                  <span>🧩 V4 캐릭터별 분리 출력 (Base / Char 1 / Char 2 — 투샷 색·의상 번짐 방지)</span>
                </label>
              </div>
            </div>

            <div class="field-group" style="display:flex;flex-direction:column;gap:6px;">
              <label class="lb-check-line">
                <input id="lbImgAutoTailChk" type="checkbox" checked />
                <span>복사·보관 시 공용 화풍/품질·꼬리표·네거티브 자동 결합 (중복 자동 제거)</span>
              </label>
              <label class="lb-check-line">
                <input id="lbImgUseNoteChk" type="checkbox" checked />
                <span>현재 작품 유저노트에서 캐릭터 분위기·관계 맥락도 함께 참고</span>
              </label>
            </div>

            <div class="action-row">
              <button id="lbRunImgExtractBtn" type="button" class="btn-primary grow">
                <span id="lbImgSpinner" class="spinner hidden"></span>
                <span>✨ API 영문 프롬프트 추출</span>
              </button>
              <button id="lbCopyImgManualBtn" type="button" class="btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 영문 프롬프트 추출 지시문 복사">📋 수동 추출 프롬프트 복사</button>
            </div>
          </section>

          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">PROMPT</span>
                <h2 class="step-title">추출된 영문 프롬프트 &amp; 보관함</h2>
              </div>
              <div class="lb-chip-row">
                <button id="lbToggleImgImportBtn" type="button" class="btn-xs btn-soft" title="외부 웹 AI에서 받은 ===PROMPT=== / ===SUMMARY=== 답변 통째로 붙여넣기">📥 수동 답변 붙여넣기</button>
                <button id="lbCopyImgOutBtn" type="button" class="btn-xs btn-success" title="공용 화풍·품질·꼬리표를 결합해 바로 복붙용으로 복사">📋 완성본 복사</button>
                <button id="lbCopyImgNegBtn" type="button" class="btn-xs btn-soft hidden" title="공용 네거티브/UC + 장면 네거티브를 합쳐 복사">📋 부정 복사</button>
                <button id="lbCopyImgPureBtn" type="button" class="btn-xs" title="공용 꼬리표·품질 태그 없이 순수 장면 묘사만 복사">순수 묘사만</button>
                <button id="lbSaveImgPromptBtn" type="button" class="btn-xs btn-soft">💾 보관함 저장</button>
                <button id="lbClearImgAllBtn" type="button" class="btn-xs" title="현재 엔진의 영문·네거티브·요약 칸을 한 번에 비우기">비우기</button>
              </div>
            </div>

            <!-- Collapsible Manual AI Answer Paste & Auto-Split Box -->
            <div id="lbImgImportBox" class="hidden" style="padding:12px;margin-bottom:10px;border:1px solid var(--primary-border);border-radius:10px;background:var(--surface-sub);">
              <div class="field-header" style="margin-bottom:6px;">
                <span class="field-label">📥 외부 웹 AI 답변 (===PROMPT=== / ===SUMMARY===) 통째로 붙여넣기</span>
                <button id="lbCloseImgImportBtn" type="button" class="btn-xs">닫기</button>
              </div>
              <textarea id="lbImgImportTextarea" rows="5" placeholder="외부 웹 AI에서 받은 ===PROMPT=== ... ===NEGATIVE=== ... ===SUMMARY=== 답변 전체를 그대로 붙여넣고 아래 버튼을 누르세요."></textarea>
              <div class="action-row" style="margin-top:8px;">
                <div style="flex:1;"></div>
                <button id="lbRunImgImportBtn" type="button" class="btn-primary btn-sm">✂️ 자동 분리 · 칸에 채우기</button>
              </div>
            </div>

            <div id="lbImgTailPreview" class="lb-tail-preview"></div>
            <div id="lbImgV4QuickBar" class="lb-ooc-bar hidden"></div>

            <div class="field-group">
              <div class="field-header">
                <span id="lbImgPromptOutLabel" class="field-label">English Scene Prompt (순수 장면 묘사)</span>
                <button type="button" class="btn-xs" data-expand-target="lbImgPromptOut">↕️ 넓게 보기</button>
              </div>
              <textarea id="lbImgPromptOut" rows="6" placeholder="API 추출 결과 또는 외부 웹 AI 답변을 여기에 바로 붙여넣으세요.&#10;(===PROMPT=== / ===SUMMARY=== 전체 답변을 그대로 붙여넣어도 자동으로 분리됩니다!)"></textarea>
            </div>

            <div id="lbImgNegGroup" class="field-group hidden">
              <div class="field-header">
                <span id="lbImgNegOutLabel" class="field-label">Negative Prompt (장면 추가 제외 요소)</span>
                <button id="lbClearImgNegBtn" type="button" class="btn-xs">비우기</button>
              </div>
              <textarea id="lbImgNegOut" rows="2" placeholder="장면 특화 제외 태그가 여기에 표시됩니다. 비워두어도 [📋 부정 복사] 시 왼쪽 공용 네거티브/UC가 복사됩니다."></textarea>
            </div>

            <div class="field-group">
              <div class="field-header"><span class="field-label">추출 요소 요약 (한국어 확인용)</span></div>
              <textarea id="lbImgKoSummary" rows="4" placeholder="각 캐릭터를 어떤 외형으로 치환했는지와 배경·조명 요약이 표시됩니다."></textarea>
            </div>

            <hr style="border:none;border-top:1px solid var(--border);margin:14px 0 10px;" />

            <div class="field-header">
              <span class="field-label">🖼️ 이 작품의 명장면 프롬프트 보관함</span>
              <span id="lbSavedPromptsCount" style="font-size:12px;color:var(--text-muted);">0개</span>
            </div>
            <div id="lbSavedPromptsList" class="lb-list"></div>
          </section>
        </div>
      </div>

      <!-- Sub-tab 5: Mini Lorebook (v5 스포 방지 포함 · 기존 작품 데이터 100% 호환) -->
      <div id="lbPanel-lore" class="lb-subpanel hidden">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">LOREBOOK</span>
              <div>
                <h2 class="step-title">미니 로어북 &amp; 조연 도감</h2>
                <p class="step-desc">유저노트에 다 못 넣는 조연, 장소, 떡밥을 카드별로 모아두고 필요할 때 원클릭으로 투입하세요. (떡밥/비밀 스포 방지 자동 적용)</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="lbToggleLoreSortBtn" type="button" class="btn-sm">↕️ 순서</button>
              <button id="lbToggleLoreSelectBtn" type="button" class="btn-sm">☑️ 일괄 선택</button>
              <button id="lbToggleLoreFormBtn" type="button" class="btn-primary btn-sm">+ 새 카드 추가</button>
              <button id="lbCopyAllLoreBtn" type="button" class="btn-sm">📋 전체 복사</button>
              <button id="lbSummarizeLoreBtn" type="button" class="btn-primary btn-sm">
                <span id="lbLoreSpinner" class="spinner hidden"></span>
                <span>✨ API 압축 정리</span>
              </button>
              <button id="lbCopyLoreManualBtn" type="button" class="btn-soft btn-sm" title="API 없이 외부 웹 AI에 붙여넣을 로어북 압축 프롬프트 복사">📋 수동 압축 프롬프트 복사</button>
              <button id="lbToggleLoreAiBtn" type="button" class="btn-sm" title="API 또는 수동 압축 로어북 결과창 열기/닫기">📄 압축 결과창</button>
            </div>
          </div>

          <div id="lbLoreFormBox" class="hidden" style="padding:14px;margin-bottom:14px;border:1px solid var(--primary-border);border-radius:11px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:10px;">
              <span id="lbLoreFormTitle" class="field-label">➕ 새 로어북 카드 등록</span>
              <button id="lbCancelLoreFormBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div class="studio-form-grid-3">
              <select id="lbLoreCatInput"></select>
              <input id="lbLoreTitleInput" type="text" placeholder="이름 / 제목 (예: 박 팀장, 은빛 열쇠)" />
              <input id="lbLoreKeywordsInput" type="text" placeholder="키워드/태그 (예: 회사, 의심, 3일차)" />
            </div>
            <textarea id="lbLoreContentInput" rows="3" placeholder="인물 특징, 말투, 유저와의 관계, 숨겨진 떡밥 등을 간단명료하게 기록하세요."></textarea>
            <div class="action-row" style="margin-top:8px;">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;">
                <input id="lbLoreStarInput" type="checkbox" style="width:auto;" />
                <span>⭐ 핵심 카드로 상단 강조</span>
              </label>
              <div style="flex:1;"></div>
              <button id="lbSaveLoreBtn" type="button" class="btn-primary btn-sm">💾 카드 저장</button>
            </div>
          </div>

          <div id="lbLoreAiBox" class="hidden" style="padding:12px;margin-bottom:14px;border:1px solid var(--success-border);border-radius:10px;background:var(--success-soft);">
            <div class="field-header">
              <span class="field-label">✨ 압축 로어북 결과 <span style="font-weight:500;font-size:11.5px;color:var(--text-muted);">(작품별 자동 저장)</span></span>
              <div style="display:flex;gap:5px;flex-wrap:wrap;">
                <button type="button" class="btn-xs" data-expand-target="lbLoreAiOutput">↕️ 넓게 보기</button>
                <button id="lbCleanLoreAiBtn" type="button" class="btn-xs">🧹 기호 세탁</button>
                <button id="lbCopyLoreAiBtn" type="button" class="btn-xs btn-success">📋 복사</button>
                <button id="lbClearLoreAiBtn" type="button" class="btn-xs">비우기</button>
                <button id="lbCloseLoreAiBtn" type="button" class="btn-xs">닫기</button>
              </div>
            </div>
            <textarea id="lbLoreAiOutput" rows="6" placeholder="API 압축 정리 결과 또는 외부 웹 AI에서 받은 압축 로어북을 여기에 붙여넣으세요.&#10;작품별로 자동 저장되며 [🧹 기호 세탁] 후 바로 복사할 수 있습니다."></textarea>
          </div>

          <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;min-width:220px;">
              <div id="lbLoreFilterBar" class="lb-chip-row"></div>
              <div class="lb-cat-add">
                <input id="lbLoreNewCatInput" type="text" placeholder="카테고리 추가" maxlength="20" />
                <button id="lbLoreAddCatBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
              </div>
            </div>
            <input id="lbLoreSearchInput" type="text" class="studio-search-input" placeholder="🔍 이름, 키워드, 내용 검색..." />
          </div>

          <!-- Lorebook Sort Banner -->
          <div id="lbLoreSortBanner" class="grid-sort-banner hidden">
            <span>⋮⋮ 손잡이 드래그 · ▲▼로 카드 순서 변경 (⭐ 중요 카드는 상단 그룹 내에서 정렬)</span>
            <button id="lbExitLoreSortBtn" type="button" class="btn-xs btn-primary">완료</button>
          </div>

          <!-- Lorebook Bulk Action Bar -->
          <div id="lbLoreBulkBar" class="lb-bulk-bar hidden">
            <div class="lb-bulk-group">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;user-select:none;">
                <input id="lbLoreSelectAllChk" type="checkbox" class="lb-card-chk" />
                <span>현재 목록 전체 선택</span>
              </label>
              <span id="lbLoreSelectedBadge" class="badge ok">0개 선택</span>
            </div>
            <div class="lb-bulk-group">
              <select id="lbLoreBulkCatSelect" title="이동할 카테고리"></select>
              <button id="lbLoreBulkMoveBtn" type="button" class="btn-xs btn-primary">카테고리 이동</button>
              <button id="lbLoreBulkStarBtn" type="button" class="btn-xs btn-soft">⭐ 중요 강조</button>
              <button id="lbLoreBulkUnstarBtn" type="button" class="btn-xs">강조 해제</button>
              <button id="lbLoreBulkCopyOocBtn" type="button" class="btn-xs btn-success">💬 선택 OOC 복사</button>
              <button id="lbLoreBulkDeleteBtn" type="button" class="btn-xs btn-danger-soft">🗑️ 선택 삭제</button>
            </div>
          </div>

          <div id="lbLoreGrid" class="lb-lore-grid"></div>
        </section>
      </div>
    `;
  }

  function renderGenreChips(currentGenre) {
    const genres = ensureGlobalGachaCats().gachaGenres;
    const row = rootEl.querySelector('#lbGenreChipRow');
    if (!row) return;
    row.innerHTML = genres.map((g) => {
      const active = g === currentGenre;
      return `
        <div class="lb-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="lb-cat-chip-btn" data-lb-genre="${B.escapeHtml(g)}">${B.escapeHtml(g)}</button>
          ${genres.length > 1 ? `<button type="button" class="lb-cat-chip-del" data-lb-del-genre="${B.escapeHtml(g)}" title="'${B.escapeHtml(g)}' 장르 삭제">×</button>` : ''}
        </div>
      `;
    }).join('');
  }

  function renderMoodChips(currentMood) {
    const moods = ensureGlobalGachaCats().gachaMoods;
    const row = rootEl.querySelector('#lbMoodChipRow');
    if (!row) return;
    let html = moods.map((m) => {
      const active = m === currentMood;
      const icon = MOOD_ICON_MAP[m] || '';
      return `
        <div class="lb-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="lb-cat-chip-btn" data-lb-mood="${B.escapeHtml(m)}">${icon}${B.escapeHtml(m)}</button>
          <button type="button" class="lb-cat-chip-del" data-lb-del-mood="${B.escapeHtml(m)}" title="'${B.escapeHtml(m)}' 분위기 삭제">×</button>
        </div>
      `;
    }).join('');
    html += `<button type="button" class="btn-xs ${currentMood === '전체 랜덤' ? 'btn-primary' : ''}" data-lb-mood="전체 랜덤">🎲 전체 랜덤</button>`;
    row.innerHTML = html;
  }

  function renderImgEngineUI() {
    if (!rootEl) return;
    const eng = normalizeImgEngine(rootEl.querySelector('#lbImgEngine').value);
    const isNiji = eng === 'niji';
    const isPixai = eng === 'pixai' || eng === 'pixai-nat';
    const isNai = eng === 'nai';
    const hasNeg = isNegCapableEngine(eng);

    rootEl.querySelector('#lbImgRatioWrap').classList.toggle('hidden', !isNiji);
    rootEl.querySelector('#lbImgRatioNoteWrap').classList.toggle('hidden', isNiji);
    rootEl.querySelector('#lbImgStyleGroup').classList.toggle('hidden', !(isNiji || eng === 'natural'));
    rootEl.querySelector('#lbImgSuffixGroup').classList.toggle('hidden', !isNiji);
    rootEl.querySelector('#lbImgPixaiGroup').classList.toggle('hidden', !isPixai);
    rootEl.querySelector('#lbImgNaiGroup').classList.toggle('hidden', !isNai);

    const copyOutBtn = rootEl.querySelector('#lbCopyImgOutBtn');
    const copyNegBtn = rootEl.querySelector('#lbCopyImgNegBtn');
    const negGroup = rootEl.querySelector('#lbImgNegGroup');
    const outLabel = rootEl.querySelector('#lbImgPromptOutLabel');
    const negLabel = rootEl.querySelector('#lbImgNegOutLabel');

    copyOutBtn.textContent = hasNeg ? '📋 긍정 복사' : '📋 완성본 복사';
    copyNegBtn.classList.toggle('hidden', !hasNeg);
    copyNegBtn.textContent = isNai ? '📋 UC 복사' : '📋 부정 복사';
    negGroup.classList.toggle('hidden', !hasNeg);

    if (isNai) {
      outLabel.textContent = 'NovelAI Positive Prompt (Base / 캐릭터)';
      negLabel.textContent = 'Undesired Content (장면 추가 제외 요소)';
    } else if (eng === 'pixai') {
      outLabel.textContent = 'PixAI 태그 Positive Prompt (긍정 프롬프트)';
      negLabel.textContent = 'PixAI 태그 Negative Prompt (장면 추가 제외 요소)';
    } else if (eng === 'pixai-nat') {
      outLabel.textContent = 'PixAI 자연어 Positive Prompt (긍정 프롬프트)';
      negLabel.textContent = 'PixAI 자연어 Negative Prompt (장면 추가 제외 요소)';
    } else if (isNiji) {
      outLabel.textContent = 'Niji / MJ Scene Prompt (순수 장면 묘사)';
    } else {
      outLabel.textContent = '범용 자연어 Scene Prompt (순수 장면 묘사)';
    }

    renderImgTailPreview();
    renderImgV4QuickBar();
  }

  function renderImgV4QuickBar() {
    if (!rootEl) return;
    const bar = rootEl.querySelector('#lbImgV4QuickBar');
    const txt = rootEl.querySelector('#lbImgPromptOut').value || '';
    const blocks = extractNaiV4Blocks(txt);
    if (blocks.length === 0) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = `
      <span style="font-size:12px;font-weight:700;color:var(--success);">🧩 NAI V4 칸별 원클릭 복사:</span>
      ${blocks.map((blk, idx) => `<button type="button" class="btn-xs btn-success" data-lb-v4-copy="${idx}">📋 ${B.escapeHtml(blk.label)} 복사</button>`).join('')}
    `;
  }

  function renderImgTailPreview() {
    if (!rootEl) return;
    const box = rootEl.querySelector('#lbImgTailPreview');
    const eng = normalizeImgEngine(rootEl.querySelector('#lbImgEngine').value);
    const ratio = rootEl.querySelector('#lbImgRatio').value;
    const style = rootEl.querySelector('#lbImgStyleInput').value.trim();
    const suffix = rootEl.querySelector('#lbImgSuffixInput').value.trim();
    const pixaiStyle = rootEl.querySelector('#lbPixaiStyleInput').value.trim();
    const pixaiNeg = rootEl.querySelector('#lbPixaiNegInput').value.trim();
    const naiStyle = rootEl.querySelector('#lbNaiStyleInput').value.trim();
    const naiUc = rootEl.querySelector('#lbNaiUcInput').value.trim();
    const autoTail = rootEl.querySelector('#lbImgAutoTailChk').checked;

    if (!autoTail) {
      box.innerHTML = '📎 자동 공용 결합 꺼짐 — 복사 시 아래 칸 내용만 그대로 복사됩니다.';
      return;
    }

    if (eng === 'niji') {
      const parts = [];
      if (style) parts.push(style);
      if (ratio && ratio !== 'none') parts.push(ratio);
      if (suffix) parts.push(suffix);
      box.innerHTML = parts.length === 0
        ? '📎 Niji 자동 결합할 화풍·꼬리표가 비어 있습니다. 왼쪽에서 입력해 두면 복사 시 자동 부착됩니다.'
        : `✨ [완성본 복사] 시 자동 부착 (Niji): <code>${B.escapeHtml(parts.join('  '))}</code>`;
      return;
    }

    if (eng === 'pixai' || eng === 'pixai-nat') {
      const posInfo = pixaiStyle ? `긍정 결합: <code>${B.escapeHtml(pixaiStyle)}</code>` : '긍정 공용 태그 없음';
      const negInfo = pixaiNeg ? `부정 결합: <code>${B.escapeHtml(pixaiNeg.slice(0, 48))}${pixaiNeg.length > 48 ? '…' : ''}</code>` : '공용 네거티브 없음';
      box.innerHTML = `✨ PixAI 자동 결합 — ${posInfo} · ${negInfo}`;
      return;
    }

    if (eng === 'nai') {
      const posInfo = naiStyle ? `Base 결합: <code>${B.escapeHtml(naiStyle)}</code>` : '공용 품질 태그 없음';
      const ucInfo = naiUc ? `UC 결합: <code>${B.escapeHtml(naiUc.slice(0, 44))}${naiUc.length > 44 ? '…' : ''}</code>` : '공용 UC 없음';
      box.innerHTML = `✨ NovelAI 자동 결합 — ${posInfo} · ${ucInfo}`;
      return;
    }

    box.innerHTML = style
      ? `✨ [완성본 복사] 시 자동 부착: <code>${B.escapeHtml(style)}</code>`
      : '📎 자동 결합할 공용 화풍 키워드가 비어 있습니다.';
  }

  function renderOocQuickBar() {
    if (!rootEl) return;
    const bar = rootEl.querySelector('#lbOocQuickBar');
    const txt = rootEl.querySelector('#lbGachaOutput').value || '';
    const oocs = extractOocBlocks(txt);
    if (oocs.length <= 1) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = `
      <span style="font-size:12px;font-weight:700;color:var(--success);">💬 원하는 이벤트 OOC만 골라 복사:</span>
      ${oocs.map((_, idx) => `<button type="button" class="btn-xs btn-success" data-lb-quick-ooc="${idx}">이벤트 ${idx + 1} OOC 복사</button>`).join('')}
    `;
  }

  /* --- Render Q&A Section --- */
  function renderQnaSection() {
    if (!rootEl) return;
    const gd = ensureGlobalQnaData();
    const sets = gd.rpQnaSets;
    const cats = gd.qnaCategories;
    const catSet = new Set(cats);

    rootEl.querySelector('#lbQnaUserNameInput').value = gd.qnaUserName || '';

    const catSelect = rootEl.querySelector('#lbQnaSetCatInput');
    populateSelectOptions(catSelect, cats, catSelect ? catSelect.value : '');

    const uncatCount = sets.filter((s) => !s.category || !catSet.has(s.category)).length;
    if (qnaFilterCat !== '전체' && qnaFilterCat !== '미분류' && !catSet.has(qnaFilterCat)) {
      qnaFilterCat = '전체';
    }
    if (qnaFilterCat === '미분류' && uncatCount === 0) {
      qnaFilterCat = '전체';
    }

    const catBar = rootEl.querySelector('#lbQnaCatFilterBar');
    let catHtml = `<button type="button" class="btn-xs ${qnaFilterCat === '전체' ? 'btn-primary' : ''}" data-lb-qna-cat="전체">전체 (${sets.length})</button>`;
    catHtml += cats.map((cat) => {
      const count = sets.filter((s) => s.category === cat).length;
      const active = qnaFilterCat === cat;
      return `
        <div class="lb-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="lb-cat-chip-btn" data-lb-qna-cat="${B.escapeHtml(cat)}">${B.escapeHtml(cat)} (${count})</button>
          <button type="button" class="lb-cat-chip-del" data-lb-qna-del-cat="${B.escapeHtml(cat)}" title="'${B.escapeHtml(cat)}' 카테고리 삭제">×</button>
        </div>
      `;
    }).join('');
    if (uncatCount > 0) {
      catHtml += `<button type="button" class="btn-xs ${qnaFilterCat === '미분류' ? 'btn-primary' : ''}" data-lb-qna-cat="미분류">미분류 (${uncatCount})</button>`;
    }
    catBar.innerHTML = catHtml;

    const visibleSets = sets.filter((s) => {
      if (qnaFilterCat === '전체') return true;
      if (qnaFilterCat === '미분류') return !s.category || !catSet.has(s.category);
      return s.category === qnaFilterCat;
    });

    const tabsEl = rootEl.querySelector('#lbQnaSetTabs');
    const areaEl = rootEl.querySelector('#lbQnaActiveArea');

    if (visibleSets.length === 0) {
      activeQnaSetId = null;
      tabsEl.innerHTML = '';
      areaEl.innerHTML = sets.length === 0
        ? '<div class="lb-empty">등록된 롤플레잉 질답 세트가 없습니다.<br>[+ 새 질답 세트 추가] 버튼으로 직접 만들어 보세요.</div>'
        : '<div class="lb-empty">선택한 카테고리에 등록된 질답 세트가 없습니다. [+ 새 질답 세트 추가]로 만들어 보세요.</div>';
      return;
    }

    if (!activeQnaSetId || !visibleSets.some((s) => s.id === activeQnaSetId)) {
      activeQnaSetId = visibleSets[0].id;
    }

    tabsEl.innerHTML = visibleSets.map((s) => `
      <button type="button" class="btn-xs ${s.id === activeQnaSetId ? 'btn-primary' : ''}" data-lb-qna-select="${s.id}">
        ${B.escapeHtml(s.title)} (${(s.steps || []).length})
      </button>
    `).join('');

    const cur = visibleSets.find((s) => s.id === activeQnaSetId) || visibleSets[0];
    const steps = Array.isArray(cur.steps) ? cur.steps : [];

    const prepHtml = cur.prepNote && cur.prepNote.trim()
      ? `
        <div class="lb-item-card" style="margin-bottom:12px;border-color:var(--primary-border);">
          <div class="lb-item-head">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="badge ok">사전 유저노트 설정</span>
              <span class="badge">${cur.prepNote.length.toLocaleString()}자</span>
            </div>
            <button type="button" class="btn-xs btn-soft" data-lb-qna-act="copy-prep">📋 사전 설정 복사</button>
          </div>
          <div class="lb-item-body">${B.escapeHtml(cur.prepNote)}</div>
        </div>
      `
      : '';

    const stepsHtml = steps.length === 0
      ? '<div class="lb-empty">이 세트에 아직 질답 단계가 없습니다. [+ 이 세트에 단계 추가]를 눌러 질문을 추가해 보세요.</div>'
      : steps.map((st, idx) => `
          <div class="lb-qna-step">
            <div class="lb-item-head">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong style="font-size:13.5px;">${B.escapeHtml(st.title)}</strong>
                <span class="badge">${st.text.length.toLocaleString()}자</span>
              </div>
              <div style="display:flex;gap:4px;flex-wrap:wrap;">
                <button type="button" class="btn-xs btn-success" data-lb-qna-step-act="copy" data-step-id="${st.id}">📋 복사</button>
                <button type="button" class="icon-btn" data-lb-qna-step-act="up" data-step-id="${st.id}" title="위로" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-lb-qna-step-act="down" data-step-id="${st.id}" title="아래로" ${idx === steps.length - 1 ? 'disabled' : ''}>▼</button>
                <button type="button" class="icon-btn" data-lb-qna-step-act="edit" data-step-id="${st.id}" title="수정">✏️</button>
                <button type="button" class="icon-btn danger" data-lb-qna-step-act="delete" data-step-id="${st.id}" title="삭제">🗑️</button>
              </div>
            </div>
            <div class="lb-item-body">${B.escapeHtml(st.text)}</div>
          </div>
        `).join('');

    areaEl.innerHTML = `
      <div class="lb-qna-set-box">
        <div class="step-head" style="margin-bottom:10px;">
          <div>
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <span class="badge">${B.escapeHtml(cur.category || '미분류')}</span>
              <h3 style="margin:0;font-size:15px;font-weight:800;">${B.escapeHtml(cur.title)}</h3>
            </div>
            ${cur.desc ? `<p class="step-desc">${B.escapeHtml(cur.desc)}</p>` : ''}
          </div>
          <div class="lb-chip-row">
            <button type="button" class="icon-btn" data-lb-qna-act="move-set-left" title="세트 탭 왼쪽으로" ${visibleSets.findIndex((s) => s.id === cur.id) <= 0 ? 'disabled' : ''}>◀</button>
            <button type="button" class="icon-btn" data-lb-qna-act="move-set-right" title="세트 탭 오른쪽으로" ${visibleSets.findIndex((s) => s.id === cur.id) >= visibleSets.length - 1 ? 'disabled' : ''}>▶</button>
            <button type="button" class="btn-xs btn-primary" data-lb-qna-act="add-step">+ 이 세트에 단계 추가</button>
            <button type="button" class="btn-xs" data-lb-qna-act="edit-set">✏️ 세트 수정</button>
            <button type="button" class="btn-xs btn-danger-soft" data-lb-qna-act="delete-set">🗑️ 세트 삭제</button>
          </div>
        </div>

        <!-- Inline Add/Edit Step Form -->
        <div id="lbQnaStepFormBox" class="hidden" style="padding:12px;margin-bottom:12px;border:1px solid var(--primary-border);border-radius:10px;background:var(--surface-sub);">
          <div class="field-header" style="margin-bottom:8px;">
            <span id="lbQnaStepFormTitle" class="field-label">➕ 새 질답 단계 추가</span>
            <button type="button" class="btn-xs" data-lb-qna-act="cancel-step">닫기</button>
          </div>
          <input id="lbQnaStepTitleInput" type="text" placeholder="단계 제목 (예: 1단계 · 친밀도 초반 / 기본 인식)" style="margin-bottom:8px;" />
          <textarea id="lbQnaStepTextInput" rows="7" placeholder="OOC 질답 프롬프트 본문을 입력하세요. ({유저}를 넣어두면 복사 시 자동 치환됩니다)"></textarea>
          <div class="action-row" style="margin-top:8px;">
            <div style="flex:1;"></div>
            <button type="button" class="btn-primary btn-sm" data-lb-qna-act="save-step">💾 단계 저장</button>
          </div>
        </div>

        ${prepHtml}
        <div class="lb-list">${stepsHtml}</div>
      </div>
    `;
  }

  /* --- Render Mini Lorebook Section --- */
  function renderLoreSection() {
    if (!rootEl) return;
    const cards = ensureWorkLorebook();
    const cats = ensureGlobalLoreCategories();
    const catSet = new Set(cats);

    const catSelect = rootEl.querySelector('#lbLoreCatInput');
    populateSelectOptions(catSelect, cats, catSelect ? catSelect.value : '');

    const uncatCount = cards.filter((c) => !c.category || !catSet.has(c.category)).length;
    if (loreFilterCat !== '전체' && loreFilterCat !== '미분류' && !catSet.has(loreFilterCat)) {
      loreFilterCat = '전체';
    }
    if (loreFilterCat === '미분류' && uncatCount === 0) {
      loreFilterCat = '전체';
    }

    const filterBar = rootEl.querySelector('#lbLoreFilterBar');
    let chipsHtml = `<button type="button" class="btn-xs ${loreFilterCat === '전체' ? 'btn-primary' : ''}" data-lb-lore-cat="전체">전체 (${cards.length})</button>`;
    chipsHtml += cats.map((cat) => {
      const count = cards.filter((c) => c.category === cat).length;
      const active = loreFilterCat === cat;
      return `
        <div class="lb-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="lb-cat-chip-btn" data-lb-lore-cat="${B.escapeHtml(cat)}">${B.escapeHtml(cat)} (${count})</button>
          <button type="button" class="lb-cat-chip-del" data-lb-lore-del-cat="${B.escapeHtml(cat)}" title="'${B.escapeHtml(cat)}' 카테고리 삭제">×</button>
        </div>
      `;
    }).join('');
    if (uncatCount > 0) {
      chipsHtml += `<button type="button" class="btn-xs ${loreFilterCat === '미분류' ? 'btn-primary' : ''}" data-lb-lore-cat="미분류">미분류 (${uncatCount})</button>`;
    }
    filterBar.innerHTML = chipsHtml;

    const q = loreSearchQuery.trim().toLowerCase();
    const filtered = cards
      .filter((c) => {
        if (loreFilterCat === '전체') return true;
        if (loreFilterCat === '미분류') return !c.category || !catSet.has(c.category);
        return c.category === loreFilterCat;
      })
      .filter((c) => !q || `${c.title} ${c.keywords} ${c.content}`.toLowerCase().includes(q))
      .sort((a, b) => Number(Boolean(b.starred)) - Number(Boolean(a.starred)));

    const existingLoreIds = new Set(cards.map((c) => c.id));
    [...selectedLoreIds].forEach((id) => { if (!existingLoreIds.has(id)) selectedLoreIds.delete(id); });

    const toggleLoreSortBtn = rootEl.querySelector('#lbToggleLoreSortBtn');
    if (toggleLoreSortBtn) {
      toggleLoreSortBtn.classList.toggle('btn-soft', loreSortMode);
      toggleLoreSortBtn.textContent = loreSortMode ? '✓ 완료' : '↕️ 순서';
    }
    const loreSortBanner = rootEl.querySelector('#lbLoreSortBanner');
    if (loreSortBanner) loreSortBanner.classList.toggle('hidden', !loreSortMode);

    const toggleLoreSelBtn = rootEl.querySelector('#lbToggleLoreSelectBtn');
    if (toggleLoreSelBtn) {
      toggleLoreSelBtn.classList.toggle('btn-soft', loreSelectMode);
      toggleLoreSelBtn.textContent = loreSelectMode ? '✓ 선택 완료' : '☑️ 일괄 선택';
    }
    const loreBulkBar = rootEl.querySelector('#lbLoreBulkBar');
    if (loreBulkBar) {
      loreBulkBar.classList.toggle('hidden', !loreSelectMode);
      if (loreSelectMode) {
        const bulkCatSel = rootEl.querySelector('#lbLoreBulkCatSelect');
        populateSelectOptions(bulkCatSel, cats, bulkCatSel ? bulkCatSel.value : '');
        const selInFiltered = filtered.filter((c) => selectedLoreIds.has(c.id)).length;
        const allChk = rootEl.querySelector('#lbLoreSelectAllChk');
        if (allChk) {
          allChk.checked = filtered.length > 0 && selInFiltered === filtered.length;
          allChk.indeterminate = selInFiltered > 0 && selInFiltered < filtered.length;
        }
        const badge = rootEl.querySelector('#lbLoreSelectedBadge');
        if (badge) badge.textContent = `${selectedLoreIds.size}개 선택`;
      }
    }

    const grid = rootEl.querySelector('#lbLoreGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="lb-empty" style="grid-column:1/-1;">등록된 로어북 카드가 없습니다. [+ 새 카드 추가] 버튼으로 조연이나 떡밥을 기록해 보세요.</div>';
      return;
    }

    grid.innerHTML = filtered.map((card) => {
      const isChecked = loreSelectMode && selectedLoreIds.has(card.id);
      const sameTier = filtered.filter((c) => Boolean(c.starred) === Boolean(card.starred));
      const tierIdx = sameTier.findIndex((c) => c.id === card.id);
      return `
        <div class="lb-lore-card ${card.starred ? 'starred' : ''} ${loreSelectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}" data-lb-lore-card-id="${card.id}">
          <div class="lb-lore-head">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${loreSortMode ? `<span class="drag-handle" title="드래그해서 순서 이동">⋮⋮</span>` : ''}
              ${loreSelectMode ? `<input type="checkbox" class="lb-card-chk" ${isChecked ? 'checked' : ''} />` : ''}
              <span class="badge">${B.escapeHtml(card.category || '미분류')}</span>
              <strong style="font-size:13.5px;">${B.escapeHtml(card.title)}</strong>
            </div>
            ${loreSortMode ? `
              <div style="display:flex;gap:2px;">
                <button type="button" class="icon-btn" data-lb-lore-action="move-up" data-lore-id="${card.id}" title="앞으로 이동" ${tierIdx <= 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-lb-lore-action="move-down" data-lore-id="${card.id}" title="뒤로 이동" ${tierIdx >= sameTier.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            ` : (loreSelectMode ? '' : `
              <div style="display:flex;gap:3px;">
                <button type="button" class="icon-btn ${card.starred ? 'pin-active' : ''}" data-lb-lore-action="star" data-lore-id="${card.id}" title="중요 표시">⭐</button>
                <button type="button" class="icon-btn" data-lb-lore-action="edit" data-lore-id="${card.id}" title="수정">✏️</button>
                <button type="button" class="icon-btn danger" data-lb-lore-action="delete" data-lore-id="${card.id}" title="삭제">🗑️</button>
              </div>
            `)}
          </div>
          ${card.keywords ? `<div class="lb-keywords"># ${B.escapeHtml(card.keywords)}</div>` : ''}
          <div class="lb-lore-body">${B.escapeHtml(card.content)}</div>
          ${(loreSelectMode || loreSortMode) ? '' : `
            <div class="action-row" style="margin-top:8px;">
              <button type="button" class="btn-xs btn-soft" data-lb-lore-action="copy" data-lore-id="${card.id}">📋 설정 복사</button>
              <button type="button" class="btn-xs btn-success" data-lb-lore-action="copy-ooc" data-lore-id="${card.id}">💬 OOC 투입 복사</button>
            </div>
          `}
        </div>
      `;
    }).join('');
  }

  function renderTimelineSourcesUI(work = B.getActiveWork(), lab = ensureWorkLabData(work)) {
    if (!rootEl) return;
    const src = gatherArchiveSources(work, lab);
    const { episodes, noteLen, pastHistory } = src.counts;

    const epChk = rootEl.querySelector('#lbTlUseEpChk');
    const noteChk = rootEl.querySelector('#lbTlUseNoteChk');
    const histChk = rootEl.querySelector('#lbTlUseHistChk');
    const appChk = rootEl.querySelector('#lbTlAppendChk');

    epChk.checked = lab.tlUseEpisodes;
    noteChk.checked = lab.tlUseNote;
    histChk.checked = lab.tlUseHistory;
    appChk.checked = lab.tlAppendMode;

    rootEl.querySelector('#lbTlUseEpLabel').classList.toggle('checked', lab.tlUseEpisodes);
    rootEl.querySelector('#lbTlUseNoteLabel').classList.toggle('checked', lab.tlUseNote);
    rootEl.querySelector('#lbTlUseHistLabel').classList.toggle('checked', lab.tlUseHistory);
    rootEl.querySelector('#lbTlAppendLabel').classList.toggle('append-on', lab.tlAppendMode);

    rootEl.querySelector('#lbTlUseEpText').textContent = `🎞️ 에피소드 보관함 (${episodes}건)`;
    rootEl.querySelector('#lbTlUseNoteText').textContent = `📝 STEP 2 유저노트 (${noteLen.toLocaleString()}자)`;
    rootEl.querySelector('#lbTlUseHistText').textContent = `🕒 히스토리 비교 (${pastHistory}건)`;

    const pill = rootEl.querySelector('#lbTlStatusPill');
    const banner = rootEl.querySelector('#lbTlSourceBanner');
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

  function renderAll() {
    if (!rootEl) return;
    const work = B.getActiveWork();
    const lab = ensureWorkLabData(work);
    const prefs = ensureGlobalImgPrefs();
    const noteLen = (work.currentNote || '').trim().length;

    // Gacha
    const gGenres = ensureGlobalGachaCats().gachaGenres;
    if (!gGenres.includes(lab.genre)) lab.genre = gGenres[0] || '로맨스';
    renderGenreChips(lab.genre);
    renderMoodChips(lab.mood);
    rootEl.querySelector('#lbGachaOutput').value = lab.gachaOutput || '';
    rootEl.querySelector('#lbNoteStatusHint').textContent = noteLen > 0
      ? `✅ 현재 작품 "${work.title}"의 유저노트(${noteLen.toLocaleString()}자)가 연동 준비되었습니다.`
      : `ℹ️ 현재 작품 "${work.title}"의 STEP 2 유저노트가 비어 있습니다. (체크해도 일반 생성으로 동작)`;
    renderOocQuickBar();
    renderSavedEvents();

    // Timeline & Relation
    renderTimelineSourcesUI(work, lab);
    rootEl.querySelector('#lbTimelineOut').value = lab.timelineOut || '';
    rootEl.querySelector('#lbRelationOut').value = lab.relationOut || '';

    // Q&A
    renderQnaSection();

    // Image Prompt
    rootEl.querySelector('#lbCharAppearanceInput').value = lab.charAppearance || '';
    rootEl.querySelector('#lbSceneInput').value = lab.sceneInput || '';
    rootEl.querySelector('#lbImgEngine').value = normalizeImgEngine(lab.imgEngine);
    rootEl.querySelector('#lbImgRatio').value = lab.imgRatio || '--ar 2:3';
    rootEl.querySelector('#lbImgLighting').value = lab.imgLighting || '자동 추출';
    rootEl.querySelector('#lbImgShot').value = lab.imgShot || '자동 추출';
    rootEl.querySelector('#lbNaiV4SplitChk').checked = Boolean(lab.imgNaiV4Split);
    rootEl.querySelector('#lbImgStyleInput').value = prefs.imgStyle || '';
    rootEl.querySelector('#lbImgSuffixInput').value = prefs.imgSuffix || '';
    rootEl.querySelector('#lbPixaiStyleInput').value = prefs.pixaiStyle || '';
    rootEl.querySelector('#lbPixaiNegInput').value = prefs.pixaiNegative || '';
    rootEl.querySelector('#lbNaiStyleInput').value = prefs.naiStyle || '';
    rootEl.querySelector('#lbNaiUcInput').value = prefs.naiUc || '';
    rootEl.querySelector('#lbImgAutoTailChk').checked = prefs.imgAutoTail !== false;
    const activeImgDraft = getImgEngineDraft(lab, lab.imgEngine);
    lab.imgPromptOut = activeImgDraft.prompt;
    lab.imgNegOut = activeImgDraft.negative;
    lab.imgKoSummary = activeImgDraft.summary;
    rootEl.querySelector('#lbImgPromptOut').value = activeImgDraft.prompt;
    rootEl.querySelector('#lbImgNegOut').value = activeImgDraft.negative;
    rootEl.querySelector('#lbImgKoSummary').value = activeImgDraft.summary;
    renderImgEngineUI();
    renderSavedPrompts();

    // Lorebook
    rootEl.querySelector('#lbLoreAiOutput').value = lab.loreCompressed || '';
    const toggleLoreAiBtn = rootEl.querySelector('#lbToggleLoreAiBtn');
    if (toggleLoreAiBtn) {
      const hasComp = Boolean((lab.loreCompressed || '').trim());
      toggleLoreAiBtn.textContent = hasComp ? '📄 압축 결과창 ●' : '📄 압축 결과창';
    }
    renderLoreSection();
    switchSubTab(activeSubTab);
  }

  function renderSavedEvents() {
    const lab = ensureWorkLabData();
    const listEl = rootEl.querySelector('#lbSavedEventsList');
    rootEl.querySelector('#lbSavedEventsCount').textContent = `${lab.savedEvents.length}개`;
    if (lab.savedEvents.length === 0) {
      listEl.innerHTML = '<div class="lb-empty">아직 찜해둔 이벤트가 없습니다. 마음에 드는 전개가 나오면 [⭐ 보관함 저장]을 눌러두세요.</div>';
      return;
    }
    listEl.innerHTML = lab.savedEvents.map((ev) => `
      <div class="lb-item-card">
        <div class="lb-item-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge">${B.escapeHtml(ev.tag || '이벤트')}</span>
            <strong style="font-size:13px;">${B.escapeHtml(ev.title)}</strong>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button type="button" class="btn-xs btn-success" data-lb-ev-act="copy-ooc" data-ev-id="${ev.id}">📋 OOC 복사</button>
            <button type="button" class="btn-xs" data-lb-ev-act="copy" data-ev-id="${ev.id}">📋 전체 복사</button>
            <button type="button" class="btn-xs" data-lb-ev-act="load" data-ev-id="${ev.id}">불러오기</button>
            <button type="button" class="btn-xs btn-danger-soft" data-lb-ev-act="delete" data-ev-id="${ev.id}">삭제</button>
          </div>
        </div>
        <div class="lb-item-body">${B.escapeHtml(ev.text)}</div>
      </div>
    `).join('');
  }

  function renderSavedPrompts() {
    const lab = ensureWorkLabData();
    const listEl = rootEl.querySelector('#lbSavedPromptsList');
    rootEl.querySelector('#lbSavedPromptsCount').textContent = `${lab.savedPrompts.length}개`;
    if (lab.savedPrompts.length === 0) {
      listEl.innerHTML = '<div class="lb-empty">저장된 이미지 프롬프트가 없습니다. 추출 결과를 [💾 보관함 저장]으로 모아두세요.</div>';
      return;
    }
    listEl.innerHTML = lab.savedPrompts.map((p) => {
      const eng = normalizeImgEngine(p.engine || 'niji');
      const hasNeg = isNegCapableEngine(eng);
      return `
      <div class="lb-item-card">
        <div class="lb-item-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge">${B.escapeHtml(getImgEngineLabel(eng))}</span>
            <strong style="font-size:13px;">${B.escapeHtml(p.title)}</strong>
          </div>
          <div style="display:flex;gap:4px;flex-wrap:wrap;">
            <button type="button" class="btn-xs btn-success" data-lb-pr-act="copy" data-pr-id="${p.id}">${hasNeg ? '📋 긍정 복사' : '📋 완성본 복사'}</button>
            ${hasNeg ? `<button type="button" class="btn-xs btn-soft" data-lb-pr-act="copy-neg" data-pr-id="${p.id}">${eng === 'nai' ? '📋 UC 복사' : '📋 부정 복사'}</button>` : ''}
            <button type="button" class="btn-xs" data-lb-pr-act="load" data-pr-id="${p.id}">불러오기</button>
            <button type="button" class="btn-xs btn-danger-soft" data-lb-pr-act="delete" data-pr-id="${p.id}">삭제</button>
          </div>
        </div>
        <div class="lb-item-body">${B.escapeHtml(p.prompt)}</div>
      </div>
    `;
    }).join('');
  }

  function switchSubTab(subId) {
    activeSubTab = subId;
    rootEl.querySelectorAll('[data-lb-subtab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lbSubtab === subId);
    });
    rootEl.querySelectorAll('.lb-subpanel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `lbPanel-${subId}`);
    });
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    rootEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lb-subtab]');
      if (btn) switchSubTab(btn.dataset.lbSubtab);
    });

    window.addEventListener('studio-archive-updated', () => {
      if (rootEl) renderAll();
    });

    /* --- 1. Gacha Events --- */
    const addGachaGenre = () => {
      const inp = rootEl.querySelector('#lbNewGenreInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 장르 이름을 입력해 주세요.', 'error');
      const genres = ensureGlobalGachaCats().gachaGenres;
      if (genres.includes(val)) return B.showToast(`"${val}" 장르가 이미 있습니다.`, 'error');
      genres.push(val);
      ensureWorkLabData().genre = val;
      inp.value = '';
      B.saveState(false, 'immediate');
      renderGenreChips(val);
      B.showToast(`"${val}" 장르를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#lbAddGenreBtn').addEventListener('click', addGachaGenre);
    rootEl.querySelector('#lbNewGenreInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addGachaGenre();
    });

    rootEl.querySelector('#lbGenreChipRow').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-lb-del-genre]');
      if (delBtn) {
        e.stopPropagation();
        const g = delBtn.dataset.lbDelGenre;
        const genres = ensureGlobalGachaCats().gachaGenres;
        if (genres.length <= 1) return B.showToast('최소 1개 이상의 장르가 필요합니다.', 'error');
        ensureGlobalGachaCats().gachaGenres = genres.filter((x) => x !== g);
        const lab = ensureWorkLabData();
        if (lab.genre === g) lab.genre = ensureGlobalGachaCats().gachaGenres[0];
        B.saveState(false, 'immediate');
        renderGenreChips(lab.genre);
        B.showToast(`"${g}" 장르를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-lb-genre]');
      if (!btn) return;
      const g = btn.dataset.lbGenre;
      ensureWorkLabData().genre = g;
      renderGenreChips(g);
      B.saveState(false, 'immediate');
    });

    const addGachaMood = () => {
      const inp = rootEl.querySelector('#lbNewMoodInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 분위기 이름을 입력해 주세요.', 'error');
      if (val === '전체 랜덤') return B.showToast('"전체 랜덤"은 기본 고정 항목입니다.', 'error');
      const moods = ensureGlobalGachaCats().gachaMoods;
      if (moods.includes(val)) return B.showToast(`"${val}" 분위기가 이미 있습니다.`, 'error');
      moods.push(val);
      ensureWorkLabData().mood = val;
      inp.value = '';
      B.saveState(false, 'immediate');
      renderMoodChips(val);
      B.showToast(`"${val}" 분위기를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#lbAddMoodBtn').addEventListener('click', addGachaMood);
    rootEl.querySelector('#lbNewMoodInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addGachaMood();
    });

    rootEl.querySelector('#lbMoodChipRow').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-lb-del-mood]');
      if (delBtn) {
        e.stopPropagation();
        const m = delBtn.dataset.lbDelMood;
        ensureGlobalGachaCats().gachaMoods = ensureGlobalGachaCats().gachaMoods.filter((x) => x !== m);
        const lab = ensureWorkLabData();
        if (lab.mood === m) lab.mood = ensureGlobalGachaCats().gachaMoods[0] || '전체 랜덤';
        B.saveState(false, 'immediate');
        renderMoodChips(lab.mood);
        B.showToast(`"${m}" 분위기를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-lb-mood]');
      if (!btn) return;
      const mood = btn.dataset.lbMood;
      ensureWorkLabData().mood = mood;
      renderMoodChips(mood);
      B.saveState(false, 'immediate');
    });

    rootEl.querySelector('#lbGachaOutput').addEventListener('input', (e) => {
      ensureWorkLabData().gachaOutput = e.target.value;
      renderOocQuickBar();
      B.saveState(false, 'debounce');
    });

    rootEl.querySelector('#lbOocQuickBar').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-lb-quick-ooc]');
      if (!btn) return;
      const idx = parseInt(btn.dataset.lbQuickOoc, 10);
      const oocs = extractOocBlocks(rootEl.querySelector('#lbGachaOutput').value);
      if (!oocs[idx]) return;
      const ok = await B.copyToClipboard(oocs[idx]);
      B.showToast(ok ? `이벤트 ${idx + 1} OOC 지시문을 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbOfflineRollBtn').addEventListener('click', () => {
      const lab = ensureWorkLabData();
      const genre = lab.genre || ensureGlobalGachaCats().gachaGenres[0] || '로맨스';
      const mood = lab.mood || '전체 랜덤';
      const allItems = Object.values(OFFLINE_EVENTS).flat();
      const genrePool = OFFLINE_EVENTS[genre] || allItems;

      let pool = mood === '전체 랜덤'
        ? genrePool
        : genrePool.filter((item) => item.mood === mood);

      if (pool.length === 0) {
        pool = allItems.filter((item) => item.mood === mood);
        if (pool.length === 0) pool = genrePool;
      }

      const candidates = pool.length > 1 ? pool.filter((item) => item.text !== lastOfflineText) : pool;
      const pickedObj = candidates[Math.floor(Math.random() * candidates.length)];
      const picked = pickedObj.text;
      const toneLabel = mood === '전체 랜덤' ? pickedObj.mood : mood;
      lastOfflineText = picked;

      const formatted = `[랜덤 돌발 이벤트 · ${genre} / ${toneLabel}]\n상황: ${picked}\n\n[OOC: 다음 턴부터 ${picked}이 자연스럽게 벌어지도록 전개하며 전체 분위기는 '${toneLabel}' 톤으로 맞출 것. ${OOC_FOOTER}]`;
      rootEl.querySelector('#lbGachaOutput').value = formatted;
      lab.gachaOutput = formatted;
      renderOocQuickBar();
      B.saveState(false, 'immediate');
      B.showToast(`🎲 [${genre} · ${toneLabel}] 돌발 이벤트를 뽑았습니다! [📋 OOC만 복사]로 바로 투입해 보세요.`, 'success');
    });

    rootEl.querySelector('#lbCopyGachaPromptBtn').addEventListener('click', async () => {
      const work = B.getActiveWork();
      const lab = ensureWorkLabData(work);
      const promptText = buildGachaPrompt({
        genre: lab.genre || ensureGlobalGachaCats().gachaGenres[0] || '로맨스',
        mood: lab.mood || '전체 랜덤',
        keyword: rootEl.querySelector('#lbKeywordInput').value,
        useNote: rootEl.querySelector('#lbUseNoteChk').checked,
        currentNote: work.currentNote || ''
      });
      const ok = await B.copyToClipboard(promptText);
      B.showToast(ok ? '돌발 이벤트 생성 프롬프트를 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbAiRollBtn').addEventListener('click', async () => {
      const work = B.getActiveWork();
      const lab = ensureWorkLabData(work);
      const btn = rootEl.querySelector('#lbAiRollBtn');
      const spinner = rootEl.querySelector('#lbGachaSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const promptText = buildGachaPrompt({
          genre: lab.genre || ensureGlobalGachaCats().gachaGenres[0] || '로맨스',
          mood: lab.mood || '전체 랜덤',
          keyword: rootEl.querySelector('#lbKeywordInput').value,
          useNote: rootEl.querySelector('#lbUseNoteChk').checked,
          currentNote: work.currentNote || ''
        });
        const out = await B.callGeminiAPI(promptText, null, { rawOutput: true });
        const targetWork = B.getState().works.find((w) => w.id === work.id) || work;
        ensureWorkLabData(targetWork).gachaOutput = out.trim();
        B.saveState(false, 'immediate');
        if (B.getActiveWork().id === work.id) {
          rootEl.querySelector('#lbGachaOutput').value = out.trim();
          renderOocQuickBar();
        }
        B.showToast('✨ 맞춤 돌발 이벤트 3종 생성 완료!', 'success');
      } catch (err) {
        B.showToast(`생성 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    rootEl.querySelector('#lbCopyOocOnlyBtn').addEventListener('click', async () => {
      const txt = rootEl.querySelector('#lbGachaOutput').value.trim();
      if (!txt) return B.showToast('복사할 이벤트가 비어 있습니다.', 'error');
      const oocs = extractOocBlocks(txt);
      if (oocs.length === 0) {
        return B.showToast('[OOC: ...] 형식을 찾지 못했습니다. 전체 복사를 이용해 주세요.', 'error');
      }
      const ok = await B.copyToClipboard(oocs[0]);
      if (!ok) return B.showToast('복사에 실패했습니다.', 'error');
      if (oocs.length > 1) {
        B.showToast('이벤트 1 OOC를 복사했습니다! (2·3번은 위 초록 버튼으로 바로 복사 가능)', 'success');
      } else {
        B.showToast('채팅 투입용 [OOC: ...] 지시문만 깔끔하게 복사했습니다!', 'success');
      }
    });

    rootEl.querySelector('#lbCopyGachaOutBtn').addEventListener('click', async () => {
      const txt = rootEl.querySelector('#lbGachaOutput').value.trim();
      if (!txt) return B.showToast('복사할 이벤트가 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(txt);
      B.showToast(ok ? '이벤트 전체 내용을 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbSaveEventBtn').addEventListener('click', () => {
      const txt = rootEl.querySelector('#lbGachaOutput').value.trim();
      if (!txt) return B.showToast('저장할 이벤트 내용이 비어 있습니다.', 'error');
      const lab = ensureWorkLabData();
      const tag = `${lab.genre || '로맨스'} · ${lab.mood}`;
      const lines = txt.split('\n').map((l) => l.trim()).filter(Boolean);
      const summaryLine = lines.find((l) => l.startsWith('상황:')) || lines[0] || '저장된 이벤트';
      const title = summaryLine.replace(/^(상황:\s*|\[.*?\]\s*)/, '').slice(0, 28) || '저장된 이벤트';
      lab.savedEvents.unshift({ id: B.uid('ev'), tag, title, text: txt });
      B.saveState(false, 'immediate');
      renderSavedEvents();
      B.showToast('전개 보관함에 저장했습니다!', 'success');
    });

    rootEl.querySelector('#lbSavedEventsList').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-lb-ev-act]');
      if (!btn) return;
      const lab = ensureWorkLabData();
      const item = lab.savedEvents.find((x) => x.id === btn.dataset.evId);
      if (!item) return;
      const act = btn.dataset.lbEvAct;
      if (act === 'copy-ooc') {
        const oocs = extractOocBlocks(item.text);
        const targetText = oocs.length > 0 ? oocs.join('\n\n') : item.text;
        const ok = await B.copyToClipboard(targetText);
        B.showToast(ok ? (oocs.length > 0 ? 'OOC 지시문만 복사 완료!' : '전체 내용 복사 완료!') : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'copy') {
        const ok = await B.copyToClipboard(item.text);
        B.showToast(ok ? '이벤트 전체 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'load') {
        rootEl.querySelector('#lbGachaOutput').value = item.text;
        lab.gachaOutput = item.text;
        renderOocQuickBar();
        B.saveState(false, 'immediate');
      } else if (act === 'delete') {
        lab.savedEvents = lab.savedEvents.filter((x) => x.id !== item.id);
        B.saveState(false, 'immediate');
        renderSavedEvents();
      }
    });

    /* --- 2. Timeline & Relation Events (Multi-source + Append Mode + Undo) --- */
    const bindTlOption = (id, key) => {
      rootEl.querySelector(id).addEventListener('change', (e) => {
        const work = B.getActiveWork();
        const lab = ensureWorkLabData(work);
        lab[key] = e.target.checked;
        B.saveState(false, 'immediate');
        renderTimelineSourcesUI(work, lab);
      });
    };
    bindTlOption('#lbTlUseEpChk', 'tlUseEpisodes');
    bindTlOption('#lbTlUseNoteChk', 'tlUseNote');
    bindTlOption('#lbTlUseHistChk', 'tlUseHistory');
    bindTlOption('#lbTlAppendChk', 'tlAppendMode');

    const saveArchiveUndo = (isRel, prevText) => {
      if (!prevText || !prevText.trim()) return;
      if (isRel) {
        prevRelationText = prevText;
        rootEl.querySelector('#lbUndoRelBtn')?.classList.remove('hidden');
      } else {
        prevTimelineText = prevText;
        rootEl.querySelector('#lbUndoTlBtn')?.classList.remove('hidden');
      }
    };

    const runArchiveAnalysis = async (mode) => {
      const work = B.getActiveWork();
      const lab = ensureWorkLabData(work);
      const src = gatherArchiveSources(work, lab);
      if (!src.hasAnySource) {
        return B.showToast('선택된 분석 재료가 비어 있습니다. 에피소드 보관함이나 STEP 2 유저노트를 채워 주세요.', 'error');
      }

      const isRel = mode === 'relation';
      const outEl = rootEl.querySelector(isRel ? '#lbRelationOut' : '#lbTimelineOut');
      const existingText = outEl.value;
      const btn = rootEl.querySelector(isRel ? '#lbGenRelationBtn' : '#lbGenTimelineBtn');
      const spinner = rootEl.querySelector(isRel ? '#lbRelSpinner' : '#lbTlSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const promptText = buildTimelinePrompt(work, lab, mode, existingText);
        const raw = await B.callGeminiAPI(promptText, null, { rawOutput: true });
        const cleaned = cleanMarkdownNoiseOnly(raw);
        const targetWork = B.getState().works.find((w) => w.id === work.id) || work;
        const tLab = ensureWorkLabData(targetWork);
        if (B.getActiveWork().id === work.id && existingText.trim()) {
          saveArchiveUndo(isRel, existingText);
        }
        if (isRel) tLab.relationOut = cleaned;
        else tLab.timelineOut = cleaned;
        B.saveState(false, 'immediate');
        if (B.getActiveWork().id === work.id) {
          outEl.value = cleaned;
        }
        const tag = lab.tlAppendMode && existingText.trim() ? ' (이어쓰기 갱신)' : '';
        B.showToast(
          isRel ? `💞 관계·감정선 분석 완료!${tag} [${src.usedLabels.join('·')}]` : `📅 사건 연표 정리 완료!${tag} [${src.usedLabels.join('·')}]`,
          'success'
        );
      } catch (err) {
        B.showToast(`분석 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    };

    rootEl.querySelector('#lbGenTimelineBtn').addEventListener('click', () => runArchiveAnalysis('timeline'));
    rootEl.querySelector('#lbGenRelationBtn').addEventListener('click', () => runArchiveAnalysis('relation'));

    rootEl.querySelector('#lbCopyTlManualBtn').addEventListener('click', async () => {
      const work = B.getActiveWork();
      const lab = ensureWorkLabData(work);
      const src = gatherArchiveSources(work, lab);
      if (!src.hasAnySource) {
        return B.showToast('선택된 분석 재료가 비어 있습니다. 에피소드 보관함이나 STEP 2 유저노트를 채워 주세요.', 'error');
      }
      const existing = rootEl.querySelector('#lbTimelineOut').value;
      const ok = await B.copyToClipboard(buildTimelinePrompt(work, lab, 'timeline', existing));
      B.showToast(ok ? `📅 연표 수동 프롬프트 복사 완료! (${src.usedLabels.join(' · ')})` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbCopyRelManualBtn').addEventListener('click', async () => {
      const work = B.getActiveWork();
      const lab = ensureWorkLabData(work);
      const src = gatherArchiveSources(work, lab);
      if (!src.hasAnySource) {
        return B.showToast('선택된 분석 재료가 비어 있습니다. 에피소드 보관함이나 STEP 2 유저노트를 채워 주세요.', 'error');
      }
      const existing = rootEl.querySelector('#lbRelationOut').value;
      const ok = await B.copyToClipboard(buildTimelinePrompt(work, lab, 'relation', existing));
      B.showToast(ok ? `💞 감정선 수동 프롬프트 복사 완료! (${src.usedLabels.join(' · ')})` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbUndoTlBtn').addEventListener('click', () => {
      if (!prevTimelineText) return;
      const box = rootEl.querySelector('#lbTimelineOut');
      const curr = box.value;
      box.value = prevTimelineText;
      prevTimelineText = curr;
      ensureWorkLabData().timelineOut = box.value;
      B.saveState(false, 'immediate');
      B.showToast('직전 사건 타임라인으로 되돌렸습니다.');
    });

    rootEl.querySelector('#lbUndoRelBtn').addEventListener('click', () => {
      if (!prevRelationText) return;
      const box = rootEl.querySelector('#lbRelationOut');
      const curr = box.value;
      box.value = prevRelationText;
      prevRelationText = curr;
      ensureWorkLabData().relationOut = box.value;
      B.saveState(false, 'immediate');
      B.showToast('직전 관계·감정선 분석으로 되돌렸습니다.');
    });

    rootEl.querySelector('#lbClearTimelineBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbTimelineOut');
      if (!box.value.trim()) return;
      saveArchiveUndo(false, box.value);
      box.value = '';
      ensureWorkLabData().timelineOut = '';
      B.saveState(false, 'immediate');
      B.showToast('사건 타임라인을 비웠습니다. (직전 복구 가능)');
    });

    rootEl.querySelector('#lbClearRelationBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbRelationOut');
      if (!box.value.trim()) return;
      saveArchiveUndo(true, box.value);
      box.value = '';
      ensureWorkLabData().relationOut = '';
      B.saveState(false, 'immediate');
      B.showToast('관계·감정선 분석을 비웠습니다. (직전 복구 가능)');
    });

    rootEl.querySelector('#lbTimelineOut').addEventListener('input', (e) => {
      ensureWorkLabData().timelineOut = e.target.value;
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbRelationOut').addEventListener('input', (e) => {
      ensureWorkLabData().relationOut = e.target.value;
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbCopyTimelineBtn').addEventListener('click', async () => {
      const txt = rootEl.querySelector('#lbTimelineOut').value.trim();
      if (!txt) return B.showToast('복사할 연표가 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(txt);
      B.showToast(ok ? '사건 타임라인 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });
    rootEl.querySelector('#lbCopyRelationBtn').addEventListener('click', async () => {
      const txt = rootEl.querySelector('#lbRelationOut').value.trim();
      if (!txt) return B.showToast('복사할 관계·감정선 분석이 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(txt);
      B.showToast(ok ? '관계·감정선 분석 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    /* --- 3. Roleplay Q&A Events --- */
    rootEl.querySelector('#lbQnaUserNameInput').addEventListener('input', (e) => {
      ensureGlobalQnaData().qnaUserName = e.target.value;
      B.saveState(false, 'debounce');
    });

    rootEl.querySelector('#lbQnaExportBtn').addEventListener('click', () => {
      if (window.StudioArchiveIO) window.StudioArchiveIO.exportArchiveJson();
    });
    rootEl.querySelector('#lbQnaImportBtn').addEventListener('click', () => {
      if (window.StudioArchiveIO) window.StudioArchiveIO.promptImportArchiveJson();
    });

    const openQnaSetForm = (setObj = null) => {
      const box = rootEl.querySelector('#lbQnaSetFormBox');
      const cats = ensureGlobalQnaData().qnaCategories;
      editingQnaSetId = setObj ? setObj.id : null;
      rootEl.querySelector('#lbQnaSetFormTitle').textContent = setObj ? '✏️ 질답 세트 수정' : '➕ 새 질답 세트 만들기';
      const defaultCat = setObj
        ? (setObj.category || '미분류')
        : (qnaFilterCat !== '전체' && qnaFilterCat !== '미분류' && cats.includes(qnaFilterCat) ? qnaFilterCat : (cats[0] || '미분류'));
      populateSelectOptions(rootEl.querySelector('#lbQnaSetCatInput'), cats, defaultCat);
      rootEl.querySelector('#lbQnaSetTitleInput').value = setObj ? setObj.title : '';
      rootEl.querySelector('#lbQnaSetDescInput').value = setObj ? (setObj.desc || '') : '';
      rootEl.querySelector('#lbQnaSetPrepInput').value = setObj ? (setObj.prepNote || '') : '';
      box.classList.remove('hidden');
      rootEl.querySelector('#lbQnaSetTitleInput').focus();
    };

    rootEl.querySelector('#lbNewQnaSetBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbQnaSetFormBox');
      if (!box.classList.contains('hidden') && !editingQnaSetId) {
        box.classList.add('hidden');
      } else {
        openQnaSetForm(null);
      }
    });

    rootEl.querySelector('#lbCancelQnaSetBtn').addEventListener('click', () => {
      editingQnaSetId = null;
      rootEl.querySelector('#lbQnaSetFormBox').classList.add('hidden');
    });

    rootEl.querySelector('#lbSaveQnaSetBtn').addEventListener('click', () => {
      const category = rootEl.querySelector('#lbQnaSetCatInput').value || '미분류';
      const title = rootEl.querySelector('#lbQnaSetTitleInput').value.trim();
      const desc = rootEl.querySelector('#lbQnaSetDescInput').value.trim();
      const prepNote = rootEl.querySelector('#lbQnaSetPrepInput').value.trim();
      if (!title) return B.showToast('질답 세트 이름을 입력해 주세요.', 'error');

      const sets = ensureGlobalQnaData().rpQnaSets;
      if (editingQnaSetId) {
        const target = sets.find((s) => s.id === editingQnaSetId);
        if (target) {
          target.category = category;
          target.title = title;
          target.desc = desc;
          target.prepNote = prepNote;
        }
        B.showToast(`"${title}" 세트를 수정했습니다.`, 'success');
      } else {
        const newSet = { id: B.uid('qset'), category, title, desc, prepNote, steps: [] };
        sets.push(newSet);
        activeQnaSetId = newSet.id;
        B.showToast(`"${title}" 질답 세트를 추가했습니다!`, 'success');
      }
      editingQnaSetId = null;
      rootEl.querySelector('#lbQnaSetFormBox').classList.add('hidden');
      B.saveState(false, 'immediate');
      renderQnaSection();
    });

    const addQnaCategory = () => {
      const inp = rootEl.querySelector('#lbQnaNewCatInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 카테고리 이름을 입력해 주세요.', 'error');
      if (val === '전체' || val === '미분류') return B.showToast(`"${val}"은 예약된 이름입니다.`, 'error');
      const cats = ensureGlobalQnaData().qnaCategories;
      if (cats.includes(val)) return B.showToast(`"${val}" 카테고리가 이미 있습니다.`, 'error');
      cats.push(val);
      inp.value = '';
      B.saveState(false, 'immediate');
      renderQnaSection();
      B.showToast(`"${val}" 카테고리를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#lbQnaAddCatBtn').addEventListener('click', addQnaCategory);
    rootEl.querySelector('#lbQnaNewCatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addQnaCategory();
    });

    rootEl.querySelector('#lbQnaCatFilterBar').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-lb-qna-del-cat]');
      if (delBtn) {
        e.stopPropagation();
        const cat = delBtn.dataset.lbQnaDelCat;
        const gd = ensureGlobalQnaData();
        const usedCount = gd.rpQnaSets.filter((s) => s.category === cat).length;
        if (usedCount > 0) {
          const ok = await B.showConfirm(
            `"${cat}" 카테고리를 삭제할까요?\n(이 카테고리에 들어있던 질답 세트 ${usedCount}개는 지워지지 않고 '미분류'로 이동됩니다.)`,
            { title: '카테고리 삭제', okText: '삭제', danger: true }
          );
          if (!ok) return;
          gd.rpQnaSets.forEach((s) => { if (s.category === cat) s.category = '미분류'; });
        }
        gd.qnaCategories = gd.qnaCategories.filter((c) => c !== cat);
        if (qnaFilterCat === cat) qnaFilterCat = '전체';
        B.saveState(false, 'immediate');
        renderQnaSection();
        B.showToast(`"${cat}" 카테고리를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-lb-qna-cat]');
      if (!btn) return;
      qnaFilterCat = btn.dataset.lbQnaCat;
      editingQnaStepId = null;
      renderQnaSection();
    });

    rootEl.querySelector('#lbQnaSetTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-lb-qna-select]');
      if (!btn) return;
      activeQnaSetId = btn.dataset.lbQnaSelect;
      editingQnaStepId = null;
      renderQnaSection();
    });

    rootEl.querySelector('#lbQnaActiveArea').addEventListener('click', async (e) => {
      const sets = ensureGlobalQnaData().rpQnaSets;
      const cur = sets.find((s) => s.id === activeQnaSetId);
      if (!cur) return;

      const setActBtn = e.target.closest('[data-lb-qna-act]');
      if (setActBtn) {
        const act = setActBtn.dataset.lbQnaAct;
        if (act === 'move-set-left' || act === 'move-set-right') {
          const visibleIds = [...rootEl.querySelectorAll('#lbQnaSetTabs [data-lb-qna-select]')].map((el) => el.dataset.lbQnaSelect);
          if (B.stepArrayById(sets, cur.id, act === 'move-set-left' ? -1 : 1, visibleIds)) {
            B.saveState(false, 'immediate');
            renderQnaSection();
          }
        } else if (act === 'copy-prep') {
          const ok = await B.copyToClipboard(applyQnaUserName(cur.prepNote || ''));
          B.showToast(ok ? '사전 유저노트 설정 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
        } else if (act === 'edit-set') {
          openQnaSetForm(cur);
        } else if (act === 'delete-set') {
          const ok = await B.showConfirm(`"${cur.title}" 질답 세트와 내부 단계를 모두 삭제할까요?`, { title: '세트 삭제', okText: '삭제', danger: true });
          if (!ok) return;
          ensureGlobalQnaData().rpQnaSets = sets.filter((s) => s.id !== cur.id);
          activeQnaSetId = null;
          B.saveState(false, 'immediate');
          renderQnaSection();
          B.showToast('질답 세트를 삭제했습니다.');
        } else if (act === 'add-step') {
          editingQnaStepId = null;
          const box = rootEl.querySelector('#lbQnaStepFormBox');
          rootEl.querySelector('#lbQnaStepFormTitle').textContent = '➕ 새 질답 단계 추가';
          rootEl.querySelector('#lbQnaStepTitleInput').value = '';
          rootEl.querySelector('#lbQnaStepTextInput').value = '';
          box.classList.remove('hidden');
          rootEl.querySelector('#lbQnaStepTitleInput').focus();
        } else if (act === 'cancel-step') {
          editingQnaStepId = null;
          rootEl.querySelector('#lbQnaStepFormBox')?.classList.add('hidden');
        } else if (act === 'save-step') {
          const stTitle = rootEl.querySelector('#lbQnaStepTitleInput').value.trim();
          const stText = rootEl.querySelector('#lbQnaStepTextInput').value.trim();
          if (!stTitle || !stText) return B.showToast('단계 제목과 질답 본문을 모두 입력해 주세요.', 'error');
          if (!Array.isArray(cur.steps)) cur.steps = [];
          if (editingQnaStepId) {
            const target = cur.steps.find((x) => x.id === editingQnaStepId);
            if (target) {
              target.title = stTitle;
              target.text = stText;
            }
            B.showToast(`"${stTitle}" 단계를 수정했습니다.`, 'success');
          } else {
            cur.steps.push({ id: B.uid('qstep'), title: stTitle, text: stText });
            B.showToast(`"${stTitle}" 단계를 추가했습니다!`, 'success');
          }
          editingQnaStepId = null;
          B.saveState(false, 'immediate');
          renderQnaSection();
        }
        return;
      }

      const stepBtn = e.target.closest('[data-lb-qna-step-act]');
      if (!stepBtn) return;
      if (!Array.isArray(cur.steps)) cur.steps = [];
      const idx = cur.steps.findIndex((x) => x.id === stepBtn.dataset.stepId);
      if (idx === -1) return;
      const step = cur.steps[idx];
      const act = stepBtn.dataset.lbQnaStepAct;

      if (act === 'copy') {
        const finalTxt = applyQnaUserName(step.text);
        const ok = await B.copyToClipboard(finalTxt);
        const nameUsed = (ensureGlobalQnaData().qnaUserName || '').trim();
        B.showToast(
          ok ? `"${step.title}" 복사 완료!${nameUsed ? ` ({유저}→${nameUsed})` : ''}` : '복사에 실패했습니다.',
          ok ? 'success' : 'error'
        );
      } else if (act === 'edit') {
        editingQnaStepId = step.id;
        const box = rootEl.querySelector('#lbQnaStepFormBox');
        rootEl.querySelector('#lbQnaStepFormTitle').textContent = '✏️ 질답 단계 수정';
        rootEl.querySelector('#lbQnaStepTitleInput').value = step.title;
        rootEl.querySelector('#lbQnaStepTextInput').value = step.text;
        box.classList.remove('hidden');
        rootEl.querySelector('#lbQnaStepTitleInput').focus();
      } else if (act === 'up' && idx > 0) {
        [cur.steps[idx - 1], cur.steps[idx]] = [cur.steps[idx], cur.steps[idx - 1]];
        B.saveState(false, 'immediate');
        renderQnaSection();
      } else if (act === 'down' && idx < cur.steps.length - 1) {
        [cur.steps[idx + 1], cur.steps[idx]] = [cur.steps[idx], cur.steps[idx + 1]];
        B.saveState(false, 'immediate');
        renderQnaSection();
      } else if (act === 'delete') {
        const ok = await B.showConfirm(`"${step.title}" 단계를 삭제할까요?`, { title: '단계 삭제', okText: '삭제', danger: true });
        if (!ok) return;
        cur.steps.splice(idx, 1);
        B.saveState(false, 'immediate');
        renderQnaSection();
        B.showToast('삭제했습니다.');
      }
    });

    /* --- 4. Image Prompt Extractor Events --- */
    rootEl.querySelector('#lbCharAppearanceInput').addEventListener('input', (e) => {
      ensureWorkLabData().charAppearance = e.target.value;
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbClearCharAppBtn').addEventListener('click', () => {
      rootEl.querySelector('#lbCharAppearanceInput').value = '';
      ensureWorkLabData().charAppearance = '';
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbSceneInput').addEventListener('input', (e) => {
      ensureWorkLabData().sceneInput = e.target.value;
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbClearSceneBtn').addEventListener('click', () => {
      rootEl.querySelector('#lbSceneInput').value = '';
      ensureWorkLabData().sceneInput = '';
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbImgEngine').addEventListener('change', (e) => {
      const lab = ensureWorkLabData();
      const nextEng = normalizeImgEngine(e.target.value);
      lab.imgEngine = nextEng;
      const draft = getImgEngineDraft(lab, nextEng);
      lab.imgPromptOut = draft.prompt;
      lab.imgNegOut = draft.negative;
      lab.imgKoSummary = draft.summary;
      rootEl.querySelector('#lbImgPromptOut').value = draft.prompt;
      rootEl.querySelector('#lbImgNegOut').value = draft.negative;
      rootEl.querySelector('#lbImgKoSummary').value = draft.summary;
      renderImgEngineUI();
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbImgRatio').addEventListener('change', (e) => {
      ensureWorkLabData().imgRatio = e.target.value;
      renderImgTailPreview();
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbImgLighting').addEventListener('change', (e) => {
      ensureWorkLabData().imgLighting = e.target.value;
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbImgShot').addEventListener('change', (e) => {
      ensureWorkLabData().imgShot = e.target.value;
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbNaiV4SplitChk').addEventListener('change', (e) => {
      ensureWorkLabData().imgNaiV4Split = e.target.checked;
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbImgStyleInput').addEventListener('input', (e) => {
      ensureGlobalImgPrefs().imgStyle = e.target.value;
      renderImgTailPreview();
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbImgSuffixInput').addEventListener('input', (e) => {
      ensureGlobalImgPrefs().imgSuffix = e.target.value;
      renderImgTailPreview();
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbPixaiStyleInput').addEventListener('input', (e) => {
      ensureGlobalImgPrefs().pixaiStyle = e.target.value;
      renderImgTailPreview();
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbPixaiNegInput').addEventListener('input', (e) => {
      ensureGlobalImgPrefs().pixaiNegative = e.target.value;
      renderImgTailPreview();
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbNaiStyleInput').addEventListener('input', (e) => {
      ensureGlobalImgPrefs().naiStyle = e.target.value;
      renderImgTailPreview();
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbNaiUcInput').addEventListener('input', (e) => {
      ensureGlobalImgPrefs().naiUc = e.target.value;
      renderImgTailPreview();
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbImgAutoTailChk').addEventListener('change', (e) => {
      ensureGlobalImgPrefs().imgAutoTail = e.target.checked;
      renderImgTailPreview();
      B.saveState(false, 'immediate');
    });

    const applyParsedImgOutput = (rawText, { silentIfUnstructured = false } = {}) => {
      const eng = normalizeImgEngine(rootEl.querySelector('#lbImgEngine').value);
      const parsed = parseImageAiOutput(rawText, eng);
      if (silentIfUnstructured && !parsed.hasStructuredMarkers) return false;
      const lab = ensureWorkLabData();
      const patch = { prompt: parsed.prompt };
      if (parsed.negative || parsed.hasStructuredMarkers) patch.negative = parsed.negative;
      if (parsed.summary) patch.summary = parsed.summary;
      const draft = setImgEngineDraft(lab, eng, patch);
      rootEl.querySelector('#lbImgPromptOut').value = draft.prompt;
      rootEl.querySelector('#lbImgNegOut').value = draft.negative;
      rootEl.querySelector('#lbImgKoSummary').value = draft.summary;
      renderImgEngineUI();
      B.saveState(false, 'immediate');
      return true;
    };

    rootEl.querySelector('#lbImgPromptOut').addEventListener('input', (e) => {
      const val = e.target.value;
      if (hasAutoSplitImgHeaders(val)) {
        if (applyParsedImgOutput(val, { silentIfUnstructured: true })) {
          B.showToast('✨ 외부 웹 AI 답변을 영문·네거티브·요약 칸으로 자동 분리했습니다!', 'success');
          return;
        }
      }
      const lab = ensureWorkLabData();
      setImgEngineDraft(lab, lab.imgEngine, { prompt: val });
      renderImgV4QuickBar();
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbImgNegOut').addEventListener('input', (e) => {
      const lab = ensureWorkLabData();
      setImgEngineDraft(lab, lab.imgEngine, { negative: e.target.value });
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbClearImgNegBtn').addEventListener('click', () => {
      const lab = ensureWorkLabData();
      setImgEngineDraft(lab, lab.imgEngine, { negative: '' });
      rootEl.querySelector('#lbImgNegOut').value = '';
      B.saveState(false, 'immediate');
    });
    rootEl.querySelector('#lbImgKoSummary').addEventListener('input', (e) => {
      const lab = ensureWorkLabData();
      setImgEngineDraft(lab, lab.imgEngine, { summary: e.target.value });
      B.saveState(false, 'debounce');
    });
    rootEl.querySelector('#lbClearImgAllBtn').addEventListener('click', () => {
      const lab = ensureWorkLabData();
      const eng = normalizeImgEngine(lab.imgEngine);
      const cur = getImgEngineDraft(lab, eng);
      if (!cur.prompt.trim() && !cur.negative.trim() && !cur.summary.trim()) {
        return B.showToast('이미 비어 있는 상태입니다.');
      }
      setImgEngineDraft(lab, eng, { prompt: '', negative: '', summary: '' });
      rootEl.querySelector('#lbImgPromptOut').value = '';
      rootEl.querySelector('#lbImgNegOut').value = '';
      rootEl.querySelector('#lbImgKoSummary').value = '';
      renderImgEngineUI();
      B.saveState(false, 'immediate');
      B.showToast(`${getImgEngineLabel(eng)} 결과 칸을 모두 비웠습니다.`);
    });

    // Manual Import Box toggle & parse
    rootEl.querySelector('#lbToggleImgImportBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbImgImportBox');
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) rootEl.querySelector('#lbImgImportTextarea').focus();
    });
    rootEl.querySelector('#lbCloseImgImportBtn').addEventListener('click', () => {
      rootEl.querySelector('#lbImgImportBox').classList.add('hidden');
    });
    rootEl.querySelector('#lbRunImgImportBtn').addEventListener('click', () => {
      const raw = rootEl.querySelector('#lbImgImportTextarea').value.trim();
      if (!raw) return B.showToast('붙여넣은 외부 웹 AI 답변이 비어 있습니다.', 'error');
      applyParsedImgOutput(raw, { silentIfUnstructured: false });
      rootEl.querySelector('#lbImgImportTextarea').value = '';
      rootEl.querySelector('#lbImgImportBox').classList.add('hidden');
      B.showToast('✂️ 영문 프롬프트·네거티브·요약을 자동으로 분리해 채웠습니다!', 'success');
    });

    // NAI V4 Quick Copy Bar
    rootEl.querySelector('#lbImgV4QuickBar').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-lb-v4-copy]');
      if (!btn) return;
      const idx = parseInt(btn.dataset.lbV4Copy, 10);
      const blocks = extractNaiV4Blocks(rootEl.querySelector('#lbImgPromptOut').value);
      const blk = blocks[idx];
      if (!blk) return;
      const opts = getTailOpts('nai');
      const finalTxt = (blk.label === 'BASE' && opts.autoTail && opts.naiStyle)
        ? mergeCommaTagsUnique(blk.text, opts.naiStyle, false)
        : blk.text;
      const ok = await B.copyToClipboard(finalTxt);
      B.showToast(ok ? `📋 NAI V4 [${blk.label}] 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    const getImgReqParams = () => ({
      sceneText: rootEl.querySelector('#lbSceneInput').value,
      charAppearance: rootEl.querySelector('#lbCharAppearanceInput').value,
      engine: normalizeImgEngine(rootEl.querySelector('#lbImgEngine').value),
      lighting: rootEl.querySelector('#lbImgLighting').value,
      shot: rootEl.querySelector('#lbImgShot').value,
      naiV4Split: rootEl.querySelector('#lbNaiV4SplitChk').checked,
      useNote: rootEl.querySelector('#lbImgUseNoteChk').checked,
      currentNote: B.getActiveWork().currentNote || ''
    });

    const getTailOpts = (overrideEngine = null) => ({
      engine: normalizeImgEngine(overrideEngine || rootEl.querySelector('#lbImgEngine').value),
      style: rootEl.querySelector('#lbImgStyleInput').value,
      ratio: rootEl.querySelector('#lbImgRatio').value,
      suffix: rootEl.querySelector('#lbImgSuffixInput').value,
      pixaiStyle: rootEl.querySelector('#lbPixaiStyleInput').value,
      pixaiNegative: rootEl.querySelector('#lbPixaiNegInput').value,
      naiStyle: rootEl.querySelector('#lbNaiStyleInput').value,
      naiUc: rootEl.querySelector('#lbNaiUcInput').value,
      autoTail: rootEl.querySelector('#lbImgAutoTailChk').checked
    });

    rootEl.querySelector('#lbCopyImgManualBtn').addEventListener('click', async () => {
      const params = getImgReqParams();
      if (!params.sceneText.trim()) return B.showToast('먼저 명장면 텍스트를 붙여넣어 주세요.', 'error');
      const ok = await B.copyToClipboard(buildImagePromptRequest(params));
      if (ok) {
        const box = rootEl.querySelector('#lbImgImportBox');
        box.classList.remove('hidden');
        B.showToast('📋 수동 추출 프롬프트 복사 완료! 외부 웹 AI 답변은 오른쪽 [📥 수동 답변 붙여넣기]에 넣어주세요.', 'success');
      } else {
        B.showToast('복사에 실패했습니다.', 'error');
      }
    });

    rootEl.querySelector('#lbRunImgExtractBtn').addEventListener('click', async () => {
      const work = B.getActiveWork();
      const params = getImgReqParams();
      if (!params.sceneText.trim()) return B.showToast('먼저 명장면 텍스트를 붙여넣어 주세요.', 'error');

      const btn = rootEl.querySelector('#lbRunImgExtractBtn');
      const spinner = rootEl.querySelector('#lbImgSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const raw = await B.callGeminiAPI(buildImagePromptRequest(params), null, { rawOutput: true });
        const parsed = parseImageAiOutput(raw, params.engine);
        const targetWork = B.getState().works.find((w) => w.id === work.id) || work;
        const tLab = ensureWorkLabData(targetWork);
        const savedDraft = setImgEngineDraft(tLab, params.engine, {
          prompt: parsed.prompt,
          negative: parsed.negative || '',
          summary: parsed.summary
        });
        B.saveState(false, 'immediate');
        if (B.getActiveWork().id === work.id && normalizeImgEngine(rootEl.querySelector('#lbImgEngine').value) === params.engine) {
          rootEl.querySelector('#lbImgPromptOut').value = savedDraft.prompt;
          rootEl.querySelector('#lbImgNegOut').value = savedDraft.negative;
          rootEl.querySelector('#lbImgKoSummary').value = savedDraft.summary;
          renderImgEngineUI();
        }
        B.showToast(`🎨 ${getImgEngineLabel(params.engine)} 프롬프트 추출 완료!`, 'success');
      } catch (err) {
        B.showToast(`추출 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    rootEl.querySelector('#lbCopyImgOutBtn').addEventListener('click', async () => {
      const pure = rootEl.querySelector('#lbImgPromptOut').value.trim();
      if (!pure) return B.showToast('복사할 영문 프롬프트가 비어 있습니다.', 'error');
      const opts = getTailOpts();
      const finalPrompt = assembleFinalImagePrompt(pure, opts);
      const ok = await B.copyToClipboard(finalPrompt);
      B.showToast(
        ok ? (opts.autoTail ? `${getImgEngineLabel(opts.engine)} 공용 설정 결합 완성본을 복사했습니다!` : '영문 프롬프트를 복사했습니다!') : '복사에 실패했습니다.',
        ok ? 'success' : 'error'
      );
    });

    rootEl.querySelector('#lbCopyImgNegBtn').addEventListener('click', async () => {
      const opts = getTailOpts();
      const sceneNeg = rootEl.querySelector('#lbImgNegOut').value.trim();
      const finalNeg = assembleNegativePrompt(sceneNeg, opts);
      if (!finalNeg) return B.showToast('복사할 네거티브/UC 태그가 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(finalNeg);
      B.showToast(
        ok ? (opts.engine === 'nai' ? '📋 NAI Undesired Content(UC)를 복사했습니다!' : '📋 PixAI Negative 프롬프트를 복사했습니다!') : '복사에 실패했습니다.',
        ok ? 'success' : 'error'
      );
    });

    rootEl.querySelector('#lbCopyImgPureBtn').addEventListener('click', async () => {
      const pure = rootEl.querySelector('#lbImgPromptOut').value.trim();
      if (!pure) return B.showToast('복사할 영문 프롬프트가 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(pure);
      B.showToast(ok ? '공용 꼬리표·품질 태그 없이 순수 장면 묘사만 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbSaveImgPromptBtn').addEventListener('click', () => {
      const pure = rootEl.querySelector('#lbImgPromptOut').value.trim();
      if (!pure) return B.showToast('저장할 영문 프롬프트가 비어 있습니다.', 'error');
      const negative = rootEl.querySelector('#lbImgNegOut').value.trim();
      const summary = rootEl.querySelector('#lbImgKoSummary').value.trim();
      const engine = normalizeImgEngine(rootEl.querySelector('#lbImgEngine').value);
      const titleSource = summary || rootEl.querySelector('#lbSceneInput').value.trim() || pure;
      const title = titleSource.split('\n')[0].slice(0, 26);
      const lab = ensureWorkLabData();
      lab.savedPrompts.unshift({ id: B.uid('ip'), engine, title, prompt: pure, negative, summary });
      B.saveState(false, 'immediate');
      renderSavedPrompts();
      B.showToast('명장면 프롬프트 보관함에 저장했습니다!', 'success');
    });

    rootEl.querySelector('#lbSavedPromptsList').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-lb-pr-act]');
      if (!btn) return;
      const lab = ensureWorkLabData();
      const item = lab.savedPrompts.find((x) => x.id === btn.dataset.prId);
      if (!item) return;
      const act = btn.dataset.lbPrAct;
      const eng = normalizeImgEngine(item.engine || 'niji');
      if (act === 'copy') {
        const finalPrompt = assembleFinalImagePrompt(item.prompt, getTailOpts(eng));
        const ok = await B.copyToClipboard(finalPrompt);
        B.showToast(ok ? `${getImgEngineLabel(eng)} 완성본 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'copy-neg') {
        const finalNeg = assembleNegativePrompt(item.negative || '', getTailOpts(eng));
        if (!finalNeg) return B.showToast('복사할 네거티브/UC가 비어 있습니다.', 'error');
        const ok = await B.copyToClipboard(finalNeg);
        B.showToast(ok ? (eng === 'nai' ? '📋 NAI UC 복사 완료!' : '📋 PixAI 부정 복사 완료!') : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'load') {
        lab.imgEngine = eng;
        const loadedDraft = setImgEngineDraft(lab, eng, {
          prompt: item.prompt,
          negative: item.negative || '',
          summary: item.summary || ''
        });
        rootEl.querySelector('#lbImgEngine').value = eng;
        rootEl.querySelector('#lbImgPromptOut').value = loadedDraft.prompt;
        rootEl.querySelector('#lbImgNegOut').value = loadedDraft.negative;
        rootEl.querySelector('#lbImgKoSummary').value = loadedDraft.summary;
        renderImgEngineUI();
        B.saveState(false, 'immediate');
        B.showToast(`"${item.title}" (${getImgEngineLabel(eng)}) 프롬프트를 불러왔습니다.`);
      } else if (act === 'delete') {
        lab.savedPrompts = lab.savedPrompts.filter((x) => x.id !== item.id);
        B.saveState(false, 'immediate');
        renderSavedPrompts();
      }
    });

    /* --- 5. Mini Lorebook Events --- */
    const openLoreForm = (card = null) => {
      const box = rootEl.querySelector('#lbLoreFormBox');
      const cats = ensureGlobalLoreCategories();
      editingLoreId = card ? card.id : null;
      rootEl.querySelector('#lbLoreFormTitle').textContent = card ? '✏️ 로어북 카드 수정' : '➕ 새 로어북 카드 등록';
      const defaultCat = card
        ? (card.category || '미분류')
        : (loreFilterCat !== '전체' && loreFilterCat !== '미분류' && cats.includes(loreFilterCat) ? loreFilterCat : (cats[0] || '미분류'));
      populateSelectOptions(rootEl.querySelector('#lbLoreCatInput'), cats, defaultCat);
      rootEl.querySelector('#lbLoreTitleInput').value = card ? card.title : '';
      rootEl.querySelector('#lbLoreKeywordsInput').value = card ? (card.keywords || '') : '';
      rootEl.querySelector('#lbLoreContentInput').value = card ? card.content : '';
      rootEl.querySelector('#lbLoreStarInput').checked = Boolean(card && card.starred);
      box.classList.remove('hidden');
      rootEl.querySelector('#lbLoreTitleInput').focus();
    };

    rootEl.querySelector('#lbToggleLoreFormBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbLoreFormBox');
      if (!box.classList.contains('hidden') && !editingLoreId) {
        box.classList.add('hidden');
      } else {
        openLoreForm(null);
      }
    });

    rootEl.querySelector('#lbCancelLoreFormBtn').addEventListener('click', () => {
      editingLoreId = null;
      rootEl.querySelector('#lbLoreFormBox').classList.add('hidden');
    });

    rootEl.querySelector('#lbSaveLoreBtn').addEventListener('click', () => {
      const category = rootEl.querySelector('#lbLoreCatInput').value;
      const title = rootEl.querySelector('#lbLoreTitleInput').value.trim();
      const keywords = rootEl.querySelector('#lbLoreKeywordsInput').value.trim();
      const content = rootEl.querySelector('#lbLoreContentInput').value.trim();
      const starred = rootEl.querySelector('#lbLoreStarInput').checked;
      if (!title || !content) return B.showToast('카드 이름과 내용을 모두 입력해 주세요.', 'error');

      const cards = ensureWorkLorebook();
      if (editingLoreId) {
        const target = cards.find((c) => c.id === editingLoreId);
        if (target) {
          target.category = category;
          target.title = title;
          target.keywords = keywords;
          target.content = content;
          target.starred = starred;
        }
        B.showToast(`"${title}" 카드를 수정했습니다.`, 'success');
      } else {
        cards.unshift({ id: B.uid('lore'), category, title, keywords, content, starred });
        B.showToast(`"${title}" 카드를 추가했습니다!`, 'success');
      }
      editingLoreId = null;
      rootEl.querySelector('#lbLoreFormBox').classList.add('hidden');
      B.saveState(false, 'immediate');
      renderLoreSection();
    });

    const addLoreCategory = () => {
      const inp = rootEl.querySelector('#lbLoreNewCatInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 카테고리 이름을 입력해 주세요.', 'error');
      if (val === '전체' || val === '미분류') return B.showToast(`"${val}"은 예약된 이름입니다.`, 'error');
      const cats = ensureGlobalLoreCategories();
      if (cats.includes(val)) return B.showToast(`"${val}" 카테고리가 이미 있습니다.`, 'error');
      cats.push(val);
      inp.value = '';
      B.saveState(false, 'immediate');
      renderLoreSection();
      B.showToast(`"${val}" 카테고리를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#lbLoreAddCatBtn').addEventListener('click', addLoreCategory);
    rootEl.querySelector('#lbLoreNewCatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addLoreCategory();
    });

    rootEl.querySelector('#lbLoreFilterBar').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-lb-lore-del-cat]');
      if (delBtn) {
        e.stopPropagation();
        const cat = delBtn.dataset.lbLoreDelCat;
        const allWorks = Array.isArray(B.getState().works) ? B.getState().works : [B.getActiveWork()];
        let usedCount = 0;
        allWorks.forEach((w) => {
          const lb = w?.pluginData?.lorebook;
          if (Array.isArray(lb)) usedCount += lb.filter((c) => c.category === cat).length;
        });
        if (usedCount > 0) {
          const ok = await B.showConfirm(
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
        B.saveState(false, 'immediate');
        renderLoreSection();
        B.showToast(`"${cat}" 카테고리를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-lb-lore-cat]');
      if (!btn) return;
      loreFilterCat = btn.dataset.lbLoreCat;
      renderLoreSection();
    });

    rootEl.querySelector('#lbLoreSearchInput').addEventListener('input', (e) => {
      loreSearchQuery = e.target.value;
      renderLoreSection();
    });

    rootEl.querySelector('#lbToggleLoreSortBtn').addEventListener('click', () => {
      loreSortMode = !loreSortMode;
      if (loreSortMode) {
        loreSelectMode = false;
        selectedLoreIds.clear();
      }
      renderLoreSection();
    });
    rootEl.querySelector('#lbExitLoreSortBtn').addEventListener('click', () => {
      loreSortMode = false;
      renderLoreSection();
    });
    B.attachGridSorter({
      containerEl: rootEl.querySelector('#lbLoreGrid'),
      itemSelector: '.lb-lore-card',
      idAttr: 'data-lb-lore-card-id',
      isEnabled: () => loreSortMode,
      onReorder: (srcId, targetId, placeAfter) => {
        const cards = ensureWorkLorebook();
        const src = cards.find((c) => c.id === srcId);
        const tgt = cards.find((c) => c.id === targetId);
        if (!src || !tgt) return;
        if (Boolean(src.starred) !== Boolean(tgt.starred)) {
          return B.showToast('⭐ 중요 카드는 중요 카드끼리, 일반 카드는 일반 카드끼리 정렬할 수 있어요.');
        }
        if (B.reorderArrayById(cards, srcId, targetId, placeAfter)) {
          B.saveState(false, 'immediate');
          renderLoreSection();
        }
      }
    });

    rootEl.querySelector('#lbToggleLoreSelectBtn').addEventListener('click', () => {
      loreSelectMode = !loreSelectMode;
      if (loreSelectMode) loreSortMode = false;
      else selectedLoreIds.clear();
      renderLoreSection();
    });

    rootEl.querySelector('#lbLoreSelectAllChk').addEventListener('change', (e) => {
      const shouldCheck = e.target.checked;
      rootEl.querySelectorAll('[data-lb-lore-card-id]').forEach((card) => {
        const id = card.dataset.lbLoreCardId;
        if (shouldCheck) selectedLoreIds.add(id);
        else selectedLoreIds.delete(id);
      });
      renderLoreSection();
    });

    rootEl.querySelector('#lbLoreBulkMoveBtn').addEventListener('click', () => {
      if (selectedLoreIds.size === 0) return B.showToast('먼저 이동할 카드를 체크해 주세요.', 'error');
      const targetCat = rootEl.querySelector('#lbLoreBulkCatSelect').value || '미분류';
      let moved = 0;
      ensureWorkLorebook().forEach((c) => {
        if (selectedLoreIds.has(c.id)) {
          c.category = targetCat;
          moved += 1;
        }
      });
      B.saveState(false, 'immediate');
      renderLoreSection();
      B.showToast(`선택한 ${moved}개 카드를 [${targetCat}] 카테고리로 일괄 이동했습니다!`, 'success');
    });

    rootEl.querySelector('#lbLoreBulkStarBtn').addEventListener('click', () => {
      if (selectedLoreIds.size === 0) return B.showToast('먼저 강조할 카드를 체크해 주세요.', 'error');
      let cnt = 0;
      ensureWorkLorebook().forEach((c) => {
        if (selectedLoreIds.has(c.id)) { c.starred = true; cnt += 1; }
      });
      B.saveState(false, 'immediate');
      renderLoreSection();
      B.showToast(`선택한 ${cnt}개 카드를 중요 표시(⭐) 했습니다!`, 'success');
    });

    rootEl.querySelector('#lbLoreBulkUnstarBtn').addEventListener('click', () => {
      if (selectedLoreIds.size === 0) return B.showToast('먼저 해제할 카드를 체크해 주세요.', 'error');
      let cnt = 0;
      ensureWorkLorebook().forEach((c) => {
        if (selectedLoreIds.has(c.id)) { c.starred = false; cnt += 1; }
      });
      B.saveState(false, 'immediate');
      renderLoreSection();
      B.showToast(`선택한 ${cnt}개 카드의 중요 표시를 해제했습니다.`);
    });

    rootEl.querySelector('#lbLoreBulkCopyOocBtn').addEventListener('click', async () => {
      if (selectedLoreIds.size === 0) return B.showToast('먼저 복사할 카드를 체크해 주세요.', 'error');
      const picked = ensureWorkLorebook().filter((c) => selectedLoreIds.has(c.id));
      const lines = picked.map((c) => `(${c.category}) ${c.title}: ${c.content}`).join('\n');
      const hasSecret = picked.some((c) => /(떡밥|비밀|복선|스포)/.test(c.category || ''));
      const ooc = hasSecret
        ? `[OOC: 아래 설정 및 떡밥·비밀은 복선·암시로만 은근히 반영하고, 결정적 계기 전에는 직접 폭로하지 말 것. 확인 답 없이 즉시 진행.\n${lines}]`
        : `[OOC: 다음 장면 전개에 아래 설정/인물 정보를 자연스럽게 반영하고, 확인 답 없이 즉시 진행.\n${lines}]`;
      const ok = await B.copyToClipboard(ooc);
      B.showToast(ok ? `선택한 ${picked.length}개 카드의 OOC 투입문을 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbLoreBulkDeleteBtn').addEventListener('click', async () => {
      if (selectedLoreIds.size === 0) return B.showToast('먼저 삭제할 카드를 체크해 주세요.', 'error');
      const count = selectedLoreIds.size;
      const ok = await B.showConfirm(`선택한 로어북 카드 ${count}개를 한꺼번에 삭제할까요?`, {
        title: '로어북 일괄 삭제',
        okText: `${count}개 삭제`,
        danger: true
      });
      if (!ok) return;
      B.getActiveWork().pluginData.lorebook = ensureWorkLorebook().filter((c) => !selectedLoreIds.has(c.id));
      selectedLoreIds.clear();
      B.saveState(false, 'immediate');
      renderLoreSection();
      B.showToast(`로어북 카드 ${count}개를 일괄 삭제했습니다.`);
    });

    rootEl.querySelector('#lbLoreGrid').addEventListener('click', async (e) => {
      if (loreSelectMode) {
        const card = e.target.closest('[data-lb-lore-card-id]');
        if (!card) return;
        const id = card.dataset.lbLoreCardId;
        if (selectedLoreIds.has(id)) selectedLoreIds.delete(id);
        else selectedLoreIds.add(id);
        renderLoreSection();
        return;
      }
      const btn = e.target.closest('[data-lb-lore-action]');
      if (!btn) return;
      const cards = ensureWorkLorebook();
      const card = cards.find((c) => c.id === btn.dataset.loreId);
      if (!card) return;
      const act = btn.dataset.lbLoreAction;

      if (act === 'move-up' || act === 'move-down') {
        const visibleIds = [...rootEl.querySelectorAll('#lbLoreGrid [data-lb-lore-card-id]')]
          .map((el) => el.dataset.lbLoreCardId)
          .filter((id) => {
            const c = cards.find((x) => x.id === id);
            return c && Boolean(c.starred) === Boolean(card.starred);
          });
        if (B.stepArrayById(cards, card.id, act === 'move-up' ? -1 : 1, visibleIds)) {
          B.saveState(false, 'immediate');
          renderLoreSection();
        }
      } else if (act === 'star') {
        card.starred = !card.starred;
        B.saveState(false, 'immediate');
        renderLoreSection();
      } else if (act === 'edit') {
        openLoreForm(card);
      } else if (act === 'delete') {
        const ok = await B.showConfirm(`"${card.title}" 로어북 카드를 삭제할까요?`, { title: '카드 삭제', okText: '삭제', danger: true });
        if (!ok) return;
        B.getActiveWork().pluginData.lorebook = cards.filter((c) => c.id !== card.id);
        B.saveState(false, 'immediate');
        renderLoreSection();
        B.showToast('카드를 삭제했습니다.');
      } else if (act === 'copy') {
        const txt = `[${card.category}: ${card.title}]\n${card.content}`;
        const ok = await B.copyToClipboard(txt);
        B.showToast(ok ? `"${card.title}" 설정 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'copy-ooc') {
        const txt = /(떡밥|비밀|복선|스포)/.test(card.category || '')
          ? `[OOC: 아래 떡밥·비밀 설정은 복선·암시로만 은근히 반영하고, 결정적 계기 전에는 직접 폭로하거나 드러내지 말 것. 확인 답 없이 즉시 진행.\n(${card.category}) ${card.title}: ${card.content}]`
          : `[OOC: 다음 장면 전개에 아래 설정/인물 정보를 자연스럽게 반영하고, 확인 답 없이 즉시 진행.\n(${card.category}) ${card.title}: ${card.content}]`;
        const ok = await B.copyToClipboard(txt);
        B.showToast(ok ? `"${card.title}" OOC 투입문 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      }
    });

    rootEl.querySelector('#lbCopyAllLoreBtn').addEventListener('click', async () => {
      const cards = ensureWorkLorebook();
      if (cards.length === 0) return B.showToast('복사할 로어북 카드가 없습니다.', 'error');
      const text = cards.map((c) => `[${c.category}: ${c.title}] ${c.content}`).join('\n');
      const ok = await B.copyToClipboard(text);
      B.showToast(ok ? `로어북 카드 ${cards.length}개 전체 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    const buildLoreCompressPrompt = (cards) => {
      const raw = cards.map((c) => `[${c.category}] ${c.title}${c.keywords ? ` (${c.keywords})` : ''}: ${c.content}`).join('\n');
      return `당신은 롤플레이 로어북 정리 전문가입니다. 아래 조연·장소·떡밥 카드를 중복 없이 한눈에 들어오는 초압축 설정집으로 정리하세요. 마크다운 기호(*, **, #, -)와 줄 끝 마침표 없이 대괄호 분류와 짧은 한 줄 개조식으로만 출력하세요.\n\n${raw}`;
    };

    const updateLoreToggleIndicator = () => {
      const btn = rootEl.querySelector('#lbToggleLoreAiBtn');
      if (!btn) return;
      const hasComp = Boolean((ensureWorkLabData().loreCompressed || '').trim());
      btn.textContent = hasComp ? '📄 압축 결과창 ●' : '📄 압축 결과창';
    };

    rootEl.querySelector('#lbToggleLoreAiBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbLoreAiBox');
      box.classList.toggle('hidden');
      if (!box.classList.contains('hidden')) rootEl.querySelector('#lbLoreAiOutput').focus();
    });

    rootEl.querySelector('#lbCopyLoreManualBtn').addEventListener('click', async () => {
      const cards = ensureWorkLorebook();
      if (cards.length === 0) return B.showToast('압축할 로어북 카드가 없습니다.', 'error');
      const ok = await B.copyToClipboard(buildLoreCompressPrompt(cards));
      if (ok) {
        rootEl.querySelector('#lbLoreAiBox').classList.remove('hidden');
        rootEl.querySelector('#lbLoreAiOutput').focus();
        B.showToast('📋 수동 압축 프롬프트 복사 완료! 외부 웹 AI 답변을 아래 [압축 로어북 결과] 칸에 붙여넣으세요.', 'success');
      } else {
        B.showToast('복사에 실패했습니다.', 'error');
      }
    });

    rootEl.querySelector('#lbSummarizeLoreBtn').addEventListener('click', async () => {
      const work = B.getActiveWork();
      const cards = ensureWorkLorebook(work);
      if (cards.length === 0) return B.showToast('압축할 로어북 카드가 없습니다.', 'error');
      const btn = rootEl.querySelector('#lbSummarizeLoreBtn');
      const spinner = rootEl.querySelector('#lbLoreSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const prompt = buildLoreCompressPrompt(cards);
        const out = await B.callGeminiAPI(prompt, null, { rawOutput: true });
        const cleaned = B.cleanForbiddenSymbols(out);
        const targetWork = B.getState().works.find((w) => w.id === work.id) || work;
        ensureWorkLabData(targetWork).loreCompressed = cleaned;
        B.saveState(false, 'immediate');
        if (B.getActiveWork().id === work.id) {
          rootEl.querySelector('#lbLoreAiOutput').value = cleaned;
          rootEl.querySelector('#lbLoreAiBox').classList.remove('hidden');
          updateLoreToggleIndicator();
        }
        B.showToast('로어북 API 압축 정리 완료!', 'success');
      } catch (err) {
        B.showToast(`압축 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    rootEl.querySelector('#lbLoreAiOutput').addEventListener('input', (e) => {
      ensureWorkLabData().loreCompressed = e.target.value;
      updateLoreToggleIndicator();
      B.saveState(false, 'debounce');
    });

    rootEl.querySelector('#lbCleanLoreAiBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbLoreAiOutput');
      if (!box.value.trim()) return B.showToast('세탁할 압축 로어북 내용이 비어 있습니다.', 'error');
      const cleaned = B.cleanForbiddenSymbols(box.value);
      box.value = cleaned;
      ensureWorkLabData().loreCompressed = cleaned;
      updateLoreToggleIndicator();
      B.saveState(false, 'immediate');
      B.showToast('압축 로어북의 금지 기호와 마침표를 깔끔하게 세탁했습니다!', 'success');
    });

    rootEl.querySelector('#lbClearLoreAiBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#lbLoreAiOutput');
      if (!box.value.trim()) return;
      box.value = '';
      ensureWorkLabData().loreCompressed = '';
      updateLoreToggleIndicator();
      B.saveState(false, 'immediate');
      B.showToast('압축 로어북 결과 칸을 비웠습니다.');
    });

    rootEl.querySelector('#lbCopyLoreAiBtn').addEventListener('click', async () => {
      const text = rootEl.querySelector('#lbLoreAiOutput').value.trim();
      if (!text) return B.showToast('복사할 압축 로어북이 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(text);
      B.showToast(ok ? '압축 로어북 복사 완료!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#lbCloseLoreAiBtn').addEventListener('click', () => {
      rootEl.querySelector('#lbLoreAiBox').classList.add('hidden');
    });
  }

  /* ---------- Register Tab ---------- */
  B.registerTab({
    id: 'lab',
    label: '🎨 덕질공방',
    mount(panelEl) {
      injectStyles();
      renderSkeleton(panelEl);
      bindEvents();
      renderAll();
    },
    onActivate() {
      renderAll();
    },
    onWorkChange() {
      editingLoreId = null;
      loreFilterCat = '전체';
      loreSearchQuery = '';
      loreSelectMode = false;
      loreSortMode = false;
      selectedLoreIds.clear();
      prevTimelineText = '';
      prevRelationText = '';
      if (rootEl) {
        const sEl = rootEl.querySelector('#lbLoreSearchInput');
        if (sEl) sEl.value = '';
        rootEl.querySelector('#lbLoreFormBox')?.classList.add('hidden');
        rootEl.querySelector('#lbLoreAiBox')?.classList.add('hidden');
        rootEl.querySelector('#lbImgImportBox')?.classList.add('hidden');
        rootEl.querySelector('#lbUndoTlBtn')?.classList.add('hidden');
        rootEl.querySelector('#lbUndoRelBtn')?.classList.add('hidden');
      }
      renderAll();
    },
    onStateReload() {
      prevTimelineText = '';
      prevRelationText = '';
      if (rootEl) {
        rootEl.querySelector('#lbUndoTlBtn')?.classList.add('hidden');
        rootEl.querySelector('#lbUndoRelBtn')?.classList.add('hidden');
      }
      renderAll();
    }
  });
})();
