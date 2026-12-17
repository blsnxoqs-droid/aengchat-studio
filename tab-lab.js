(() => {
  'use strict';

  const B = window.StudioBridge;
  if (!B) return;

  const DEFAULT_QNA_CATEGORIES = ['관계별', '외전', '기타'];

  let activeSubTab = 'qna';
  let qnaFilterCat = '전체';
  let qnaSortMode = false;
  let activeQnaSetId = null;
  let editingQnaSetId = null;
  let editingQnaStepId = null;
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
      .lb-cat-chip-move {
        border: none;
        background: transparent;
        padding: 3px 4px;
        font-size: 10px;
        font-weight: 700;
        color: var(--text-muted);
        border-radius: 0;
      }
      .lb-cat-chip-move:hover:not(:disabled) { color: var(--primary); background: transparent; }
      .lb-cat-chip.active .lb-cat-chip-move { color: var(--primary-contrast, #fff); opacity: 0.85; }
      .lb-cat-chip.active .lb-cat-chip-move:hover:not(:disabled) { opacity: 1; }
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
1. 캐릭터 고유 이름 절대 금지: 이미지 AI는 캐릭터 이름(예: Hong Gil-dong, Kim Cheol-su 등)을 인식하지 못합니다. 영문 프롬프트에는 인물의 고유 이름을 절대 쓰지 말고, 반드시 [작품 캐릭터 고정 외형]을 최우선으로 참고해 성별·나이대·머리색과 헤어스타일·눈색·인상·체격·의상·표정·포즈 같은 **순수 시각 묘사**로 치환하세요.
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
      <!-- Sub-navigation (2개 탭: 롤플레잉 질답 -> 이미지 프롬프트) -->
      <div class="lb-subtabs">
        <button type="button" class="lb-subtab-btn active" data-lb-subtab="qna">💬 롤플레잉 질답</button>
        <button type="button" class="lb-subtab-btn" data-lb-subtab="img">🎨 이미지 프롬프트</button>
      </div>

      <!-- Sub-tab 1 (Default): Roleplay Q&A Sets (수정 · 새 세트 추가 · 단계 추가 · {유저} 이름 자동 치환) -->
      <div id="lbPanel-qna" class="lb-subpanel">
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
              <button id="lbToggleQnaSortBtn" type="button" class="btn-sm">↕️ 순서</button>
              <button id="lbNewQnaSetBtn" type="button" class="btn-primary btn-sm">+ 새 질답 세트 추가</button>
              <button id="lbQnaExportBtn" type="button" class="btn-sm">📤 보관함 백업</button>
              <button id="lbQnaImportBtn" type="button" class="btn-sm">📥 보관함 불러오기</button>
            </div>
          </div>

          <!-- {유저} Name Substitution Bar -->
          <div class="lb-qna-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;flex:1;min-width:220px;">
              <span style="font-size:12.5px;font-weight:700;color:var(--text-sub);">🏷️ {유저} 자동 치환 이름:</span>
              <input id="lbQnaUserNameInput" type="text" placeholder="비워두면 {유저} 그대로 복사 (예: 김영희)" style="max-width:220px;padding:5px 9px;font-size:13px;" />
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

          <div id="lbQnaSortBanner" class="grid-sort-banner hidden" style="margin-top:0;">
            <span>카테고리 ◀▶ 버튼으로 순서를 변경하세요. (세트 탭은 우측 ◀▶, 단계는 ▲▼로 이동)</span>
            <button id="lbExitQnaSortBtn" type="button" class="btn-xs btn-primary">완료</button>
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
              <textarea id="lbCharAppearanceInput" rows="3" placeholder="예: 홍길동: 흑발 덮머리, 짙은 눈매, 마른 체격, 깔끔한 셔츠 / 유저: 긴 갈색 웨이브 머리, 부드러운 인상&#10;(명장면에 외형 묘사가 빠져 있어도 이 설정을 우선 반영해 영문 시각 묘사로 치환합니다)"></textarea>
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

    `;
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

    const toggleQnaSortBtn = rootEl.querySelector('#lbToggleQnaSortBtn');
    if (toggleQnaSortBtn) {
      toggleQnaSortBtn.classList.toggle('btn-soft', qnaSortMode);
      toggleQnaSortBtn.textContent = qnaSortMode ? '✓ 완료' : '↕️ 순서';
    }
    rootEl.querySelector('#lbQnaSortBanner')?.classList.toggle('hidden', !qnaSortMode);

    const catBar = rootEl.querySelector('#lbQnaCatFilterBar');
    let catHtml = `<button type="button" class="btn-xs ${qnaFilterCat === '전체' ? 'btn-primary' : ''}" data-lb-qna-cat="전체">전체 (${sets.length})</button>`;
    catHtml += cats.map((cat, idx) => {
      const count = sets.filter((s) => s.category === cat).length;
      const active = qnaFilterCat === cat;
      return `
        <div class="lb-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="lb-cat-chip-btn" data-lb-qna-cat="${B.escapeHtml(cat)}">${B.escapeHtml(cat)} (${count})</button>
          ${qnaSortMode
            ? `<button type="button" class="lb-cat-chip-move" data-lb-qna-move-cat="left" data-cat-idx="${idx}" title="왼쪽으로 이동" ${idx === 0 ? 'disabled' : ''}>◀</button>
               <button type="button" class="lb-cat-chip-move" data-lb-qna-move-cat="right" data-cat-idx="${idx}" title="오른쪽으로 이동" ${idx === cats.length - 1 ? 'disabled' : ''}>▶</button>`
            : `<button type="button" class="lb-cat-chip-del" data-lb-qna-del-cat="${B.escapeHtml(cat)}" title="'${B.escapeHtml(cat)}' 카테고리 삭제">×</button>`}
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

  function renderAll() {
    if (!rootEl) return;
    const work = B.getActiveWork();
    const lab = ensureWorkLabData(work);
    const prefs = ensureGlobalImgPrefs();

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

    switchSubTab(activeSubTab);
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

    /* --- 1. Roleplay Q&A Events --- */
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

    rootEl.querySelector('#lbToggleQnaSortBtn').addEventListener('click', () => {
      qnaSortMode = !qnaSortMode;
      renderQnaSection();
    });
    rootEl.querySelector('#lbExitQnaSortBtn').addEventListener('click', () => {
      qnaSortMode = false;
      renderQnaSection();
    });

    rootEl.querySelector('#lbQnaCatFilterBar').addEventListener('click', async (e) => {
      const moveBtn = e.target.closest('[data-lb-qna-move-cat]');
      if (moveBtn) {
        e.stopPropagation();
        const dir = moveBtn.dataset.lbQnaMoveCat === 'left' ? -1 : 1;
        const idx = parseInt(moveBtn.dataset.catIdx, 10);
        const cats = ensureGlobalQnaData().qnaCategories;
        const nextIdx = idx + dir;
        if (idx >= 0 && nextIdx >= 0 && nextIdx < cats.length) {
          [cats[idx], cats[nextIdx]] = [cats[nextIdx], cats[idx]];
          B.saveState(false, 'immediate');
          renderQnaSection();
        }
        return;
      }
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
      if (rootEl) {
        rootEl.querySelector('#lbImgImportBox')?.classList.add('hidden');
      }
      renderAll();
    },
    onStateReload() {
      renderAll();
    }
  });
})();
