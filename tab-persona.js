(() => {
  'use strict';

  const B = window.StudioBridge;
  if (!B) return;

  const DEFAULT_SHARED_PERSONA_GROUPS = ['기본', '기타'];
  const DEFAULT_OOC_DRAWER_CATS = ['분량·전개', '관계·톤', '다인챗', '스킵·유저노트', '장기기억·타임라인', '제작자·팁'];
  const DEFAULT_LORE_CATEGORIES = ['조연/인물', '장소/배경', '떡밥/비밀', '아이템/설정'];
  const DEFAULT_QNA_CATEGORIES = ['관계별', '외전', '기타'];
  const DEFAULT_SITE_CATEGORIES = ['주력', '가끔', '대기'];
  const DEFAULT_SITE_STATUS_TAGS = ['원본 ⭕', '원본 ❌', '미확인', '출첵 없음'];

  const BUILTIN_MELTING_BACKUP_SCRIPT = "(async () => {\n  const sleep = ms => new Promise(r => setTimeout(r, ms));\n  let scroller = document.elementFromPoint(innerWidth * 0.6, innerHeight * 0.5);\n  while (scroller && scroller !== document.body) {\n    const st = getComputedStyle(scroller);\n    if (/(auto|scroll|overlay)/.test(st.overflowY) && scroller.scrollHeight > scroller.clientHeight + 20) break;\n    scroller = scroller.parentElement;\n  }\n  if (!scroller || scroller === document.body) scroller = document.scrollingElement || document.documentElement;\n  const isRev = getComputedStyle(scroller).flexDirection === 'column-reverse';\n\n  document.getElementById('__melt_hud')?.remove();\n  const hud = document.createElement('div');\n  hud.id = '__melt_hud';\n  hud.style.cssText = 'position:fixed;top:14px;right:14px;z-index:999999;background:#111827;color:#fff;padding:10px 14px;border-radius:10px;font:600 13px/1.4 sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.35);display:flex;align-items:center;gap:10px;';\n  const hudText = document.createElement('span');\n  const stopBtn = document.createElement('button');\n  stopBtn.textContent = '중단·저장';\n  stopBtn.style.cssText = 'background:#ef4444;color:#fff;border:none;border-radius:6px;padding:4px 9px;cursor:pointer;font-weight:700;font-size:12px;';\n  let stopped = false;\n  stopBtn.onclick = () => { stopped = true; stopBtn.textContent = '저장 중...'; };\n  hud.append(hudText, stopBtn);\n  document.body.appendChild(hud);\n\n  const getItems = () => {\n    const nodes = [...scroller.querySelectorAll('[data-index],[data-item-index]')];\n    if (nodes.length >= 2) {\n      return nodes.map(el => ({\n        idx: Number(el.dataset.index ?? el.dataset.itemIndex),\n        top: el.getBoundingClientRect().top,\n        text: (el.innerText || '').trim()\n      })).filter(x => x.text);\n    }\n    let list = [...scroller.querySelectorAll('div,ul,ol')].find(el =>\n      el.offsetHeight > scroller.clientHeight * 1.2 &&\n      [...el.children].filter(c => /^(DIV|LI|ARTICLE)$/.test(c.tagName) && (c.innerText || '').trim()).length >= 2\n    );\n    if (!list) {\n      list = scroller;\n      while (list.children.length === 1 && list.firstElementChild.children.length > 0) list = list.firstElementChild;\n    }\n    return [...list.children].map(el => ({\n      idx: null,\n      top: el.getBoundingClientRect().top,\n      text: (el.innerText || '').trim()\n    })).filter(x => x.text);\n  };\n\n  let same = 0, lastSig = '';\n  for (let i = 1; i <= 1000 && !stopped; i++) {\n    hudText.textContent = `1단계: 첫 대화로 올라가는 중... (${i}회)`;\n    scroller.scrollTop = isRev ? -Math.max(0, scroller.scrollHeight - scroller.clientHeight - 50) : 50;\n    await sleep(60);\n    scroller.scrollTop = isRev ? -scroller.scrollHeight : 0;\n    await sleep(850);\n    const items = getItems().sort((a, b) => a.top - b.top);\n    const sig = scroller.scrollHeight + '|' + (items[0]?.text.slice(0, 40) || '');\n    if (sig === lastSig) { if (++same >= 6) break; } else { same = 0; lastSig = sig; }\n  }\n\n  const byIdx = new Map(), ordered = [], seen = new Set();\n  let ascIndex = true, checkedDir = false;\n  const collect = () => {\n    const items = getItems().sort((a, b) => a.top - b.top);\n    if (!checkedDir && items.length >= 2 && items[0].idx !== null && items[1].idx !== null) {\n      ascIndex = items[0].idx <= items[1].idx;\n      checkedDir = true;\n    }\n    for (const it of items) {\n      if (it.idx !== null && !Number.isNaN(it.idx)) {\n        if (!byIdx.has(it.idx) || it.text.length > byIdx.get(it.idx).length) byIdx.set(it.idx, it.text);\n      } else if (!seen.has(it.text)) {\n        seen.add(it.text);\n        ordered.push(it.text);\n      }\n    }\n  };\n\n  const step = Math.max(250, Math.floor(scroller.clientHeight * 0.68));\n  let endSame = 0;\n  for (let i = 1; i <= 10000 && !stopped; i++) {\n    collect();\n    const cnt = byIdx.size || ordered.length;\n    if (i % 3 === 0) hudText.textContent = `2단계: 대화 수집 중... (${cnt.toLocaleString()}개 블록)`;\n    const prevTop = scroller.scrollTop;\n    scroller.scrollTop = isRev ? Math.min(0, prevTop + step) : prevTop + step;\n    await sleep(200);\n    collect();\n    const atBottom = isRev\n      ? scroller.scrollTop >= -2\n      : (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 5);\n    if (atBottom && scroller.scrollTop === prevTop) {\n      if (++endSame >= 3) break;\n    } else {\n      endSame = 0;\n    }\n  }\n\n  const result = byIdx.size > 0\n    ? [...byIdx.keys()].sort((a, b) => ascIndex ? a - b : b - a).map(k => byIdx.get(k))\n    : ordered;\n\n  const fullText = result.join('\\n\\n────────────────────\\n\\n');\n  const a = document.createElement('a');\n  a.href = URL.createObjectURL(new Blob([fullText], { type: 'text/plain;charset=utf-8' }));\n  a.download = `melting_chat_${result.length}blocks_${new Date().toISOString().slice(0, 10)}.txt`;\n  a.click();\n\n  hudText.textContent = `✅ 완료! 총 ${result.length.toLocaleString()}개 블록 (${fullText.length.toLocaleString()}자)`;\n  stopBtn.textContent = '닫기';\n  stopBtn.style.background = '#10b981';\n  stopBtn.onclick = () => hud.remove();\n})();";

  /* ---------- Shared Archive Import / Export Helper (공용 JSON 이관) ---------- */
  function ensureGlobalArchiveContainers() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.sharedPersonas)) st.pluginData.sharedPersonas = [];
    if (!Array.isArray(st.pluginData.oocDrawer)) st.pluginData.oocDrawer = [];
    if (!Array.isArray(st.pluginData.rpQnaSets)) st.pluginData.rpQnaSets = [];
    if (!Array.isArray(st.pluginData.siteList)) st.pluginData.siteList = [];
    if (!Array.isArray(st.pluginData.sharedPersonaGroups)) {
      st.pluginData.sharedPersonaGroups = [...DEFAULT_SHARED_PERSONA_GROUPS];
    }
    if (!Array.isArray(st.pluginData.oocDrawerCats)) {
      st.pluginData.oocDrawerCats = [...DEFAULT_OOC_DRAWER_CATS];
    }
    if (!Array.isArray(st.pluginData.loreCategories)) {
      st.pluginData.loreCategories = [...DEFAULT_LORE_CATEGORIES];
    }
    if (!Array.isArray(st.pluginData.qnaCategories)) {
      st.pluginData.qnaCategories = [...DEFAULT_QNA_CATEGORIES];
    }
    if (!Array.isArray(st.pluginData.siteCategories)) {
      st.pluginData.siteCategories = [...DEFAULT_SITE_CATEGORIES];
    }
    if (!Array.isArray(st.pluginData.siteStatusTags)) {
      st.pluginData.siteStatusTags = [...DEFAULT_SITE_STATUS_TAGS];
    }
    // 기존 '공용 OOC 템플릿'에 저장돼 있던 항목이 있으면 서랍으로 자동 통합 (유실 방지)
    if (Array.isArray(st.pluginData.customOocs) && st.pluginData.customOocs.length > 0) {
      const existingIds = new Set(st.pluginData.oocDrawer.map((x) => x.id));
      const fallbackCat = st.pluginData.oocDrawerCats[0] || '미분류';
      st.pluginData.customOocs.forEach((item) => {
        if (!item || !item.text) return;
        const id = item.id || B.uid('drw');
        if (existingIds.has(id)) return;
        existingIds.add(id);
        st.pluginData.oocDrawer.unshift({
          id,
          category: fallbackCat,
          title: item.label || '저장한 OOC',
          note: '즉석 OOC 교정기에서 통합됨',
          text: item.text
        });
      });
      st.pluginData.customOocs = [];
    }
    // 기본 내장 항목 1회 자동 등록 (삭제 시 재생성 방지 · 클라우드 pull 충돌 방지)
    if (!st.pluginData.seededBuiltins || typeof st.pluginData.seededBuiltins !== 'object') {
      st.pluginData.seededBuiltins = {};
    }
    if (!st.pluginData.seededBuiltins.meltingBackupV1) {
      const hasAlready = st.pluginData.oocDrawer.some(
        (x) => x && (x.id === 'builtin_melting_backup_v1' || String(x.title || '').includes('멜팅 전체 대화 백업'))
      );
      if (!hasAlready) {
        const targetCat = st.pluginData.oocDrawerCats.includes('장기기억·타임라인')
          ? '장기기억·타임라인'
          : (st.pluginData.oocDrawerCats[0] || '미분류');
        st.pluginData.oocDrawer.unshift({
          id: 'builtin_melting_backup_v1',
          category: targetCat,
          title: '멜팅 전체 대화 백업 스크립트 (F12)',
          note: 'PC 웹 멜팅 채팅방에서 F12 → Console에 붙여넣고 Enter (100~1,000턴+ 자동 수집 · .txt 저장 · 우상단 중단·저장 지원)',
          text: BUILTIN_MELTING_BACKUP_SCRIPT
        });
      }
      st.pluginData.seededBuiltins.meltingBackupV1 = true;
    }
    return st.pluginData;
  }

  function mergeById(existingArr, incomingArr) {
    if (!Array.isArray(incomingArr)) return { arr: existingArr, added: 0, updated: 0 };
    const map = new Map(existingArr.map((item) => [item.id, item]));
    let added = 0;
    let updated = 0;
    incomingArr.forEach((item) => {
      if (!item || typeof item !== 'object') return;
      const copy = JSON.parse(JSON.stringify(item));
      if (!copy.id) copy.id = B.uid('imp');
      if (map.has(copy.id)) {
        map.set(copy.id, copy);
        updated += 1;
      } else {
        map.set(copy.id, copy);
        added += 1;
      }
    });
    return { arr: Array.from(map.values()), added, updated };
  }

  if (!window.StudioArchiveIO) {
    window.StudioArchiveIO = {
      exportArchiveJson() {
        const pd = ensureGlobalArchiveContainers();
        const payload = {
          schema: 'aengchat-studio-archive-v1',
          exportedAt: new Date().toISOString(),
          sharedPersonaGroups: pd.sharedPersonaGroups,
          oocDrawerCats: pd.oocDrawerCats,
          loreCategories: pd.loreCategories,
          qnaCategories: pd.qnaCategories,
          siteCategories: pd.siteCategories,
          siteStatusTags: pd.siteStatusTags,
          gachaGenres: Array.isArray(pd.gachaGenres) ? pd.gachaGenres : undefined,
          gachaMoods: Array.isArray(pd.gachaMoods) ? pd.gachaMoods : undefined,
          sharedPersonas: pd.sharedPersonas,
          oocDrawer: pd.oocDrawer,
          rpQnaSets: pd.rpQnaSets,
          siteList: pd.siteList,
          statusPresets: Array.isArray(pd.statusPresets) ? pd.statusPresets : [],
          cleanerRules: Array.isArray(pd.cleanerRules) ? pd.cleanerRules : [],
          cleanerSymbols: Array.isArray(pd.cleanerSymbols) ? pd.cleanerSymbols : undefined,
          imgStyle: typeof pd.imgStyle === 'string' ? pd.imgStyle : undefined,
          imgSuffix: typeof pd.imgSuffix === 'string' ? pd.imgSuffix : undefined,
          imgAutoTail: typeof pd.imgAutoTail === 'boolean' ? pd.imgAutoTail : undefined,
          pixaiStyle: typeof pd.pixaiStyle === 'string' ? pd.pixaiStyle : undefined,
          pixaiNegative: typeof pd.pixaiNegative === 'string' ? pd.pixaiNegative : undefined,
          naiStyle: typeof pd.naiStyle === 'string' ? pd.naiStyle : undefined,
          naiUc: typeof pd.naiUc === 'string' ? pd.naiUc : undefined
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const dateTag = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `aengchat_archive_${dateTag}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        B.showToast('공용 보관함 데이터(페르소나·서랍·질답·사이트·프리셋·규칙)를 JSON으로 백업했습니다!', 'success');
      },
      promptImportArchiveJson(onDone) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json,application/json';
        input.addEventListener('change', async () => {
          const file = input.files && input.files[0];
          if (!file) return;
          try {
            const raw = await file.text();
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') {
              throw new Error('올바른 JSON 객체가 아닙니다.');
            }
            const hasAny = Array.isArray(parsed.sharedPersonas)
              || Array.isArray(parsed.oocDrawer)
              || Array.isArray(parsed.rpQnaSets)
              || Array.isArray(parsed.siteList)
              || Array.isArray(parsed.statusPresets)
              || Array.isArray(parsed.cleanerRules);
            if (!hasAny) {
              throw new Error('보관함 데이터 항목을 찾을 수 없습니다.');
            }
            const pd = ensureGlobalArchiveContainers();
            const summary = [];
            if (Array.isArray(parsed.sharedPersonaGroups)) {
              parsed.sharedPersonaGroups.forEach((g) => {
                const v = String(g || '').trim();
                if (v && v !== '전체' && v !== '미분류' && !pd.sharedPersonaGroups.includes(v)) {
                  pd.sharedPersonaGroups.push(v);
                }
              });
            }
            if (Array.isArray(parsed.oocDrawerCats)) {
              parsed.oocDrawerCats.forEach((c) => {
                const v = String(c || '').trim();
                if (v && v !== '전체' && v !== '미분류' && !pd.oocDrawerCats.includes(v)) {
                  pd.oocDrawerCats.push(v);
                }
              });
            }
            if (Array.isArray(parsed.sharedPersonas)) {
              const r = mergeById(pd.sharedPersonas, parsed.sharedPersonas);
              pd.sharedPersonas = r.arr;
              parsed.sharedPersonas.forEach((item) => {
                const v = String(item?.group || '').trim();
                if (v && v !== '전체' && v !== '미분류' && !pd.sharedPersonaGroups.includes(v)) {
                  pd.sharedPersonaGroups.push(v);
                }
              });
              summary.push(`공용 페르소나 ${r.added + r.updated}건`);
            }
            if (Array.isArray(parsed.oocDrawer)) {
              const r = mergeById(pd.oocDrawer, parsed.oocDrawer);
              pd.oocDrawer = r.arr;
              parsed.oocDrawer.forEach((item) => {
                const v = String(item?.category || '').trim();
                if (v && v !== '전체' && v !== '미분류' && !pd.oocDrawerCats.includes(v)) {
                  pd.oocDrawerCats.push(v);
                }
              });
              summary.push(`OOC 서랍 ${r.added + r.updated}건`);
            }
            const mergeCatList = (targetArr, incomingArr) => {
              if (!Array.isArray(incomingArr)) return;
              incomingArr.forEach((v) => {
                const s = String(v || '').trim();
                if (s && s !== '전체' && s !== '미분류' && !targetArr.includes(s)) targetArr.push(s);
              });
            };
            mergeCatList(pd.loreCategories, parsed.loreCategories);
            mergeCatList(pd.qnaCategories, parsed.qnaCategories);
            mergeCatList(pd.siteCategories, parsed.siteCategories);
            mergeCatList(pd.siteStatusTags, parsed.siteStatusTags);
            if (Array.isArray(parsed.gachaGenres)) { if (!Array.isArray(pd.gachaGenres)) pd.gachaGenres = []; mergeCatList(pd.gachaGenres, parsed.gachaGenres); }
            if (Array.isArray(parsed.gachaMoods)) { if (!Array.isArray(pd.gachaMoods)) pd.gachaMoods = []; mergeCatList(pd.gachaMoods, parsed.gachaMoods); }

            if (Array.isArray(parsed.rpQnaSets)) {
              const r = mergeById(pd.rpQnaSets, parsed.rpQnaSets);
              pd.rpQnaSets = r.arr;
              parsed.rpQnaSets.forEach((item) => {
                const v = String(item?.category || '').trim();
                if (v && v !== '전체' && v !== '미분류' && !pd.qnaCategories.includes(v)) pd.qnaCategories.push(v);
              });
              summary.push(`질답 세트 ${r.added + r.updated}건`);
            }
            if (Array.isArray(parsed.siteList)) {
              const r = mergeById(pd.siteList, parsed.siteList);
              pd.siteList = r.arr;
              parsed.siteList.forEach((item) => {
                const v = String(item?.category || '').trim();
                if (v && v !== '전체' && v !== '미분류' && !pd.siteCategories.includes(v)) pd.siteCategories.push(v);
              });
              summary.push(`사이트 ${r.added + r.updated}건`);
            }
            if (Array.isArray(parsed.statusPresets) && parsed.statusPresets.length > 0) {
              if (!Array.isArray(pd.statusPresets)) pd.statusPresets = [];
              const r = mergeById(pd.statusPresets, parsed.statusPresets);
              pd.statusPresets = r.arr;
              summary.push(`상태창 프리셋 ${r.added + r.updated}건`);
            }
            if (Array.isArray(parsed.cleanerRules) && parsed.cleanerRules.length > 0) {
              if (!Array.isArray(pd.cleanerRules)) pd.cleanerRules = [];
              const r = mergeById(pd.cleanerRules, parsed.cleanerRules);
              pd.cleanerRules = r.arr;
              summary.push(`클리너 규칙 ${r.added + r.updated}건`);
            }
            if (Array.isArray(parsed.cleanerSymbols)) {
              pd.cleanerSymbols = parsed.cleanerSymbols
                .filter((s) => s && typeof s.symbol === 'string' && s.symbol.trim())
                .map((s) => ({ symbol: s.symbol.trim(), enabled: Boolean(s.enabled) }));
              summary.push(`클리너 기호 ${pd.cleanerSymbols.length}개`);
            }
            if (typeof parsed.imgStyle === 'string') pd.imgStyle = parsed.imgStyle;
            if (typeof parsed.imgSuffix === 'string') pd.imgSuffix = parsed.imgSuffix;
            if (typeof parsed.imgAutoTail === 'boolean') pd.imgAutoTail = parsed.imgAutoTail;
            if (typeof parsed.pixaiStyle === 'string') pd.pixaiStyle = parsed.pixaiStyle;
            if (typeof parsed.pixaiNegative === 'string') pd.pixaiNegative = parsed.pixaiNegative;
            if (typeof parsed.naiStyle === 'string') pd.naiStyle = parsed.naiStyle;
            if (typeof parsed.naiUc === 'string') pd.naiUc = parsed.naiUc;
            B.saveState(false, 'immediate');
            window.dispatchEvent(new CustomEvent('studio-archive-updated'));
            if (typeof onDone === 'function') onDone();
            B.showToast(`가져오기 완료! (${summary.join(' · ')})`, 'success');
          } catch (err) {
            B.showToast(`가져오기 실패: ${err.message}`, 'error');
          }
        });
        input.click();
      }
    };
  }

  const FENCE = '\x60\x60\x60';

  const DEFAULT_APPEND_FIELDS = ['distance', 'goal'];
  const DEFAULT_STANDALONE_FIELDS = ['outfit', 'distance', 'emotion', 'goal'];

  /* 이모지 + 2글자 미니라벨 + 앵챗 오해 방지용 슬롯 힌트 */
  const CHAR_FIELD_GROUPS = [
    {
      group: '기본',
      items: [
        { id: 'outfit', label: '👔복장', hint: '복장·상태', uiLabel: '👔복장·상태', topLine: false },
        { id: 'distance', label: '📍거리', hint: '유저와 위치', uiLabel: '📍거리·위치', topLine: false },
        { id: 'emotion', label: '🎭태도', hint: '겉감정·태도', uiLabel: '🎭감정·태도', topLine: true },
        { id: 'goal', label: '🎯목표', hint: '직후 목표', uiLabel: '🎯직후 목표', topLine: false }
      ]
    },
    {
      group: '로맨스',
      items: [
        { id: 'mind', label: '💭본심', hint: '속마음', uiLabel: '💭본심(1줄)', topLine: true },
        { id: 'affection', label: '❤️호감', hint: '호감·신뢰', uiLabel: '❤️호감·신뢰', topLine: true },
        { id: 'gaze', label: '👀시선', hint: '시선·표정', uiLabel: '👀시선·표정', topLine: false },
        { id: 'touch', label: '🤝접촉', hint: '이번 스킨십·없음', uiLabel: '🤝이번 접촉', topLine: false }
      ]
    },
    {
      group: '스릴러',
      items: [
        { id: 'alert', label: '🛡️경계', hint: '경계·의심', uiLabel: '🛡️경계·의심', topLine: false },
        { id: 'hidden', label: '🕵️의도', hint: '숨긴 의도·없음', uiLabel: '🕵️숨긴 의도', topLine: false },
        { id: 'clueItem', label: '🔎단서', hint: '소지품·단서', uiLabel: '🔎소지·단서', topLine: false },
        { id: 'injury', label: '🩹체력', hint: '부상·상태', uiLabel: '🩹부상·체력', topLine: false }
      ]
    },
    {
      group: '다인챗',
      items: [
        { id: 'chemi', label: '🔗케미', hint: '타인물과 반응·없음', uiLabel: '🔗케미·반응', topLine: false },
        { id: 'rivalry', label: '⚡견제', hint: '견제 대상·없음', uiLabel: '⚡신경전', topLine: false }
      ]
    }
  ];

  const ALL_CHAR_FIELDS = CHAR_FIELD_GROUPS.flatMap((g) => g.items);

  /* 카테고리별 추가 블록 (순수 [제목] + 괄호 힌트 통일로 원문 복붙·제목 변질 차단) */
  const EXTRA_BLOCK_GROUPS = [
    {
      group: '기본·서사',
      items: [
        {
          id: 'atmosphere',
          label: '🎬 현장 기류',
          desc: '현재 분위기·긴장도·핵심 상황 1줄',
          build: () => '[🎬 현장 기류] (현재 분위기·긴장도·핵심 상황을 1줄 30자 이내 단문으로 작성)'
        },
        {
          id: 'mindContrast',
          label: '💭 속마음 대비',
          desc: '겉태도와 본심이 다른 캐릭터만 대비',
          build: (cfg) => `[💭 속마음 대비] (${[cfg.optExcludeUser ? '유저 제외' : '', cfg.optSceneOnly ? '현재 장면 중' : '', '겉속 다른 인물만'].filter(Boolean).join('·')}) 이름: (겉태도) vs (본심) / 없으면 '없음'`
        },
        {
          id: 'clueThreat',
          label: '🔎 단서·위협',
          desc: '실제 대화에 드러난 미해결 위험·떡밥',
          build: () => "[🔎 단서·위협] (대화 속 미해결 위험·떡밥 1줄 / 창작X·없으면 '없음')"
        },
        {
          id: 'promise',
          label: '📌 남은 약속',
          desc: '현재 유효한 약속·일정·조건',
          build: () => "[📌 남은 약속] (유효한 약속·일정·조건 단문 / 완료·파기 제외·없으면 '없음')"
        },
        {
          id: 'offscreen',
          label: '📡 화면 밖 동향',
          desc: '미등장 기존 주요 캐릭터 움직임 (창작 금지)',
          build: () => "[📡 화면 밖] (미등장 기존 주요 캐릭터 동향 1줄 / 전원 동석·변동 없으면 '없음', 제3자·배경 창작X)"
        }
      ]
    },
    {
      group: '로맨스',
      items: [
        {
          id: 'swallowed',
          label: '🙊 삼킨 한마디',
          desc: '입 밖으로 꺼내려다 끝내 삼킨 대사 1줄',
          build: (cfg) => `[🙊 삼킨 한마디] (${cfg.optExcludeUser ? '유저 제외·' : ''}핵심 1인) 이름: "(꺼내려다 삼킨 짧은 대사)" / 없으면 '없음'`
        },
        {
          id: 'patience',
          label: '🌡️ 이성·인내',
          desc: '질투·소유욕·분노 속 이성 잔량(%)',
          build: (cfg) => `[🌡️ 이성·인내] (${[cfg.optExcludeUser ? '유저 제외' : '', cfg.optSceneOnly ? '현재 장면만' : ''].filter(Boolean).join('·') || '인물별'}·직전 수치 이어가고 계기 없으면 유지) 이름: (잔량%) (짧은 상태)`
        },
        {
          id: 'intimacyLine',
          label: '🫶 스킨십 진도',
          desc: '실제 진행된 접촉과 아직 거부·불가한 행동 (계기 없으면 직전 유지)',
          build: (cfg) => `[🫶 스킨십 진도] (${cfg.optExcludeUser ? '유저 제외·' : ''}실제 접촉과 아직 거부·불가한 행동 병기·계기 없으면 직전 유지) 이름: (실제 접촉 / 거부·불가)`
        }
      ]
    },
    {
      group: '꿀잼·연출',
      items: [
        {
          id: 'witness',
          label: '🍿 현장 목격자',
          desc: '우연히 지켜본 주변 제3자의 속마음 1줄',
          build: () => "[🍿 목격자] (우연히 본 주변 제3자 속마음 1줄 / 주변인 없으면 '없음'·본편 개입X)"
        },
        {
          id: 'viewer',
          label: '📺 시청자 베댓',
          desc: '드라마로 보는 익명 시청자 실시간 댓글 1줄',
          build: () => '[📺 시청자 베댓] (이 장면을 드라마로 보는 시청자 댓글 1줄 / 본편 개입·스포X)'
        },
        {
          id: 'aiCookie',
          label: '🍪 AI 한마디',
          desc: 'AI의 위트 있는 엔딩 쿠키 코멘트 1줄',
          build: () => '[🍪 AI 한마디] (위트 있는 한 줄 평 / 진지·무거운 장면에선 개그 금지·여운으로)'
        },
        {
          id: 'hiddenAch',
          label: '🏆 히든 업적',
          desc: '결정적·웃긴 상황일 때만 도전과제 팝업',
          build: () => "[🏆 히든 업적] (큰 사건·웃긴 상황·전환점일 때만 [업적명] 1줄 / 평범한 턴엔 반드시 '없음')"
        },
        {
          id: 'anonBoard',
          label: '📱 익명 게시판',
          desc: '사내·학교 커뮤니티 소문/반응 1줄',
          build: () => "[📱 익명 게시판] (소문날 사건일 때만 익명 글 1줄 / 미해당은 '없음'·본편 개입X)"
        },
        {
          id: 'nextHint',
          label: '🧭 다음 행동 힌트',
          desc: '유저가 고를 만한 다음 반응 3가지 힌트',
          build: () => '[🧭 다음 행동 힌트] (유저 다음 반응 3택·각 10자·강요X) 1. (선택1) / 2. (선택2) / 3. (선택3)'
        }
      ]
    },
    {
      group: '디테일',
      items: [
        {
          id: 'keyProps',
          label: '🎒 핵심 소품',
          desc: '현재 손에 쥔 물건·옷 흔적 기억 유지',
          build: () => "[🎒 핵심 소품] (소지 중이거나 장면상 중요한 물건·흔적 단문 / 없으면 '없음')"
        },
        {
          id: 'dday',
          label: '⏳ 남은 시간·D-Day',
          desc: '계약 기한·일정·제한시간 추적',
          build: () => "[⏳ 남은 시간] (유효한 기한·D-Day·제한시간 1줄 / 없으면 '없음')"
        },
        {
          id: 'bgm',
          label: '🎵 현재 BGM',
          desc: '장면 분위기에 맞는 사운드·음악 무드',
          build: () => '[🎵 현재 BGM] (지금 장면 분위기에 어울리는 사운드·음악 무드 1줄)'
        }
      ]
    }
  ];
  const ALL_EXTRA_BLOCKS = EXTRA_BLOCK_GROUPS.flatMap((g) => g.items);

  /* 재검수 완료된 원클릭 OOC 프리셋 9종 (교정 3대장: 시점·캐붕·분량 완비) */
  const OOC_PRESETS = [
    {
      id: 'no-godmod',
      label: '유저 사칭 금지',
      text: '유저의 대사·행동·내면·감정을 임의로 대신 서술하지 말고, 유저의 반응과 선택은 유저 턴으로 남겨둘 것'
    },
    {
      id: 'fix-pov',
      label: '시점 교정 (3인칭 · 나→이름)',
      text: "전지적 3인칭 시점으로 서술할 것. '나'를 유저 이름으로 바꿀 것"
    },
    {
      id: 'fix-ooc-char',
      label: '캐릭터 성격·캐붕 교정',
      text: '캐릭터가 일반 AI처럼 지나치게 순종·다정해지거나 설정과 어긋나게 과장되는 캐붕을 중단하고, 제작자 원본 설정의 고유 성격·가치관·어조·행동 방식을 정확히 복구할 것(단, 지금까지 쌓인 관계 변화와 서사는 유지)'
    },
    {
      id: 'fix-length',
      label: '답변 분량·묘사 밀도 복구',
      text: '갑작스러운 요약·단답화를 중단하고, 현재 장면의 대사·행동·분위기·감정선 묘사가 살아 있는 이전 수준의 풍성한 답변 분량과 서사 밀도로 복구할 것(억지 전개 점프 금지)'
    },
    {
      id: 'keep-tone',
      label: '말투·호칭 이탈 방지',
      text: '캐릭터가 유저를 부르는 최신 호칭과 말투(존댓말·반말·어미)를 임의로 바꾸지 말고 일관되게 유지할 것(직전 턴에 어긋났다면 기존 관계·유저노트 기준으로 즉시 복구)'
    },
    {
      id: 'slow-pace',
      label: '전개 속도 조절 (천천히)',
      conflictsWith: 'scene-shift',
      text: '상황을 급하게 결론 내거나 시간을 임의로 건너뛰지 말고, 현재 장면의 호흡과 상호작용을 천천히 세밀하게 이어갈 것'
    },
    {
      id: 'no-cliche',
      label: '클리셰·반복 문구 억제',
      text: '최근 여러 턴에 걸쳐 나온 표현·비유·행동 묘사를 기계적으로 반복하지 말고 상황에 맞는 자연스럽고 새로운 묘사로 서술할 것'
    },
    {
      id: 'inner-mind',
      label: '심리·감정선 묘사 강화',
      text: '겉으로 드러나는 대사·행동뿐 아니라 캐릭터(유저 제외)의 속마음, 미세한 시선·긴장감·감정 변화를 입체적으로 묘사할 것'
    },
    {
      id: 'scene-shift',
      label: '장면 전환 (다음 상황으로)',
      conflictsWith: 'slow-pace',
      text: '현재 대화를 자연스럽게 마무리하고 다음 시간대나 장소로 장면을 부드럽게 전환할 것(단, 유저의 중요한 결정·이동은 임의로 생략하지 말 것)'
    }
  ];

  const OOC_FOOTER = '지금까지의 사건·감정선은 유지하되, 별도의 OOC 확인 답변 없이 위 규칙을 반영해 즉시 롤플레잉을 이어갈 것.';

  let activeSubTab = 'status';
  let drawerFilterCat = '전체';
  let drawerSearchQuery = '';
  let editingDrawerId = null;
  let spFilterGroup = '전체';
  let spSearchQuery = '';
  let editingSpId = null;
  let drawerSelectMode = false;
  let drawerSortMode = false;
  const selectedDrawerIds = new Set();
  let spSelectMode = false;
  let spSortMode = false;
  const selectedSpIds = new Set();
  let rootEl = null;

  /* ---------- Scoped Styles ---------- */
  function injectStyles() {
    if (document.getElementById('tab-persona-styles')) return;
    const style = document.createElement('style');
    style.id = 'tab-persona-styles';
    style.textContent = `
      .ps-subpanel { width: 100%; }
      .ps-subtabs {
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
      .ps-subtab-btn {
        border: 1px solid transparent;
        background: transparent;
        color: var(--text-sub);
        padding: 7px 13px;
        border-radius: 9px;
        font-size: 13px;
        font-weight: 700;
      }
      .ps-subtab-btn:hover { background: var(--surface-hover); color: var(--text); }
      .ps-subtab-btn.active {
        background: var(--primary-soft);
        border-color: var(--primary-border);
        color: var(--primary);
      }
      .ps-grid-2 {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 14px;
        align-items: start;
        width: 100%;
      }
      .ps-grid-2 > * { min-width: 0; }
      .ps-chip-row {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
        align-items: center;
      }
      .ps-mode-switch {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 8px;
        margin-bottom: 10px;
      }
      .ps-mode-btn {
        padding: 9px 10px;
        font-size: 12.5px;
        font-weight: 700;
        border: 1.5px solid var(--border);
        background: var(--surface-sub);
        color: var(--text-sub);
        border-radius: 10px;
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
        text-align: left;
        white-space: normal;
      }
      .ps-mode-btn small {
        font-size: 11px;
        font-weight: 500;
        color: var(--text-muted);
      }
      .ps-mode-btn.active {
        background: var(--primary-soft);
        border-color: var(--primary);
        color: var(--primary);
      }
      .ps-mode-btn.active small { color: var(--primary); opacity: 0.85; }
      .ps-layout-toggle {
        display: inline-flex;
        border: 1px solid var(--border);
        border-radius: 8px;
        overflow: hidden;
        background: var(--surface-sub);
      }
      .ps-layout-btn {
        border: none;
        border-radius: 0;
        background: transparent;
        padding: 4px 10px;
        font-size: 12px;
        font-weight: 700;
        color: var(--text-sub);
      }
      .ps-layout-btn.active {
        background: var(--primary);
        color: var(--primary-contrast, #fff);
      }
      .ps-pill-check {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 10px;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface-sub);
        cursor: pointer;
        font-size: 12px;
        font-weight: 600;
        user-select: none;
        transition: border-color 0.12s, background 0.12s, color 0.12s;
      }
      .ps-pill-check:hover { background: var(--surface-hover); }
      .ps-pill-check.checked {
        background: var(--primary-soft);
        border-color: var(--primary-border);
        color: var(--primary);
      }
      .ps-pill-check input { width: auto; margin: 0; accent-color: var(--primary); }
      .ps-chip-group {
        display: flex;
        flex-direction: column;
        gap: 7px;
        padding: 9px 11px;
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--surface-sub);
      }
      .ps-chip-group-row {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      .ps-chip-group-label {
        font-size: 11px;
        font-weight: 800;
        color: var(--text-muted);
        min-width: 54px;
      }
      .ps-check-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
        gap: 7px;
      }
      .ps-check-item {
        display: flex;
        align-items: center;
        gap: 7px;
        padding: 7px 10px;
        border: 1px solid var(--border);
        border-radius: 8px;
        background: var(--surface-sub);
        cursor: pointer;
        font-size: 12.5px;
        font-weight: 600;
        user-select: none;
        transition: border-color 0.12s, background 0.12s;
      }
      .ps-check-item:hover { background: var(--surface-hover); }
      .ps-check-item.checked {
        background: var(--primary-soft);
        border-color: var(--primary-border);
        color: var(--primary);
      }
      .ps-check-item input { width: auto; margin: 0; accent-color: var(--primary); }
      .ps-warn-note {
        font-size: 12px;
        font-weight: 600;
        color: var(--warn);
        background: var(--warn-soft);
        border: 1px solid var(--warn-border);
        border-radius: 8px;
        padding: 7px 10px;
        margin-bottom: 8px;
      }
      .ps-slot-list {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 10px;
      }
      .ps-slot-card, .ps-lore-card, .ps-ooc-saved-item {
        border: 1px solid var(--border);
        border-radius: 10px;
        background: var(--surface-sub);
        padding: 11px 12px;
      }
      .ps-slot-head, .ps-lore-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
        margin-bottom: 6px;
      }
      .ps-slot-body, .ps-lore-body {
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
      .ps-lore-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(310px, 1fr));
        gap: 10px;
        margin-top: 12px;
      }
      .ps-lore-grid .ps-lore-card {
        display: flex;
        flex-direction: column;
      }
      .ps-lore-grid .ps-lore-card .action-row {
        margin-top: auto !important;
        padding-top: 8px;
      }
      .ps-lore-card.starred {
        border-color: var(--warn-border);
        background: var(--warn-soft);
      }
      .ps-lore-card.selectable { cursor: pointer; }
      .ps-lore-card.selected {
        border-color: var(--primary);
        background: var(--primary-soft);
        box-shadow: 0 0 0 1.5px var(--primary-border);
      }
      .ps-bulk-bar {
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
      .ps-bulk-group {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        flex-wrap: wrap;
      }
      .ps-bulk-bar select {
        width: auto;
        min-width: 115px;
        padding: 4px 8px;
        font-size: 12px;
        height: 28px;
      }
      .ps-card-chk {
        width: 16px;
        height: 16px;
        margin: 0;
        accent-color: var(--primary);
        cursor: pointer;
        flex-shrink: 0;
      }
      .ps-keywords {
        font-size: 11.5px;
        color: var(--primary);
        font-weight: 600;
        margin-bottom: 6px;
      }
      .ps-empty {
        text-align: center;
        color: var(--text-muted);
        padding: 24px 12px;
        font-size: 13px;
        border: 1px dashed var(--border-strong);
        border-radius: 10px;
      }
      .ps-cat-chip {
        display: inline-flex;
        align-items: center;
        border: 1px solid var(--border);
        border-radius: 999px;
        background: var(--surface-sub);
        overflow: hidden;
        transition: border-color 0.12s, background 0.12s;
      }
      .ps-cat-chip.active {
        background: var(--primary);
        border-color: var(--primary);
      }
      .ps-cat-chip-btn {
        border: none;
        background: transparent;
        padding: 3px 6px 3px 9px;
        font-size: 12px;
        font-weight: 700;
        color: var(--text-sub);
        border-radius: 0;
      }
      .ps-cat-chip-btn:hover { background: var(--surface-hover); }
      .ps-cat-chip.active .ps-cat-chip-btn {
        color: var(--primary-contrast, #fff);
      }
      .ps-cat-chip.active .ps-cat-chip-btn:hover { background: transparent; opacity: 0.92; }
      .ps-cat-chip-del {
        border: none;
        background: transparent;
        padding: 3px 7px 3px 3px;
        font-size: 11px;
        font-weight: 700;
        color: var(--text-muted);
        border-radius: 0;
      }
      .ps-cat-chip-del:hover { color: var(--danger); background: transparent; }
      .ps-cat-chip.active .ps-cat-chip-del {
        color: var(--primary-contrast, #fff);
        opacity: 0.85;
      }
      .ps-cat-chip.active .ps-cat-chip-del:hover { opacity: 1; color: #fecaca; }
      .ps-cat-add {
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .ps-cat-add input {
        width: 116px;
        padding: 4px 9px;
        font-size: 12px;
        border-radius: 999px;
      }
      @media (max-width: 1024px) {
        .ps-grid-2 { grid-template-columns: 1fr; }
      }
      @media (max-width: 560px) {
        .ps-mode-switch { grid-template-columns: 1fr; }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Data Helpers ---------- */
  function estimateTokens(text) {
    if (!text) return 0;
    const ko = (text.match(/[가-힣]/g) || []).length;
    const rest = text.length - ko;
    return Math.ceil(ko * 1.15 + rest * 0.35);
  }

  function arraysEqualUnordered(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    const setB = new Set(b);
    return a.every((v) => setB.has(v));
  }

  function createDefaultStatusConfig(mode = 'append') {
    return {
      mode,
      layout: mode === 'standalone' ? 'two-line' : 'one-line',
      position: 'bottom',
      wrapCode: false,
      spaceTime: ['date', 'time', 'place'],
      charFields: mode === 'standalone' ? [...DEFAULT_STANDALONE_FIELDS] : [...DEFAULT_APPEND_FIELDS],
      customCharField: '',
      extraBlocks: ['atmosphere'],
      customExtraBlock: '',
      optExcludeUser: true,
      optSceneOnly: true,
      optConcise: true
    };
  }

  function ensureWorkPluginData() {
    const work = B.getActiveWork();
    if (!work.pluginData || typeof work.pluginData !== 'object') {
      work.pluginData = {};
    }
    if (!work.pluginData.persona) {
      work.pluginData.persona = {
        master: '',
        targetChars: 500,
        mode: 'ko-bullet',
        output: '',
        slots: []
      };
    }
    const sb = work.pluginData.statusBuilder;
    if (!sb || typeof sb !== 'object' || typeof sb.mode !== 'string' || !Array.isArray(sb.charFields)) {
      work.pluginData.statusBuilder = createDefaultStatusConfig('append');
    } else {
      if (sb.charFields.includes('allow')) {
        sb.charFields = sb.charFields.filter((id) => id !== 'allow');
      }
      if (sb.layout !== 'one-line' && sb.layout !== 'two-line') {
        sb.layout = sb.charFields.length >= 5 ? 'two-line' : 'one-line';
      }
      if (!Array.isArray(sb.spaceTime)) sb.spaceTime = ['date', 'time', 'place'];
      if (!Array.isArray(sb.extraBlocks)) sb.extraBlocks = ['atmosphere'];
      if (typeof sb.customCharField !== 'string') sb.customCharField = '';
      if (typeof sb.customExtraBlock !== 'string') sb.customExtraBlock = '';
      if (typeof sb.optExcludeUser !== 'boolean') sb.optExcludeUser = true;
      if (typeof sb.optSceneOnly !== 'boolean') sb.optSceneOnly = true;
      if (typeof sb.optConcise !== 'boolean') sb.optConcise = true;
      if (typeof sb.wrapCode !== 'boolean') sb.wrapCode = false;
      if (sb.position !== 'top' && sb.position !== 'bottom') sb.position = 'bottom';
    }
    if (!Array.isArray(work.pluginData.lorebook)) {
      work.pluginData.lorebook = [];
    }
    return work.pluginData;
  }

  function ensureGlobalStatusPresets() {
    const st = B.getState();
    if (!st.pluginData || typeof st.pluginData !== 'object') st.pluginData = {};
    if (!Array.isArray(st.pluginData.statusPresets)) st.pluginData.statusPresets = [];
    return st.pluginData.statusPresets;
  }

  /* ---------- Prompt Builders ---------- */
  function buildPersonaPrompt(masterText, targetChars, mode) {
    const safeMax = Math.max(120, Math.round(targetChars * 0.94));
    let styleRule = '';
    if (mode === 'en-compact') {
      styleRule = [
        '1. 출력 언어: 간결하고 자연스러운 영어(English)로 번역·압축하세요.',
        `2. 분량: 공백 포함 최대 ${targetChars}자 이내(권장 ${safeMax}자 이하)로 맞추세요.`,
        '3. 형식: AI 롤플레이 프로필에 바로 넣기 좋은 짧은 키워드/개조식 줄바꿈 구조로 작성하고 마크다운(*, **, #)과 불릿 기호를 쓰지 마세요.',
        '4. 원문에 없는 설정을 창작하지 말고 이름, 외형, 성격, 말투, 핵심 배경, 특징을 우선 보존하세요.'
      ].join('\n');
    } else if (mode === 'ko-prose') {
      styleRule = [
        '1. 출력 언어: 자연스러운 한국어 서술형 문장으로 압축하세요.',
        `2. 분량: 공백 포함 절대 ${targetChars}자를 넘기지 마세요(권장 ${safeMax}자 이하).`,
        '3. 형식: 마크다운 기호(*, **, #, -, •, 백틱)를 쓰지 말고 읽기 편한 짧은 문단으로 정리하세요.',
        '4. 원문에 없는 내용을 지어내지 말고 캐릭터/유저의 핵심 매력, 외형, 성격, 배경을 자연스럽게 녹이세요.'
      ].join('\n');
    } else {
      styleRule = [
        '1. 출력 언어: 한국어 개조식(명사형 종결, 짧은 줄바꿈)으로 압축하세요.',
        `2. 분량: 공백 포함 절대 ${targetChars}자를 넘기지 마세요(권장 ${safeMax}자 이하).`,
        '3. 형식: 마크다운·불릿 기호(*, **, #, -, •, 백틱)와 줄 끝 마침표(.)를 쓰지 마세요. (예: 외형: 흑발, 차분한 인상)',
        '4. 없는 설정을 날조하지 말고 이름·나이·외형·성격·말투·배경·취향·특징 순으로 핵심 정보만 밀도 있게 남기세요.'
      ].join('\n');
    }

    return `당신은 AI 캐릭터 챗(롤플레이) 페르소나 프로필 압축 전문가입니다.
아래 [마스터 페르소나]를 지정된 조건에 맞춰 바로 복붙할 수 있는 완성본으로 변환하세요. 인사말이나 설명 없이 결과 본문만 출력하세요.

[변환 조건]
${styleRule}

=== [마스터 페르소나] ===
${masterText.trim()}`;
  }

  function buildSpaceTimeLine(stArr) {
    const hasDate = stArr.includes('date');
    const hasTime = stArr.includes('time');
    const hasPlace = stArr.includes('place');
    const count = Number(hasDate) + Number(hasTime) + Number(hasPlace);
    if (count === 0) return '';
    if (count === 3) return '[🕰️ 시공간] (날짜·직전 이어 표기·점프X / 시각·흐름 반영 / 장소)';
    if (count === 1) {
      if (hasTime) return '[🕰️ 시각] (현재 시각·흐름 반영)';
      if (hasDate) return '[🕰️ 날짜] (날짜·직전 이어 표기·점프X)';
      return '[📍 장소] (현재 장소)';
    }
    const parts = [];
    if (hasDate) parts.push('날짜·직전 이어 표기·점프X');
    if (hasTime) parts.push('시각·흐름 반영');
    if (hasPlace) parts.push('장소');
    return `[🕰️ 시공간] (${parts.join(' / ')})`;
  }

  function getStatusBlockStats(cfg) {
    const hasSpaceTime = (cfg.spaceTime || []).length > 0;
    const customCharCount = (cfg.customCharField || '').split(',').map((s) => s.trim()).filter(Boolean).length;
    const hasCharBlock = (cfg.charFields || []).length > 0 || customCharCount > 0;
    const extraCount = (cfg.extraBlocks || []).length;
    const customExtraCount = (cfg.customExtraBlock || '').split('\n').map((l) => l.trim()).filter(Boolean).length;
    const totalBlocks = (hasSpaceTime ? 1 : 0) + (hasCharBlock ? 1 : 0) + extraCount + customExtraCount;
    const dupMind = (cfg.charFields || []).includes('mind') && (cfg.extraBlocks || []).includes('mindContrast');
    const dupMulti = (cfg.charFields || []).includes('chemi') && (cfg.charFields || []).includes('rivalry');
    return { totalBlocks, dupMind, dupMulti };
  }

  function buildStatusInstruction(cfg) {
    const lines = [];

    // 1. 시공간
    const stLine = buildSpaceTimeLine(cfg.spaceTime || []);
    if (stLine) lines.push(stLine);

    // 2. 현장 기류 (항상 인물 위 배치)
    const extras = cfg.extraBlocks || [];
    if (extras.includes('atmosphere')) {
      lines.push('[🎬 현장 기류] (현재 분위기·긴장도·핵심 상황을 1줄 30자 이내 단문으로 작성)');
    }

    // 3. 인물 동향 / 인물 상태 (이모지+2글자 라벨고정 · 항목별 힌트 · 1줄형 / 2줄 카드형 스마트 분할)
    const selectedFieldObjs = ALL_CHAR_FIELDS.filter((f) => (cfg.charFields || []).includes(f.id));
    const customCharEntries = (cfg.customCharField || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => ({ label: s, hint: '내용', topLine: false }));

    const allCharEntries = [
      ...selectedFieldObjs.map((f) => ({ label: f.label, hint: f.hint || '내용', topLine: f.topLine })),
      ...customCharEntries
    ];

    const fmtEntry = (e) => `${e.label}: (${e.hint})`;

    if (allCharEntries.length > 0) {
      const charTitle = cfg.mode === 'standalone'
        ? `[👤 인물 상태 · ${cfg.optConcise ? '라벨고정·각 12자' : '라벨고정'}]`
        : `[🎯 인물 동향 · ${cfg.optConcise ? '라벨고정·각 12자' : '라벨고정'}]`;

      const scopeParts = [];
      if (cfg.optExcludeUser) scopeParts.push('유저 제외');
      if (cfg.optSceneOnly) scopeParts.push('현재 장면 인물만');
      scopeParts.push(cfg.layout === 'two-line' ? '1인 2줄 카드' : '1인 1줄');
      const scopeHint = `(${scopeParts.join(', ')})`;

      if (cfg.layout === 'two-line') {
        let topItems = allCharEntries.filter((e) => e.topLine);
        let botItems = allCharEntries.filter((e) => !e.topLine);
        // 윗줄 지정 항목이 0개인데 전체 4개 이상이면 자동 반반 분할 (아랫줄 쏠림 방지)
        if (topItems.length === 0 && allCharEntries.length >= 4) {
          const half = Math.ceil(allCharEntries.length / 2);
          topItems = allCharEntries.slice(0, half);
          botItems = allCharEntries.slice(half);
        }
        const topStr = topItems.length > 0
          ? ` (${topItems.map(fmtEntry).join(' / ')})`
          : '';
        if (botItems.length > 0) {
          lines.push(`${charTitle} ${scopeHint}\n▸ 이름${topStr}\n  ${botItems.map(fmtEntry).join(' / ')}`);
        } else {
          lines.push(`${charTitle} ${scopeHint}\n▸ 이름${topStr}`);
        }
      } else {
        const formatted = allCharEntries.map(fmtEntry).join(' / ');
        lines.push(`${charTitle} ${scopeHint}\n이름 | ${formatted}`);
      }
    }

    // 4. 나머지 추가 블록 (초압축 제목 박제 + 조건부 '없음' 표기)
    ALL_EXTRA_BLOCKS.forEach((b) => {
      if (b.id === 'atmosphere') return;
      if (extras.includes(b.id)) {
        lines.push(b.build(cfg));
      }
    });

    // 5. 직접 추가한 자유 블록
    const customLines = (cfg.customExtraBlock || '')
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    customLines.forEach((l) => lines.push(l));

    if (lines.length === 0) {
      return '(표시할 상태창 항목을 하나 이상 선택해 주세요)';
    }

    // 초압축 고밀도 OOC 머리말 (긍정 분량 지시·괄호 설명 출력 방지·연출 블록 예외 처리)
    const creativeIds = ['swallowed', 'witness', 'viewer', 'aiCookie', 'hiddenAch', 'anonBoard', 'nextHint', 'bgm'];
    const hasCreativeBlock = extras.some((id) => creativeIds.includes(id));

    const rules = ['본문을 먼저 충분히 쓰고 상태창은 짧게 유지'];
    rules.push(cfg.optConcise ? '실제 대화 기준 단문 갱신' : '실제 대화 기준 갱신');
    rules.push('괄호 안은 작성 설명(출력X)');
    if (allCharEntries.length > 0) {
      rules.push(`'${allCharEntries[0].label}: 내용'처럼 라벨·콜론 생략 금지`);
    }
    rules.push(hasCreativeBlock ? "사건·사실 창작X(연출 블록 예외), 미해당은 '없음'" : "사건·사실 창작X, 미해당은 '없음'");
    if (cfg.wrapCode) {
      rules.push('코드블록으로 감싸 출력');
    }

    let headLead = '';
    if (cfg.mode === 'standalone') {
      const posText = cfg.position === 'top' ? '최상단' : '최하단';
      headLead = `답변 ${posText}에 아래 상태창만 매 턴 출력(이전 상태창 있으면 교체·중복X).`;
    } else if (cfg.position === 'top') {
      headLead = '제작자 원본 상태창은 삭제·생략 없이 그대로 유지하고, 그 맨 위에 아래 추가 블록만 덧붙여 매 턴 출력(이전 추가분만 갱신·중복X).';
    } else {
      headLead = '제작자 원본 상태창은 삭제·생략 없이 먼저 그대로 출력하고, 그 맨 아래에 아래 추가 블록만 덧붙여 매 턴 출력(이전 추가분만 갱신·중복X).';
    }

    const header = `[OOC: ${headLead} ${rules.join(', ')}. 확인 답 없이 즉시 진행.`;

    if (cfg.wrapCode) {
      return `${header}\n${FENCE}\n${lines.join('\n')}\n${FENCE}]`;
    }
    return `${header}\n${lines.join('\n')}]`;
  }

  /* ---------- Extra Global Helpers ---------- */
  function ensureSharedPersonas() {
    return ensureGlobalArchiveContainers().sharedPersonas;
  }

  function ensureSharedPersonaGroups() {
    return ensureGlobalArchiveContainers().sharedPersonaGroups;
  }

  function ensureOocDrawer() {
    return ensureGlobalArchiveContainers().oocDrawer;
  }

  function ensureOocDrawerCats() {
    return ensureGlobalArchiveContainers().oocDrawerCats;
  }

  function populateCategorySelect(selectEl, cats, selectedValue = '') {
    if (!selectEl) return;
    const opts = [...cats];
    if (!opts.includes('미분류')) opts.push('미분류');
    if (selectedValue && !opts.includes(selectedValue)) opts.unshift(selectedValue);
    selectEl.innerHTML = opts.map((c) => `<option value="${B.escapeHtml(c)}">${B.escapeHtml(c)}</option>`).join('');
    selectEl.value = selectedValue && opts.includes(selectedValue) ? selectedValue : opts[0];
  }

  /* ---------- Rendering ---------- */
  function renderSkeleton(panelEl) {
    rootEl = panelEl;
    panelEl.innerHTML = `
      <!-- Sub-navigation (5개 탭 분리: 상태창 1번 -> 즉석 OOC 2번 -> 프롬프트·양식 서랍 -> 공용 페르소나 -> 작품별 변환) -->
      <div class="ps-subtabs">
        <button type="button" class="ps-subtab-btn active" data-ps-subtab="status">📊 상태창</button>
        <button type="button" class="ps-subtab-btn" data-ps-subtab="ooc">🚑 즉석 OOC</button>
        <button type="button" class="ps-subtab-btn" data-ps-subtab="drawer">🧰 프롬프트·양식 서랍</button>
        <button type="button" class="ps-subtab-btn" data-ps-subtab="shared">🪪 공용 페르소나</button>
        <button type="button" class="ps-subtab-btn" data-ps-subtab="persona">✂️ 작품별 변환</button>
      </div>

      <!-- Sub-tab 1 (Default): Custom Status Bar Builder (PC: Left Options / Right Preview & Presets) -->
      <div id="psPanel-status" class="ps-subpanel">
        <div class="ps-grid-2">
          <!-- Left: Status Options -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">STATUS</span>
                <div>
                  <h2 class="step-title">커스텀 상태창 조립기</h2>
                  <p class="step-desc">초압축 머리말 + 이모지·2글자 라벨고정으로 턴이 쌓여도 흔들리지 않는 상태창을 조립합니다.</p>
                </div>
              </div>
            </div>

            <div class="ps-mode-switch">
              <button type="button" class="ps-mode-btn" data-ps-st-mode="append">
                <span>⭕ 제작자 상태창 있음 (교체·덧붙이기)</span>
                <small>원본 유지 + 이전 추가분 갱신(중복X)</small>
              </button>
              <button type="button" class="ps-mode-btn" data-ps-st-mode="standalone">
                <span>❌ 제작자 상태창 없음 (풀 세팅)</span>
                <small>답변 최하단에 전체 상태창 새로 출력</small>
              </button>
            </div>

            <div class="field-group">
              <div class="ps-chip-row">
                <span style="font-size:12px;font-weight:700;color:var(--text-muted);">빠른 조합:</span>
                <button type="button" class="btn-xs btn-soft" data-ps-st-recipe="basic">✨ 기본값</button>
                <button type="button" class="btn-xs btn-soft" data-ps-st-recipe="romance">💕 로맨스</button>
                <button type="button" class="btn-xs btn-soft" data-ps-st-recipe="thriller">🔪 스릴러</button>
                <button type="button" class="btn-xs btn-soft" data-ps-st-recipe="multi">👥 다인챗</button>
                <button type="button" class="btn-xs btn-soft" data-ps-st-recipe="fun">🍿 꿀잼 추가</button>
              </div>
            </div>

            <div class="field-group">
              <div class="field-header">
                <span class="field-label">🕰️ 시공간 항목 (제작자 상태창에 이미 있으면 빼기)</span>
              </div>
              <div id="psSpaceTimeRow" class="ps-chip-row"></div>
            </div>

            <div class="field-group">
              <div class="field-header">
                <span id="psCharSectionLabel" class="field-label">🎯 인물 상태 항목 (이모지+2글자 라벨)</span>
                <div class="ps-layout-toggle" title="항목이 5개 이상이면 2줄 카드형이 깔끔합니다">
                  <button type="button" class="ps-layout-btn" data-ps-st-layout="one-line">1줄형</button>
                  <button type="button" class="ps-layout-btn" data-ps-st-layout="two-line">2줄 카드형</button>
                </div>
              </div>
              <div id="psCharFieldsBox" class="ps-chip-group"></div>
              <div id="psLayoutHint" class="form-help"></div>
              <input id="psCustomCharFieldInput" type="text" placeholder="인물 줄에 직접 추가할 라벨 (쉼표 구분 · 예: 🍷주량, ✨마력)" style="margin-top:7px;padding:7px 10px;font-size:13px;" />
            </div>

            <div class="field-group">
              <div class="field-header">
                <span class="field-label">🧩 상황별 · 로맨스 · 꿀잼 추가 블록</span>
              </div>
              <div id="psExtraBlocksBox" class="ps-chip-group"></div>
              <textarea id="psCustomExtraBlockInput" rows="2" placeholder="직접 추가할 자유 블록 (줄바꿈으로 여러 줄 가능 · 예: [🌡️ 긴장도] (0~100 수치))" style="margin-top:7px;padding:7px 10px;font-size:13px;"></textarea>
            </div>

            <div class="field-group">
              <div class="field-header">
                <span class="field-label">🛡️ 제어 옵션 &amp; 출력 형식</span>
              </div>
              <div id="psSafetyOptionsRow" class="ps-chip-row" style="margin-bottom:8px;"></div>
              <div class="inline-input-row">
                <select id="psStatusPosition" style="max-width:170px;padding:6px 10px;font-size:13px;">
                  <option value="bottom">출력 위치: 맨 아래</option>
                  <option value="top">출력 위치: 맨 위</option>
                </select>
                <label class="ps-pill-check" id="psWrapCodeLabel">
                  <input id="psWrapCodeChk" type="checkbox" />
                  <span>코드블록(&#96;&#96;&#96;) 감싸기</span>
                </label>
              </div>
            </div>
          </section>

          <!-- Right: Live Status Preview & Saved Presets -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">PREVIEW</span>
                <div>
                  <h2 class="step-title">완성된 커스텀 상태창 &amp; 프리셋</h2>
                  <p class="step-desc">왼쪽 체크에 맞춰 실시간으로 완성됩니다. 자주 쓰는 조합은 프리셋으로 저장해 두세요.</p>
                </div>
              </div>
            </div>

            <div class="field-group">
              <div class="field-header">
                <div class="field-label">
                  <span>완성된 커스텀 상태창 OOC</span>
                  <span id="psStatusBlockBadge" class="badge ok">0블록</span>
                </div>
                <div class="ps-chip-row">
                  <button type="button" class="btn-xs" data-expand-target="psStatusOutput">↕️ 넓게 보기</button>
                  <button id="psRebuildStatusBtn" type="button" class="btn-xs">🔄 자동 재생성</button>
                </div>
              </div>
              <div id="psStatusWarnBox" class="ps-warn-note hidden"></div>
              <textarea id="psStatusOutput" rows="10"></textarea>
            </div>

            <div class="action-row">
              <button id="psCopyStatusBtn" type="button" class="btn-success grow">📋 상태창 지시문 복사</button>
              <button id="psSendStatusToMemoBtn" type="button" class="btn-soft btn-sm">📝 작품 메모장에 추가</button>
            </div>

            <hr style="border:none;border-top:1px solid var(--border);margin:16px 0 12px;" />
            <div class="field-header">
              <span class="field-label">⭐ 내 상태창 조합 프리셋 (전 작품 공용 · 동기화)</span>
            </div>
            <div class="inline-input-row" style="margin-bottom:8px;">
              <input id="psStatusPresetNameInput" type="text" placeholder="프리셋 이름 (예: 멜팅 로맨스 ⭕, 스릴러 풀버전 ❌)" style="padding:7px 10px;font-size:13px;" />
              <button id="psSaveStatusPresetBtn" type="button" class="btn-soft btn-sm">⭐ 조합 저장</button>
            </div>
            <div id="psStatusPresetList" class="ps-slot-list"></div>
          </section>
        </div>
      </div>

      <!-- Sub-tab 2: Instant OOC Quick-Fix Assembler (PC: Left Checks / Right Output & Save to Drawer) -->
      <div id="psPanel-ooc" class="ps-subpanel hidden">
        <div class="ps-grid-2">
          <!-- Left: Checkboxes & Custom Request -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">QUICK FIX</span>
                <div>
                  <h2 class="step-title">🚑 즉석 OOC 교정기</h2>
                  <p class="step-desc">방금 턴의 시점·캐붕·분량 이탈을 체크해 즉석 조립합니다. 모바일에서도 스크롤 없이 바로 꺼내 쓰세요.</p>
                </div>
              </div>
            </div>

            <div class="field-group">
              <div class="field-header"><span class="field-label">자주 쓰는 즉석 교정 · 연출 블록</span></div>
              <div id="psOocCheckGrid" class="ps-check-grid"></div>
            </div>

            <div class="field-group">
              <div class="field-header"><span class="field-label">직접 덧붙일 요청 (선택)</span></div>
              <input id="psOocCustomLine" type="text" placeholder="예: 다음 턴에는 비가 갑자기 쏟아지는 상황으로 이어줘" />
            </div>
          </section>

          <!-- Right: Assembled Preview & Save to Drawer -->
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">OUTPUT</span>
                <h2 class="step-title">조립된 OOC &amp; 서랍 저장</h2>
              </div>
              <div class="ps-chip-row">
                <button type="button" class="btn-xs" data-expand-target="psOocOutput">↕️ 넓게 보기</button>
                <button id="psClearOocBtn" type="button" class="btn-xs">선택 해제</button>
              </div>
            </div>

            <div class="field-group">
              <textarea id="psOocOutput" rows="9" placeholder="왼쪽 항목을 체크하거나 직접 요청을 입력하면 [OOC: ...] 형식으로 자동 조립됩니다."></textarea>
            </div>

            <div class="action-row">
              <button id="psCopyOocBtn" type="button" class="btn-success grow">📋 즉석 OOC 복사</button>
            </div>

            <hr style="border:none;border-top:1px solid var(--border);margin:16px 0 12px;" />

            <div class="field-group">
              <div class="field-header">
                <span class="field-label">🧰 프롬프트·양식 서랍으로 바로 저장</span>
                <button id="psGoDrawerBtn" type="button" class="btn-xs">서랍 열기 →</button>
              </div>
              <div class="inline-input-row" style="margin-bottom:8px;">
                <select id="psOocSaveCatSelect" style="max-width:165px;padding:7px 10px;font-size:13px;"></select>
                <input id="psOocSaveTitleInput" type="text" placeholder="제목 (선택 · 비우면 체크 항목으로 자동 생성)" style="padding:7px 10px;font-size:13px;" />
              </div>
              <button id="psSaveOocToDrawerBtn" type="button" class="btn-soft btn-sm" style="width:100%;">⭐ 서랍으로 저장</button>
              <div class="form-help">저장한 조합은 [🧰 프롬프트·양식 서랍]에 통합 보관되며 모든 작품에서 공용으로 꺼내 쓸 수 있습니다.</div>
            </div>
          </section>
        </div>
      </div>

      <!-- Sub-tab 2: OOC & Prompt Drawer -->
      <div id="psPanel-drawer" class="ps-subpanel hidden">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">DRAWER</span>
              <div>
                <h2 class="step-title">프롬프트 · 양식 서랍</h2>
                <p class="step-desc">완성형 양식(스킵 보고서·장기기억·제작자 프롬프트)과 즉석 OOC 교정기에서 저장한 조합을 한곳에 보관합니다. (전 작품 공용)</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="psToggleDrawerSortBtn" type="button" class="btn-sm">↕️ 순서</button>
              <button id="psToggleDrawerSelectBtn" type="button" class="btn-sm">☑️ 일괄 선택</button>
              <button id="psToggleDrawerFormBtn" type="button" class="btn-primary btn-sm">+ 새 프롬프트 추가</button>
              <button id="psExportArchiveBtn1" type="button" class="btn-sm">📤 보관함 백업</button>
              <button id="psImportArchiveBtn1" type="button" class="btn-sm">📥 보관함 불러오기</button>
            </div>
          </div>

          <div id="psDrawerFormBox" class="hidden" style="padding:14px;margin-bottom:14px;border:1px solid var(--primary-border);border-radius:11px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:10px;">
              <span id="psDrawerFormTitle" class="field-label">➕ 새 OOC·프롬프트 등록</span>
              <button id="psCancelDrawerFormBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div class="studio-form-grid-3">
              <select id="psDrawerCatInput"></select>
              <input id="psDrawerTitleInput" type="text" placeholder="제목 (예: 집통소 방지, 성관계 스킵 보고서)" />
              <input id="psDrawerNoteInput" type="text" placeholder="짧은 메모 / 사용 시점 (선택)" />
            </div>
            <textarea id="psDrawerTextInput" rows="5" placeholder="바로 복사해 쓸 OOC 명령어나 프롬프트 본문을 입력하세요."></textarea>
            <div class="action-row" style="margin-top:8px;">
              <div style="flex:1;"></div>
              <button id="psSaveDrawerBtn" type="button" class="btn-primary btn-sm">💾 서랍에 저장</button>
            </div>
          </div>

          <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;min-width:220px;">
              <div id="psDrawerFilterBar" class="ps-chip-row"></div>
              <div class="ps-cat-add">
                <input id="psDrawerNewCatInput" type="text" placeholder="카테고리 추가" maxlength="20" />
                <button id="psDrawerAddCatBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
              </div>
            </div>
            <input id="psDrawerSearchInput" type="text" class="studio-search-input" placeholder="🔍 제목, 메모, 본문 검색..." />
          </div>

          <!-- Drawer Sort Banner -->
          <div id="psDrawerSortBanner" class="grid-sort-banner hidden">
            <span>⋮⋮ 손잡이 드래그 · ▲▼로 서랍 항목 순서 변경</span>
            <button id="psExitDrawerSortBtn" type="button" class="btn-xs btn-primary">완료</button>
          </div>

          <!-- Drawer Bulk Action Bar -->
          <div id="psDrawerBulkBar" class="ps-bulk-bar hidden">
            <div class="ps-bulk-group">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;user-select:none;">
                <input id="psDrawerSelectAllChk" type="checkbox" class="ps-card-chk" />
                <span>현재 목록 전체 선택</span>
              </label>
              <span id="psDrawerSelectedBadge" class="badge ok">0개 선택</span>
            </div>
            <div class="ps-bulk-group">
              <select id="psDrawerBulkCatSelect" title="이동할 카테고리"></select>
              <button id="psDrawerBulkMoveBtn" type="button" class="btn-xs btn-primary">카테고리 이동</button>
              <button id="psDrawerBulkCopyBtn" type="button" class="btn-xs btn-success">📋 선택 본문 복사</button>
              <button id="psDrawerBulkDeleteBtn" type="button" class="btn-xs btn-danger-soft">🗑️ 선택 삭제</button>
            </div>
          </div>

          <div id="psDrawerGrid" class="ps-lore-grid"></div>
        </section>
      </div>

      <!-- Sub-tab 3: Shared Personas -->
      <div id="psPanel-shared" class="ps-subpanel hidden">
        <section class="card">
          <div class="step-head">
            <div class="step-head-left">
              <span class="step-tag">SHARED</span>
              <div>
                <h2 class="step-title">공용 페르소나 보관함</h2>
                <p class="step-desc">사이트별 원본 유지(⭕/❌)·출력량·컨셉별 기본 페르소나를 보관하고, 원클릭 복사하거나 작품별 변환기로 바로 보냅니다.</p>
              </div>
            </div>
            <div class="step-head-right">
              <button id="psToggleSpSortBtn" type="button" class="btn-sm">↕️ 순서</button>
              <button id="psToggleSpSelectBtn" type="button" class="btn-sm">☑️ 일괄 선택</button>
              <button id="psToggleSpFormBtn" type="button" class="btn-primary btn-sm">+ 새 공용 페르소나 추가</button>
              <button id="psExportArchiveBtn2" type="button" class="btn-sm">📤 보관함 백업</button>
              <button id="psImportArchiveBtn2" type="button" class="btn-sm">📥 보관함 불러오기</button>
            </div>
          </div>

          <div id="psSpFormBox" class="hidden" style="padding:14px;margin-bottom:14px;border:1px solid var(--primary-border);border-radius:11px;background:var(--surface-sub);">
            <div class="field-header" style="margin-bottom:10px;">
              <span id="psSpFormTitle" class="field-label">➕ 새 공용 페르소나 등록</span>
              <button id="psCancelSpFormBtn" type="button" class="btn-xs">닫기</button>
            </div>
            <div class="studio-form-grid-3">
              <select id="psSpGroupInput"></select>
              <input id="psSpTitleInput" type="text" placeholder="이름 (예: 원본유지 ⭕ · 출력량 ❌)" />
              <input id="psSpNoteInput" type="text" placeholder="용도/참고 메모 (선택)" />
            </div>
            <textarea id="psSpTextInput" rows="7" placeholder="페르소나 본문 또는 초기 투입용 설정을 입력하세요."></textarea>
            <div class="action-row" style="margin-top:8px;">
              <div style="flex:1;"></div>
              <button id="psSaveSpBtn" type="button" class="btn-primary btn-sm">💾 보관함에 저장</button>
            </div>
          </div>

          <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;flex-wrap:wrap;">
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex:1;min-width:220px;">
              <div id="psSpFilterBar" class="ps-chip-row"></div>
              <div class="ps-cat-add">
                <input id="psSpNewGroupInput" type="text" placeholder="카테고리 추가" maxlength="20" />
                <button id="psSpAddGroupBtn" type="button" class="btn-xs btn-soft">+ 추가</button>
              </div>
            </div>
            <input id="psSpSearchInput" type="text" class="studio-search-input" placeholder="🔍 페르소나 제목, 내용 검색..." />
          </div>

          <!-- Shared Persona Sort Banner -->
          <div id="psSpSortBanner" class="grid-sort-banner hidden">
            <span>⋮⋮ 손잡이 드래그 · ▲▼로 공용 페르소나 순서 변경</span>
            <button id="psExitSpSortBtn" type="button" class="btn-xs btn-primary">완료</button>
          </div>

          <!-- Shared Persona Bulk Action Bar -->
          <div id="psSpBulkBar" class="ps-bulk-bar hidden">
            <div class="ps-bulk-group">
              <label style="display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:700;cursor:pointer;user-select:none;">
                <input id="psSpSelectAllChk" type="checkbox" class="ps-card-chk" />
                <span>현재 목록 전체 선택</span>
              </label>
              <span id="psSpSelectedBadge" class="badge ok">0개 선택</span>
            </div>
            <div class="ps-bulk-group">
              <select id="psSpBulkCatSelect" title="이동할 카테고리"></select>
              <button id="psSpBulkMoveBtn" type="button" class="btn-xs btn-primary">카테고리 이동</button>
              <button id="psSpBulkDeleteBtn" type="button" class="btn-xs btn-danger-soft">🗑️ 선택 삭제</button>
            </div>
          </div>

          <div id="psSpGrid" class="ps-lore-grid"></div>
        </section>
      </div>

      <!-- Sub-tab 4: Work-specific Persona Converter -->
      <div id="psPanel-persona" class="ps-subpanel hidden">
        <div class="ps-grid-2">
          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">MASTER</span>
                <div>
                  <h2 class="step-title">작품별 마스터 페르소나</h2>
                  <p class="step-desc">공용 페르소나를 불러오거나 직접 적은 뒤, 플랫폼 글자 수 제한에 맞춰 원클릭 변환합니다.</p>
                </div>
              </div>
              <div class="ps-chip-row"><button type="button" class="btn-xs" data-expand-target="psMasterInput">↕️ 넓게 보기</button><span id="psMasterCountBadge" class="badge">0자</span></div>
            </div>

            <textarea id="psMasterInput" rows="12" placeholder="이름, 나이, 외형, 성격, 말투, 배경, 습관, 캐릭터와의 초기 관계 등 상세 페르소나를 자유롭게 적어두세요. (작품별로 자동 저장 &amp; 동기화됩니다)"></textarea>

            <div class="field-group" style="margin-top:12px;">
              <div class="field-header">
                <span class="field-label">🎯 변환 목표 &amp; 스타일</span>
              </div>
              <div class="ps-chip-row" style="margin-bottom:8px;">
                <button type="button" class="btn-xs btn-soft" data-ps-preset="300|ko-bullet">300자 핵심</button>
                <button type="button" class="btn-xs btn-soft" data-ps-preset="500|ko-bullet">500자 표준</button>
                <button type="button" class="btn-xs btn-soft" data-ps-preset="1000|ko-bullet">1000자 상세</button>
                <button type="button" class="btn-xs btn-soft" data-ps-preset="600|en-compact">영문 토큰절약</button>
              </div>
              <div class="inline-input-row">
                <input id="psTargetChars" type="number" min="150" max="5000" step="50" value="500" style="max-width:110px;font-weight:700;" />
                <span style="font-size:13px;font-weight:700;color:var(--text-sub);">자</span>
                <select id="psConvertMode">
                  <option value="ko-bullet">한국어 개조식 (기호 최소화)</option>
                  <option value="ko-prose">한국어 자연 서술형</option>
                  <option value="en-compact">영어 압축본 (토큰 절약용)</option>
                </select>
              </div>
            </div>

            <div class="action-row">
              <button id="psRunConvertBtn" type="button" class="btn-primary grow">
                <span id="psConvertSpinner" class="spinner hidden"></span>
                <span>✨ API 페르소나 변환</span>
              </button>
              <button id="psCopyManualPromptBtn" type="button" class="btn-soft" title="API 없이 외부 웹 AI에 붙여넣을 페르소나 변환 프롬프트 복사">📋 수동 변환 프롬프트 복사</button>
            </div>
          </section>

          <section class="card">
            <div class="step-head">
              <div class="step-head-left">
                <span class="step-tag">OUTPUT</span>
                <h2 class="step-title">변환 결과 &amp; 저장 슬롯</h2>
              </div>
              <div class="ps-chip-row">
                <button type="button" class="btn-xs" data-expand-target="psOutputInput">↕️ 넓게 보기</button>
                <span id="psOutputCountBadge" class="badge">0 / 500자</span>
                <span id="psOutputTokenBadge" class="badge">~0 tok</span>
              </div>
            </div>

            <textarea id="psOutputInput" rows="10" placeholder="API 변환 결과 또는 외부 웹 AI에서 받은 페르소나를 여기에 붙여넣으세요.&#10;글자 수·토큰 자동 계산, [🧹 기호 세탁], [💾 슬롯 저장]을 바로 활용할 수 있습니다."></textarea>

            <div class="action-row">
              <button id="psCopyOutputBtn" type="button" class="btn-success grow">📋 변환본 복사</button>
              <button id="psCleanOutputBtn" type="button" class="btn-sm">🧹 기호 세탁</button>
              <button id="psSaveSlotBtn" type="button" class="btn-soft btn-sm">💾 슬롯 저장</button>
            </div>

            <hr style="border:none;border-top:1px solid var(--border);margin:14px 0 10px;" />

            <div class="field-header">
              <span class="field-label">🗂️ 이 작품의 저장된 페르소나 버전</span>
              <span id="psSlotCountHint" style="font-size:12px;color:var(--text-muted);">0개</span>
            </div>
            <div id="psSlotList" class="ps-slot-list"></div>
          </section>
        </div>
      </div>
    `;
  }

  function renderPersonaSection() {
    const pd = ensureWorkPluginData().persona;
    rootEl.querySelector('#psMasterInput').value = pd.master || '';
    rootEl.querySelector('#psTargetChars').value = pd.targetChars || 500;
    rootEl.querySelector('#psConvertMode').value = pd.mode || 'ko-bullet';
    rootEl.querySelector('#psOutputInput').value = pd.output || '';
    updatePersonaBadges();
    renderPersonaSlots();
  }

  function updatePersonaBadges() {
    const pd = ensureWorkPluginData().persona;
    const masterLen = (rootEl.querySelector('#psMasterInput').value || '').length;
    const outText = rootEl.querySelector('#psOutputInput').value || '';
    const target = Math.max(150, parseInt(rootEl.querySelector('#psTargetChars').value, 10) || 500);

    rootEl.querySelector('#psMasterCountBadge').textContent = `${masterLen.toLocaleString()}자`;
    const outBadge = rootEl.querySelector('#psOutputCountBadge');
    outBadge.textContent = `${outText.length.toLocaleString()} / ${target.toLocaleString()}자`;
    outBadge.className = outText.length === 0 ? 'badge' : outText.length > target ? 'badge danger' : 'badge ok';
    rootEl.querySelector('#psOutputTokenBadge').textContent = `~${estimateTokens(outText).toLocaleString()} tok`;
    pd.targetChars = target;
  }

  function renderPersonaSlots() {
    const pd = ensureWorkPluginData().persona;
    const listEl = rootEl.querySelector('#psSlotList');
    const slots = pd.slots || [];
    rootEl.querySelector('#psSlotCountHint').textContent = `${slots.length}개`;

    if (slots.length === 0) {
      listEl.innerHTML = '<div class="ps-empty">아직 저장된 페르소나 버전이 없습니다.<br>변환 결과를 [💾 슬롯 저장]으로 플랫폼별로 보관해 보세요.</div>';
      return;
    }

    listEl.innerHTML = slots.map((slot) => `
      <div class="ps-slot-card">
        <div class="ps-slot-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <strong style="font-size:13px;">${B.escapeHtml(slot.label)}</strong>
            <span class="badge">${slot.text.length.toLocaleString()}자</span>
          </div>
          <div style="display:flex;gap:4px;">
            <button type="button" class="btn-xs btn-soft" data-ps-slot-action="copy" data-slot-id="${slot.id}">📋 복사</button>
            <button type="button" class="btn-xs" data-ps-slot-action="load" data-slot-id="${slot.id}">편집창으로</button>
            <button type="button" class="btn-xs btn-danger-soft" data-ps-slot-action="delete" data-slot-id="${slot.id}">삭제</button>
          </div>
        </div>
        <div class="ps-slot-body">${B.escapeHtml(slot.text)}</div>
      </div>
    `).join('');
  }

  function updateLayoutHint(cfg) {
    const hint = rootEl.querySelector('#psLayoutHint');
    if (hint) {
      const totalCount = (cfg.charFields || []).length +
        (cfg.customCharField || '').split(',').map((s) => s.trim()).filter(Boolean).length;
      if (totalCount >= 5 && cfg.layout === 'one-line') {
        hint.textContent = `💡 현재 인물 항목이 ${totalCount}개입니다. 5개 이상이면 [2줄 카드형]이 모바일·PC 모두 훨씬 깔끔합니다.`;
      } else if (cfg.layout === 'two-line') {
        hint.textContent = '▸ 윗줄엔 심리(🎭태도·💭본심·❤️호감), 아랫줄엔 나머지 항목이 카드 형태로 분할됩니다(심리 미선택 시 자동 반반 분할).';
      } else {
        hint.textContent = '항목이 2~4개일 때 1인 1줄로 가장 간결하게 출력됩니다.';
      }
    }

    const stats = getStatusBlockStats(cfg);
    const badge = rootEl.querySelector('#psStatusBlockBadge');
    if (badge) {
      if (stats.totalBlocks === 0) {
        badge.className = 'badge';
        badge.textContent = '0블록';
      } else if (stats.totalBlocks >= 7) {
        badge.className = 'badge warn';
        badge.textContent = `⚠️ ${stats.totalBlocks}블록 (다소 많음)`;
      } else {
        badge.className = 'badge ok';
        badge.textContent = `✅ ${stats.totalBlocks}블록 (적정)`;
      }
    }

    const warnBox = rootEl.querySelector('#psStatusWarnBox');
    if (warnBox) {
      const warns = [];
      if (stats.totalBlocks >= 7) {
        warns.push(`현재 ${stats.totalBlocks}개 블록이 켜져 있어요. 10턴 이상 장기 유지가 목적이면 5~6개 이하가 가장 안정적입니다.`);
      }
      if (stats.dupMind) {
        warns.push("인물 칸 '💭본심'과 추가 블록 '[💭 속마음 대비]'가 겹칩니다. 둘 중 하나만 남기면 더 깔끔해요.");
      }
      if (stats.dupMulti) {
        warns.push("다인챗 '🔗케미'와 '⚡견제'가 함께 켜져 있어요. 훈훈·티키타카 위주면 '🔗케미' 하나만 켜도 충분합니다.");
      }
      if (warns.length > 0) {
        warnBox.textContent = `💡 ${warns.join(' / ')}`;
        warnBox.classList.remove('hidden');
      } else {
        warnBox.classList.add('hidden');
      }
    }
  }

  function renderStatusAndOocSection() {
    const cfg = ensureWorkPluginData().statusBuilder;

    rootEl.querySelectorAll('[data-ps-st-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.psStMode === cfg.mode);
    });
    rootEl.querySelectorAll('[data-ps-st-layout]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.psStLayout === cfg.layout);
    });

    const stDefs = [
      { id: 'date', label: '날짜(직전 이어 표기)' },
      { id: 'time', label: '시각(흐름 반영)' },
      { id: 'place', label: '장소' }
    ];
    rootEl.querySelector('#psSpaceTimeRow').innerHTML = stDefs.map((d) => {
      const checked = cfg.spaceTime.includes(d.id);
      return `
        <label class="ps-pill-check ${checked ? 'checked' : ''}">
          <input type="checkbox" data-ps-st-spacetime="${d.id}" ${checked ? 'checked' : ''} />
          <span>${B.escapeHtml(d.label)}</span>
        </label>
      `;
    }).join('');

    rootEl.querySelector('#psCharSectionLabel').textContent = cfg.mode === 'standalone'
      ? '👤 [인물 상태] 이모지+2글자 라벨'
      : '🎯 [인물 동향] 이모지+2글자 라벨';

    rootEl.querySelector('#psCharFieldsBox').innerHTML = CHAR_FIELD_GROUPS.map((g) => `
      <div class="ps-chip-group-row">
        <span class="ps-chip-group-label">${B.escapeHtml(g.group)}</span>
        ${g.items.map((item) => {
          const checked = cfg.charFields.includes(item.id);
          return `
            <label class="ps-pill-check ${checked ? 'checked' : ''}" title="출력 예시: ${B.escapeHtml(item.label)}: (${B.escapeHtml(item.hint)})">
              <input type="checkbox" data-ps-st-char="${item.id}" ${checked ? 'checked' : ''} />
              <span>${B.escapeHtml(item.uiLabel)}</span>
            </label>
          `;
        }).join('')}
      </div>
    `).join('');
    rootEl.querySelector('#psCustomCharFieldInput').value = cfg.customCharField || '';

    rootEl.querySelector('#psExtraBlocksBox').innerHTML = EXTRA_BLOCK_GROUPS.map((g) => `
      <div class="ps-chip-group-row">
        <span class="ps-chip-group-label">${B.escapeHtml(g.group)}</span>
        ${g.items.map((b) => {
          const checked = cfg.extraBlocks.includes(b.id);
          return `
            <label class="ps-pill-check ${checked ? 'checked' : ''}" title="${B.escapeHtml(b.desc)}">
              <input type="checkbox" data-ps-st-extra="${b.id}" ${checked ? 'checked' : ''} />
              <span>${B.escapeHtml(b.label)}</span>
            </label>
          `;
        }).join('')}
      </div>
    `).join('');
    rootEl.querySelector('#psCustomExtraBlockInput').value = cfg.customExtraBlock || '';

    const safetyDefs = [
      { id: 'optExcludeUser', label: '유저 제외' },
      { id: 'optSceneOnly', label: '현재 장면 캐릭터만' },
      { id: 'optConcise', label: '단문(각 12자) 최신화' }
    ];
    rootEl.querySelector('#psSafetyOptionsRow').innerHTML = safetyDefs.map((s) => {
      const checked = Boolean(cfg[s.id]);
      return `
        <label class="ps-pill-check ${checked ? 'checked' : ''}">
          <input type="checkbox" data-ps-st-safety="${s.id}" ${checked ? 'checked' : ''} />
          <span>${B.escapeHtml(s.label)}</span>
        </label>
      `;
    }).join('');

    rootEl.querySelector('#psStatusPosition').value = cfg.position || 'bottom';
    const wrapChk = rootEl.querySelector('#psWrapCodeChk');
    wrapChk.checked = Boolean(cfg.wrapCode);
    rootEl.querySelector('#psWrapCodeLabel').classList.toggle('checked', wrapChk.checked);

    updateLayoutHint(cfg);
    rootEl.querySelector('#psStatusOutput').value = buildStatusInstruction(cfg);
    renderStatusPresets();

    const oocGrid = rootEl.querySelector('#psOocCheckGrid');
    if (!oocGrid.dataset.rendered) {
      oocGrid.innerHTML = OOC_PRESETS.map((p) => `
        <label class="ps-check-item" title="${B.escapeHtml(p.text)}">
          <input type="checkbox" data-ps-ooc-preset="${p.id}" />
          <span>${B.escapeHtml(p.label)}</span>
        </label>
      `).join('');
      oocGrid.dataset.rendered = '1';
    }
    const saveCatSel = rootEl.querySelector('#psOocSaveCatSelect');
    populateCategorySelect(saveCatSel, ensureOocDrawerCats(), saveCatSel ? saveCatSel.value : '');
  }

  function renderStatusPresets() {
    const list = ensureGlobalStatusPresets();
    const container = rootEl.querySelector('#psStatusPresetList');
    if (list.length === 0) {
      container.innerHTML = '<div class="ps-empty">저장된 상태창 프리셋이 없습니다. 자주 쓰는 조합을 저장해 두면 새 방에서 1초 만에 꺼내 쓸 수 있어요.</div>';
      return;
    }
    container.innerHTML = list.map((item, idx) => `
      <div class="ps-slot-card">
        <div class="ps-slot-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge">${item.cfg?.mode === 'standalone' ? '❌ 풀세팅' : '⭕ 덧붙이기'}</span>
            <strong style="font-size:13px;">${B.escapeHtml(item.label)}</strong>
          </div>
          <div style="display:flex;gap:3px;align-items:center;flex-wrap:wrap;">
            <button type="button" class="icon-btn" data-ps-sp-action="up" data-sp-id="${item.id}" title="위로" ${idx === 0 ? 'disabled' : ''}>▲</button>
            <button type="button" class="icon-btn" data-ps-sp-action="down" data-sp-id="${item.id}" title="아래로" ${idx === list.length - 1 ? 'disabled' : ''}>▼</button>
            <button type="button" class="btn-xs btn-soft" data-ps-sp-action="copy" data-sp-id="${item.id}">📋 복사</button>
            <button type="button" class="btn-xs" data-ps-sp-action="load" data-sp-id="${item.id}">불러오기</button>
            <button type="button" class="btn-xs btn-danger-soft" data-ps-sp-action="delete" data-sp-id="${item.id}">삭제</button>
          </div>
        </div>
        <div class="ps-slot-body">${B.escapeHtml(item.text)}</div>
      </div>
    `).join('');
  }

  function rebuildOocPreview(changedId = null) {
    if (changedId) {
      const changedDef = OOC_PRESETS.find((p) => p.id === changedId);
      const changedEl = rootEl.querySelector(`[data-ps-ooc-preset="${changedId}"]`);
      if (changedDef && changedDef.conflictsWith && changedEl && changedEl.checked) {
        const conflictEl = rootEl.querySelector(`[data-ps-ooc-preset="${changedDef.conflictsWith}"]`);
        if (conflictEl && conflictEl.checked) {
          conflictEl.checked = false;
          const conflictDef = OOC_PRESETS.find((p) => p.id === changedDef.conflictsWith);
          B.showToast(`'${changedDef.label}'과 충돌하는 '${conflictDef?.label}'을 자동 해제했습니다.`);
        }
      }
    }

    const selectedTexts = [];
    rootEl.querySelectorAll('[data-ps-ooc-preset]').forEach((chk) => {
      const wrap = chk.closest('.ps-check-item');
      if (wrap) wrap.classList.toggle('checked', chk.checked);
      if (chk.checked) {
        const found = OOC_PRESETS.find((p) => p.id === chk.dataset.psOocPreset);
        if (found) selectedTexts.push(found.text);
      }
    });
    const customLine = (rootEl.querySelector('#psOocCustomLine').value || '').trim().replace(/\.+$/, '');
    if (customLine) selectedTexts.push(customLine);

    const outBox = rootEl.querySelector('#psOocOutput');
    if (selectedTexts.length === 0) {
      outBox.value = '';
    } else if (selectedTexts.length === 1) {
      outBox.value = `[OOC: ${selectedTexts[0]}. ${OOC_FOOTER}]`;
    } else {
      const numbered = selectedTexts.map((t, i) => `${i + 1}. ${t}`).join('\n');
      outBox.value = `[OOC: 다음 규칙을 반드시 반영할 것.\n${numbered}\n${OOC_FOOTER}]`;
    }
  }

  /* --- Render Sub-tab 2: OOC & Prompt Drawer --- */
  function renderDrawerSection() {
    const items = ensureOocDrawer();
    const cats = ensureOocDrawerCats();
    const catSet = new Set(cats);

    const catSelect = rootEl.querySelector('#psDrawerCatInput');
    populateCategorySelect(catSelect, cats, catSelect ? catSelect.value : '');
    const quickSaveCatSelect = rootEl.querySelector('#psOocSaveCatSelect');
    populateCategorySelect(quickSaveCatSelect, cats, quickSaveCatSelect ? quickSaveCatSelect.value : '');

    const uncatCount = items.filter((x) => !x.category || !catSet.has(x.category)).length;
    if (drawerFilterCat !== '전체' && drawerFilterCat !== '미분류' && !catSet.has(drawerFilterCat)) {
      drawerFilterCat = '전체';
    }
    if (drawerFilterCat === '미분류' && uncatCount === 0) {
      drawerFilterCat = '전체';
    }

    const filterBar = rootEl.querySelector('#psDrawerFilterBar');
    let chipsHtml = `<button type="button" class="btn-xs ${drawerFilterCat === '전체' ? 'btn-primary' : ''}" data-ps-drawer-cat="전체">전체 (${items.length})</button>`;
    chipsHtml += cats.map((cat) => {
      const count = items.filter((x) => x.category === cat).length;
      const active = drawerFilterCat === cat;
      return `
        <div class="ps-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="ps-cat-chip-btn" data-ps-drawer-cat="${B.escapeHtml(cat)}">${B.escapeHtml(cat)} (${count})</button>
          <button type="button" class="ps-cat-chip-del" data-ps-drawer-del-cat="${B.escapeHtml(cat)}" title="'${B.escapeHtml(cat)}' 카테고리 삭제">×</button>
        </div>
      `;
    }).join('');
    if (uncatCount > 0) {
      chipsHtml += `<button type="button" class="btn-xs ${drawerFilterCat === '미분류' ? 'btn-primary' : ''}" data-ps-drawer-cat="미분류">미분류 (${uncatCount})</button>`;
    }
    filterBar.innerHTML = chipsHtml;

    const q = drawerSearchQuery.trim().toLowerCase();
    const filtered = items
      .filter((x) => {
        if (drawerFilterCat === '전체') return true;
        if (drawerFilterCat === '미분류') return !x.category || !catSet.has(x.category);
        return x.category === drawerFilterCat;
      })
      .filter((x) => !q || `${x.title} ${x.note || ''} ${x.text}`.toLowerCase().includes(q));

    const existingDrawerIds = new Set(items.map((x) => x.id));
    [...selectedDrawerIds].forEach((id) => { if (!existingDrawerIds.has(id)) selectedDrawerIds.delete(id); });

    const toggleDrwSortBtn = rootEl.querySelector('#psToggleDrawerSortBtn');
    if (toggleDrwSortBtn) {
      toggleDrwSortBtn.classList.toggle('btn-soft', drawerSortMode);
      toggleDrwSortBtn.textContent = drawerSortMode ? '✓ 완료' : '↕️ 순서';
    }
    const drwSortBanner = rootEl.querySelector('#psDrawerSortBanner');
    if (drwSortBanner) drwSortBanner.classList.toggle('hidden', !drawerSortMode);

    const toggleDrwBtn = rootEl.querySelector('#psToggleDrawerSelectBtn');
    if (toggleDrwBtn) {
      toggleDrwBtn.classList.toggle('btn-soft', drawerSelectMode);
      toggleDrwBtn.textContent = drawerSelectMode ? '✓ 선택 완료' : '☑️ 일괄 선택';
    }
    const drwBulkBar = rootEl.querySelector('#psDrawerBulkBar');
    if (drwBulkBar) {
      drwBulkBar.classList.toggle('hidden', !drawerSelectMode);
      if (drawerSelectMode) {
        const bulkCatSel = rootEl.querySelector('#psDrawerBulkCatSelect');
        populateCategorySelect(bulkCatSel, cats, bulkCatSel ? bulkCatSel.value : '');
        const selInFiltered = filtered.filter((x) => selectedDrawerIds.has(x.id)).length;
        const allChk = rootEl.querySelector('#psDrawerSelectAllChk');
        if (allChk) {
          allChk.checked = filtered.length > 0 && selInFiltered === filtered.length;
          allChk.indeterminate = selInFiltered > 0 && selInFiltered < filtered.length;
        }
        const badge = rootEl.querySelector('#psDrawerSelectedBadge');
        if (badge) badge.textContent = `${selectedDrawerIds.size}개 선택`;
      }
    }

    const grid = rootEl.querySelector('#psDrawerGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="ps-empty" style="grid-column:1/-1;">등록된 OOC·프롬프트가 없습니다.<br>[+ 새 프롬프트 추가] 버튼으로 자주 쓰는 OOC나 프롬프트를 등록해 보세요.</div>';
      return;
    }

    grid.innerHTML = filtered.map((item, idx) => {
      const isChecked = drawerSelectMode && selectedDrawerIds.has(item.id);
      return `
        <div class="ps-lore-card ${drawerSelectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}" data-ps-drawer-card-id="${item.id}">
          <div class="ps-lore-head">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${drawerSortMode ? `<span class="drag-handle" title="드래그해서 순서 이동">⋮⋮</span>` : ''}
              ${drawerSelectMode ? `<input type="checkbox" class="ps-card-chk" ${isChecked ? 'checked' : ''} />` : ''}
              <span class="badge">${B.escapeHtml(item.category || '미분류')}</span>
              <strong style="font-size:13.5px;">${B.escapeHtml(item.title)}</strong>
            </div>
            ${drawerSortMode ? `
              <div style="display:flex;gap:2px;">
                <button type="button" class="icon-btn" data-ps-drawer-action="move-up" data-drawer-id="${item.id}" title="앞으로 이동" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-ps-drawer-action="move-down" data-drawer-id="${item.id}" title="뒤로 이동" ${idx === filtered.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            ` : (drawerSelectMode ? '' : `
              <div style="display:flex;gap:3px;">
                <button type="button" class="icon-btn" data-ps-drawer-action="edit" data-drawer-id="${item.id}" title="수정">✏️</button>
                <button type="button" class="icon-btn danger" data-ps-drawer-action="delete" data-drawer-id="${item.id}" title="삭제">🗑️</button>
              </div>
            `)}
          </div>
          ${item.note ? `<div class="ps-keywords">💡 ${B.escapeHtml(item.note)}</div>` : ''}
          <div class="ps-lore-body">${B.escapeHtml(item.text)}</div>
          <div class="action-row" style="margin-top:8px;">
            ${(drawerSelectMode || drawerSortMode) ? '' : `<button type="button" class="btn-xs btn-success grow" data-ps-drawer-action="copy" data-drawer-id="${item.id}">📋 복사</button>`}
            <span class="badge">${item.text.length.toLocaleString()}자</span>
          </div>
        </div>
      `;
    }).join('');
  }

  /* --- Render Sub-tab 3: Shared Personas --- */
  function renderSharedPersonaSection() {
    const items = ensureSharedPersonas();
    const groups = ensureSharedPersonaGroups();
    const grpSet = new Set(groups);

    const grpSelect = rootEl.querySelector('#psSpGroupInput');
    populateCategorySelect(grpSelect, groups, grpSelect ? grpSelect.value : '');

    const uncatCount = items.filter((x) => !x.group || !grpSet.has(x.group)).length;
    if (spFilterGroup !== '전체' && spFilterGroup !== '미분류' && !grpSet.has(spFilterGroup)) {
      spFilterGroup = '전체';
    }
    if (spFilterGroup === '미분류' && uncatCount === 0) {
      spFilterGroup = '전체';
    }

    const filterBar = rootEl.querySelector('#psSpFilterBar');
    let chipsHtml = `<button type="button" class="btn-xs ${spFilterGroup === '전체' ? 'btn-primary' : ''}" data-ps-sp-group="전체">전체 (${items.length})</button>`;
    chipsHtml += groups.map((g) => {
      const count = items.filter((x) => x.group === g).length;
      const active = spFilterGroup === g;
      return `
        <div class="ps-cat-chip ${active ? 'active' : ''}">
          <button type="button" class="ps-cat-chip-btn" data-ps-sp-group="${B.escapeHtml(g)}">${B.escapeHtml(g)} (${count})</button>
          <button type="button" class="ps-cat-chip-del" data-ps-sp-del-group="${B.escapeHtml(g)}" title="'${B.escapeHtml(g)}' 카테고리 삭제">×</button>
        </div>
      `;
    }).join('');
    if (uncatCount > 0) {
      chipsHtml += `<button type="button" class="btn-xs ${spFilterGroup === '미분류' ? 'btn-primary' : ''}" data-ps-sp-group="미분류">미분류 (${uncatCount})</button>`;
    }
    filterBar.innerHTML = chipsHtml;

    const q = spSearchQuery.trim().toLowerCase();
    const filtered = items
      .filter((x) => {
        if (spFilterGroup === '전체') return true;
        if (spFilterGroup === '미분류') return !x.group || !grpSet.has(x.group);
        return x.group === spFilterGroup;
      })
      .filter((x) => !q || `${x.title} ${x.note || ''} ${x.text}`.toLowerCase().includes(q));

    const existingSpIds = new Set(items.map((x) => x.id));
    [...selectedSpIds].forEach((id) => { if (!existingSpIds.has(id)) selectedSpIds.delete(id); });

    const toggleSpSortBtn = rootEl.querySelector('#psToggleSpSortBtn');
    if (toggleSpSortBtn) {
      toggleSpSortBtn.classList.toggle('btn-soft', spSortMode);
      toggleSpSortBtn.textContent = spSortMode ? '✓ 완료' : '↕️ 순서';
    }
    const spSortBanner = rootEl.querySelector('#psSpSortBanner');
    if (spSortBanner) spSortBanner.classList.toggle('hidden', !spSortMode);

    const toggleSpBtn = rootEl.querySelector('#psToggleSpSelectBtn');
    if (toggleSpBtn) {
      toggleSpBtn.classList.toggle('btn-soft', spSelectMode);
      toggleSpBtn.textContent = spSelectMode ? '✓ 선택 완료' : '☑️ 일괄 선택';
    }
    const spBulkBar = rootEl.querySelector('#psSpBulkBar');
    if (spBulkBar) {
      spBulkBar.classList.toggle('hidden', !spSelectMode);
      if (spSelectMode) {
        const bulkCatSel = rootEl.querySelector('#psSpBulkCatSelect');
        populateCategorySelect(bulkCatSel, groups, bulkCatSel ? bulkCatSel.value : '');
        const selInFiltered = filtered.filter((x) => selectedSpIds.has(x.id)).length;
        const allChk = rootEl.querySelector('#psSpSelectAllChk');
        if (allChk) {
          allChk.checked = filtered.length > 0 && selInFiltered === filtered.length;
          allChk.indeterminate = selInFiltered > 0 && selInFiltered < filtered.length;
        }
        const badge = rootEl.querySelector('#psSpSelectedBadge');
        if (badge) badge.textContent = `${selectedSpIds.size}개 선택`;
      }
    }

    const grid = rootEl.querySelector('#psSpGrid');
    if (filtered.length === 0) {
      grid.innerHTML = '<div class="ps-empty" style="grid-column:1/-1;">등록된 공용 페르소나가 없습니다.<br>[+ 새 공용 페르소나 추가] 버튼으로 기본 페르소나를 등록해 보세요.</div>';
      return;
    }

    grid.innerHTML = filtered.map((item, idx) => {
      const isChecked = spSelectMode && selectedSpIds.has(item.id);
      return `
        <div class="ps-lore-card ${spSelectMode ? 'selectable' : ''} ${isChecked ? 'selected' : ''}" data-ps-sp-card-id="${item.id}">
          <div class="ps-lore-head">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              ${spSortMode ? `<span class="drag-handle" title="드래그해서 순서 이동">⋮⋮</span>` : ''}
              ${spSelectMode ? `<input type="checkbox" class="ps-card-chk" ${isChecked ? 'checked' : ''} />` : ''}
              <span class="badge">${B.escapeHtml(item.group || '미분류')}</span>
              <strong style="font-size:13.5px;">${B.escapeHtml(item.title)}</strong>
            </div>
            ${spSortMode ? `
              <div style="display:flex;gap:2px;">
                <button type="button" class="icon-btn" data-ps-shared-action="move-up" data-shared-id="${item.id}" title="앞으로 이동" ${idx === 0 ? 'disabled' : ''}>▲</button>
                <button type="button" class="icon-btn" data-ps-shared-action="move-down" data-shared-id="${item.id}" title="뒤로 이동" ${idx === filtered.length - 1 ? 'disabled' : ''}>▼</button>
              </div>
            ` : (spSelectMode ? '' : `
              <div style="display:flex;gap:3px;">
                <button type="button" class="icon-btn" data-ps-shared-action="edit" data-shared-id="${item.id}" title="수정">✏️</button>
                <button type="button" class="icon-btn danger" data-ps-shared-action="delete" data-shared-id="${item.id}" title="삭제">🗑️</button>
              </div>
            `)}
          </div>
          ${item.note ? `<div class="ps-keywords">💡 ${B.escapeHtml(item.note)}</div>` : ''}
          <div class="ps-lore-body">${B.escapeHtml(item.text)}</div>
          <div class="action-row" style="margin-top:8px;">
            ${(spSelectMode || spSortMode) ? '' : `
              <button type="button" class="btn-xs btn-success" data-ps-shared-action="copy" data-shared-id="${item.id}">📋 복사</button>
              <button type="button" class="btn-xs btn-soft" data-ps-shared-action="send-conv" data-shared-id="${item.id}">✂️ 변환기로 보내기</button>
            `}
            <span class="badge">${item.text.length.toLocaleString()}자</span>
          </div>
        </div>
      `;
    }).join('');
  }

  function renderAll() {
    if (!rootEl) return;
    renderStatusAndOocSection();
    renderDrawerSection();
    renderSharedPersonaSection();
    renderPersonaSection();
    switchSubTab(activeSubTab);
  }

  function switchSubTab(subId) {
    activeSubTab = subId;
    rootEl.querySelectorAll('[data-ps-subtab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.psSubtab === subId);
    });
    rootEl.querySelectorAll('.ps-subpanel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `psPanel-${subId}`);
    });
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    rootEl.addEventListener('click', (e) => {
      const subBtn = e.target.closest('[data-ps-subtab]');
      if (subBtn) switchSubTab(subBtn.dataset.psSubtab);
    });

    window.addEventListener('studio-archive-updated', () => {
      if (rootEl) {
        renderStatusPresets();
        renderDrawerSection();
        renderSharedPersonaSection();
      }
    });

    /* --- Archive JSON Export --- */
    rootEl.querySelector('#psExportArchiveBtn1').addEventListener('click', () => window.StudioArchiveIO.exportArchiveJson());
    rootEl.querySelector('#psExportArchiveBtn2').addEventListener('click', () => window.StudioArchiveIO.exportArchiveJson());
    rootEl.querySelector('#psImportArchiveBtn1').addEventListener('click', () => window.StudioArchiveIO.promptImportArchiveJson());
    rootEl.querySelector('#psImportArchiveBtn2').addEventListener('click', () => window.StudioArchiveIO.promptImportArchiveJson());

    /* --- 1. Status Bar & OOC Builder Events --- */
    const syncStatusFromDom = (syncMode = 'immediate') => {
      const cfg = ensureWorkPluginData().statusBuilder;

      const spaceTime = [];
      rootEl.querySelectorAll('[data-ps-st-spacetime]').forEach((chk) => {
        const wrap = chk.closest('.ps-pill-check');
        if (wrap) wrap.classList.toggle('checked', chk.checked);
        if (chk.checked) spaceTime.push(chk.dataset.psStSpacetime);
      });
      cfg.spaceTime = spaceTime;

      const charFields = [];
      rootEl.querySelectorAll('[data-ps-st-char]').forEach((chk) => {
        const wrap = chk.closest('.ps-pill-check');
        if (wrap) wrap.classList.toggle('checked', chk.checked);
        if (chk.checked) charFields.push(chk.dataset.psStChar);
      });
      cfg.charFields = charFields;
      cfg.customCharField = rootEl.querySelector('#psCustomCharFieldInput').value;

      const extraBlocks = [];
      rootEl.querySelectorAll('[data-ps-st-extra]').forEach((chk) => {
        const wrap = chk.closest('.ps-pill-check');
        if (wrap) wrap.classList.toggle('checked', chk.checked);
        if (chk.checked) extraBlocks.push(chk.dataset.psStExtra);
      });
      cfg.extraBlocks = extraBlocks;
      cfg.customExtraBlock = rootEl.querySelector('#psCustomExtraBlockInput').value;

      rootEl.querySelectorAll('[data-ps-st-safety]').forEach((chk) => {
        const wrap = chk.closest('.ps-pill-check');
        if (wrap) wrap.classList.toggle('checked', chk.checked);
        cfg[chk.dataset.psStSafety] = chk.checked;
      });

      cfg.position = rootEl.querySelector('#psStatusPosition').value;
      const wrapChk = rootEl.querySelector('#psWrapCodeChk');
      cfg.wrapCode = wrapChk.checked;
      rootEl.querySelector('#psWrapCodeLabel').classList.toggle('checked', wrapChk.checked);

      updateLayoutHint(cfg);
      rootEl.querySelector('#psStatusOutput').value = buildStatusInstruction(cfg);
      B.saveState(false, syncMode);
    };

    rootEl.addEventListener('click', (e) => {
      const modeBtn = e.target.closest('[data-ps-st-mode]');
      if (modeBtn) {
        const nextMode = modeBtn.dataset.psStMode;
        const cfg = ensureWorkPluginData().statusBuilder;
        if (cfg.mode !== nextMode) {
          const wasDefaultAppend = arraysEqualUnordered(cfg.charFields, DEFAULT_APPEND_FIELDS);
          const wasDefaultStandalone = arraysEqualUnordered(cfg.charFields, DEFAULT_STANDALONE_FIELDS);
          cfg.mode = nextMode;
          if (nextMode === 'standalone' && wasDefaultAppend) {
            cfg.charFields = [...DEFAULT_STANDALONE_FIELDS];
            cfg.layout = 'two-line';
          } else if (nextMode === 'append' && wasDefaultStandalone) {
            cfg.charFields = [...DEFAULT_APPEND_FIELDS];
            cfg.layout = 'one-line';
          }
          B.saveState(false, 'immediate');
          renderStatusAndOocSection();
        }
        return;
      }

      const layoutBtn = e.target.closest('[data-ps-st-layout]');
      if (layoutBtn) {
        const cfg = ensureWorkPluginData().statusBuilder;
        cfg.layout = layoutBtn.dataset.psStLayout;
        B.saveState(false, 'immediate');
        renderStatusAndOocSection();
        return;
      }

      const recipeBtn = e.target.closest('[data-ps-st-recipe]');
      if (recipeBtn) {
        const recipe = recipeBtn.dataset.psStRecipe;
        const cfg = ensureWorkPluginData().statusBuilder;
        const baseFields = cfg.mode === 'standalone'
          ? [...DEFAULT_STANDALONE_FIELDS]
          : [...DEFAULT_APPEND_FIELDS];

        cfg.spaceTime = ['date', 'time', 'place'];
        if (recipe === 'basic') {
          cfg.charFields = baseFields;
          cfg.extraBlocks = ['atmosphere'];
          cfg.layout = cfg.charFields.length >= 5 ? 'two-line' : 'one-line';
        } else if (recipe === 'romance') {
          cfg.charFields = [...new Set([...baseFields, 'mind', 'affection'])];
          cfg.extraBlocks = ['atmosphere', 'swallowed', 'patience'];
          cfg.layout = cfg.charFields.length >= 5 ? 'two-line' : 'one-line';
        } else if (recipe === 'thriller') {
          cfg.charFields = [...new Set([...baseFields, 'alert', 'clueItem'])];
          cfg.extraBlocks = ['atmosphere', 'clueThreat', 'keyProps'];
          cfg.layout = cfg.charFields.length >= 5 ? 'two-line' : 'one-line';
        } else if (recipe === 'multi') {
          cfg.charFields = [...new Set([...baseFields, 'chemi'])];
          cfg.extraBlocks = ['atmosphere', 'offscreen'];
          cfg.layout = cfg.charFields.length >= 5 ? 'two-line' : 'one-line';
        } else if (recipe === 'fun') {
          cfg.extraBlocks = [...new Set([...cfg.extraBlocks, 'viewer', 'aiCookie'])];
        }
        B.saveState(false, 'immediate');
        renderStatusAndOocSection();
        B.showToast('추천 조합을 적용했습니다!');
      }
    });

    rootEl.querySelector('#psSpaceTimeRow').addEventListener('change', () => syncStatusFromDom('immediate'));
    rootEl.querySelector('#psCharFieldsBox').addEventListener('change', () => syncStatusFromDom('immediate'));
    rootEl.querySelector('#psCustomCharFieldInput').addEventListener('input', () => syncStatusFromDom('debounce'));
    rootEl.querySelector('#psExtraBlocksBox').addEventListener('change', () => syncStatusFromDom('immediate'));
    rootEl.querySelector('#psCustomExtraBlockInput').addEventListener('input', () => syncStatusFromDom('debounce'));
    rootEl.querySelector('#psSafetyOptionsRow').addEventListener('change', () => syncStatusFromDom('immediate'));
    rootEl.querySelector('#psStatusPosition').addEventListener('change', () => syncStatusFromDom('immediate'));
    rootEl.querySelector('#psWrapCodeChk').addEventListener('change', () => syncStatusFromDom('immediate'));

    rootEl.querySelector('#psRebuildStatusBtn').addEventListener('click', () => {
      syncStatusFromDom('none');
      B.showToast('현재 체크 설정대로 상태창 지시문을 재생성했습니다.');
    });

    rootEl.querySelector('#psCopyStatusBtn').addEventListener('click', async () => {
      const text = rootEl.querySelector('#psStatusOutput').value.trim();
      if (!text) return B.showToast('복사할 상태창 지시문이 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(text);
      B.showToast(ok ? '커스텀 상태창 지시문을 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#psSendStatusToMemoBtn').addEventListener('click', () => {
      const text = rootEl.querySelector('#psStatusOutput').value.trim();
      if (!text) return B.showToast('추가할 상태창 지시문이 비어 있습니다.', 'error');
      const work = B.getActiveWork();
      work.memo = work.memo && work.memo.trim() ? `${work.memo.trim()}\n\n${text}` : text;
      const memoEl = document.getElementById('workMemoInput');
      if (memoEl) memoEl.value = work.memo;
      if (typeof B.renderMemoState === 'function') B.renderMemoState();
      B.saveState(false, 'immediate');
      B.showToast('현재 작품의 보조 메모장에 상태창 양식을 추가했습니다!', 'success');
    });

    const saveCurrentStatusPreset = () => {
      const text = rootEl.querySelector('#psStatusOutput').value.trim();
      if (!text) return B.showToast('저장할 상태창 지시문이 비어 있습니다.', 'error');
      const cfg = ensureWorkPluginData().statusBuilder;
      const nameInput = rootEl.querySelector('#psStatusPresetNameInput');
      const customName = nameInput.value.trim();
      const autoLabel = `${cfg.mode === 'standalone' ? '풀세팅' : '덧붙이기'} · ${cfg.layout === 'two-line' ? '2줄카드' : '1줄형'}`;
      const label = customName || autoLabel;

      const list = ensureGlobalStatusPresets();
      list.unshift({
        id: B.uid('sp'),
        label,
        cfg: JSON.parse(JSON.stringify(cfg)),
        text
      });
      nameInput.value = '';
      B.saveState(false, 'immediate');
      renderStatusPresets();
      B.showToast(`"${label}" 상태창 프리셋을 저장했습니다!`, 'success');
    };

    rootEl.querySelector('#psSaveStatusPresetBtn').addEventListener('click', saveCurrentStatusPreset);
    rootEl.querySelector('#psStatusPresetNameInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') saveCurrentStatusPreset();
    });

    rootEl.querySelector('#psStatusPresetList').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-ps-sp-action]');
      if (!btn) return;
      const list = ensureGlobalStatusPresets();
      const item = list.find((x) => x.id === btn.dataset.spId);
      if (!item) return;
      const act = btn.dataset.psSpAction;
      if (act === 'up' || act === 'down') {
        if (B.stepArrayById(list, item.id, act === 'up' ? -1 : 1)) {
          B.saveState(false, 'immediate');
          renderStatusPresets();
        }
      } else if (act === 'copy') {
        const ok = await B.copyToClipboard(item.text);
        B.showToast(ok ? `"${item.label}" 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'load') {
        if (item.cfg) {
          ensureWorkPluginData().statusBuilder = JSON.parse(JSON.stringify(item.cfg));
          renderStatusAndOocSection();
        } else {
          rootEl.querySelector('#psStatusOutput').value = item.text;
        }
        B.saveState(false, 'immediate');
        B.showToast(`"${item.label}" 조합을 최신 양식으로 불러왔습니다!`);
      } else if (act === 'delete') {
        B.getState().pluginData.statusPresets = list.filter((x) => x.id !== item.id);
        B.saveState(false, 'immediate');
        renderStatusPresets();
      }
    });

    rootEl.querySelector('#psOocCheckGrid').addEventListener('change', (e) => {
      const chk = e.target.closest('[data-ps-ooc-preset]');
      rebuildOocPreview(chk ? chk.dataset.psOocPreset : null);
    });
    rootEl.querySelector('#psOocCustomLine').addEventListener('input', () => rebuildOocPreview(null));

    rootEl.querySelector('#psClearOocBtn').addEventListener('click', () => {
      rootEl.querySelectorAll('[data-ps-ooc-preset]').forEach((chk) => {
        chk.checked = false;
        const wrap = chk.closest('.ps-check-item');
        if (wrap) wrap.classList.remove('checked');
      });
      rootEl.querySelector('#psOocCustomLine').value = '';
      rootEl.querySelector('#psOocOutput').value = '';
    });

    rootEl.querySelector('#psCopyOocBtn').addEventListener('click', async () => {
      const text = rootEl.querySelector('#psOocOutput').value.trim();
      if (!text) return B.showToast('조립된 OOC 명령어가 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(text);
      B.showToast(ok ? 'OOC 명령어를 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    const saveAssembledOocToDrawer = () => {
      const text = rootEl.querySelector('#psOocOutput').value.trim();
      if (!text) return B.showToast('저장할 OOC 내용이 비어 있습니다.', 'error');
      const category = rootEl.querySelector('#psOocSaveCatSelect').value || '미분류';
      const titleInput = rootEl.querySelector('#psOocSaveTitleInput');
      const customTitle = titleInput.value.trim();

      const checkedLabels = [];
      rootEl.querySelectorAll('[data-ps-ooc-preset]:checked').forEach((chk) => {
        const found = OOC_PRESETS.find((p) => p.id === chk.dataset.psOocPreset);
        if (found) checkedLabels.push(found.label);
      });
      const fallbackText = text.replace(/^\[OOC:\s*/i, '').slice(0, 22);
      const autoTitle = checkedLabels.length > 0
        ? checkedLabels.slice(0, 2).join(' + ') + (checkedLabels.length > 2 ? ` 외 ${checkedLabels.length - 2}건` : '')
        : `즉석 OOC (${fallbackText}${text.length > 26 ? '…' : ''})`;
      const title = customTitle || autoTitle;

      const drawer = ensureOocDrawer();
      drawer.unshift({
        id: B.uid('drw'),
        category,
        title,
        note: '즉석 OOC 교정기에서 저장',
        text
      });
      titleInput.value = '';
      B.saveState(false, 'immediate');
      renderDrawerSection();
      B.showToast(`"${title}" 조합을 [${category}] 서랍에 저장했습니다!`, 'success');
    };

    rootEl.querySelector('#psSaveOocToDrawerBtn').addEventListener('click', saveAssembledOocToDrawer);
    rootEl.querySelector('#psOocSaveTitleInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) saveAssembledOocToDrawer();
    });
    rootEl.querySelector('#psGoDrawerBtn').addEventListener('click', () => {
      switchSubTab('drawer');
    });

    /* --- 2. OOC & Prompt Drawer Events --- */
    const openDrawerForm = (item = null) => {
      const box = rootEl.querySelector('#psDrawerFormBox');
      const cats = ensureOocDrawerCats();
      editingDrawerId = item ? item.id : null;
      rootEl.querySelector('#psDrawerFormTitle').textContent = item ? '✏️ OOC·프롬프트 수정' : '➕ 새 OOC·프롬프트 등록';
      const defaultCat = item
        ? (item.category || '미분류')
        : (drawerFilterCat !== '전체' && drawerFilterCat !== '미분류' && cats.includes(drawerFilterCat) ? drawerFilterCat : (cats[0] || '미분류'));
      populateCategorySelect(rootEl.querySelector('#psDrawerCatInput'), cats, defaultCat);
      rootEl.querySelector('#psDrawerTitleInput').value = item ? item.title : '';
      rootEl.querySelector('#psDrawerNoteInput').value = item ? (item.note || '') : '';
      rootEl.querySelector('#psDrawerTextInput').value = item ? item.text : '';
      box.classList.remove('hidden');
      rootEl.querySelector('#psDrawerTitleInput').focus();
    };

    rootEl.querySelector('#psToggleDrawerFormBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#psDrawerFormBox');
      if (!box.classList.contains('hidden') && !editingDrawerId) {
        box.classList.add('hidden');
      } else {
        openDrawerForm(null);
      }
    });

    rootEl.querySelector('#psCancelDrawerFormBtn').addEventListener('click', () => {
      editingDrawerId = null;
      rootEl.querySelector('#psDrawerFormBox').classList.add('hidden');
    });

    rootEl.querySelector('#psSaveDrawerBtn').addEventListener('click', () => {
      const category = rootEl.querySelector('#psDrawerCatInput').value || '미분류';
      const title = rootEl.querySelector('#psDrawerTitleInput').value.trim();
      const note = rootEl.querySelector('#psDrawerNoteInput').value.trim();
      const text = rootEl.querySelector('#psDrawerTextInput').value.trim();
      if (!title || !text) return B.showToast('제목과 본문을 모두 입력해 주세요.', 'error');

      const list = ensureOocDrawer();
      if (editingDrawerId) {
        const target = list.find((x) => x.id === editingDrawerId);
        if (target) {
          target.category = category;
          target.title = title;
          target.note = note;
          target.text = text;
        }
        B.showToast(`"${title}" 항목을 수정했습니다.`, 'success');
      } else {
        list.unshift({ id: B.uid('drw'), category, title, note, text });
        B.showToast(`"${title}" 항목을 서랍에 추가했습니다!`, 'success');
      }
      editingDrawerId = null;
      rootEl.querySelector('#psDrawerFormBox').classList.add('hidden');
      B.saveState(false, 'immediate');
      renderDrawerSection();
    });

    const addDrawerCategory = () => {
      const inp = rootEl.querySelector('#psDrawerNewCatInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 카테고리 이름을 입력해 주세요.', 'error');
      if (val === '전체' || val === '미분류') return B.showToast(`"${val}"은 예약된 이름입니다.`, 'error');
      const cats = ensureOocDrawerCats();
      if (cats.includes(val)) return B.showToast(`"${val}" 카테고리가 이미 있습니다.`, 'error');
      cats.push(val);
      inp.value = '';
      B.saveState(false, 'immediate');
      renderDrawerSection();
      B.showToast(`"${val}" 카테고리를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#psDrawerAddCatBtn').addEventListener('click', addDrawerCategory);
    rootEl.querySelector('#psDrawerNewCatInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addDrawerCategory();
    });

    rootEl.querySelector('#psDrawerFilterBar').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-ps-drawer-del-cat]');
      if (delBtn) {
        e.stopPropagation();
        const cat = delBtn.dataset.psDrawerDelCat;
        const list = ensureOocDrawer();
        const usedCount = list.filter((x) => x.category === cat).length;
        if (usedCount > 0) {
          const ok = await B.showConfirm(
            `"${cat}" 카테고리를 삭제할까요?\n(이 카테고리에 들어있던 항목 ${usedCount}개는 지워지지 않고 '미분류'로 이동됩니다.)`,
            { title: '카테고리 삭제', okText: '삭제', danger: true }
          );
          if (!ok) return;
          list.forEach((x) => { if (x.category === cat) x.category = '미분류'; });
        }
        ensureGlobalArchiveContainers().oocDrawerCats = ensureOocDrawerCats().filter((c) => c !== cat);
        if (drawerFilterCat === cat) drawerFilterCat = '전체';
        B.saveState(false, 'immediate');
        renderDrawerSection();
        B.showToast(`"${cat}" 카테고리를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-ps-drawer-cat]');
      if (!btn) return;
      drawerFilterCat = btn.dataset.psDrawerCat;
      renderDrawerSection();
    });

    rootEl.querySelector('#psDrawerSearchInput').addEventListener('input', (e) => {
      drawerSearchQuery = e.target.value;
      renderDrawerSection();
    });

    rootEl.querySelector('#psToggleDrawerSortBtn').addEventListener('click', () => {
      drawerSortMode = !drawerSortMode;
      if (drawerSortMode) {
        drawerSelectMode = false;
        selectedDrawerIds.clear();
      }
      renderDrawerSection();
    });
    rootEl.querySelector('#psExitDrawerSortBtn').addEventListener('click', () => {
      drawerSortMode = false;
      renderDrawerSection();
    });
    B.attachGridSorter({
      containerEl: rootEl.querySelector('#psDrawerGrid'),
      itemSelector: '.ps-lore-card',
      idAttr: 'data-ps-drawer-card-id',
      isEnabled: () => drawerSortMode,
      onReorder: (srcId, targetId, placeAfter) => {
        if (B.reorderArrayById(ensureOocDrawer(), srcId, targetId, placeAfter)) {
          B.saveState(false, 'immediate');
          renderDrawerSection();
        }
      }
    });

    rootEl.querySelector('#psToggleDrawerSelectBtn').addEventListener('click', () => {
      drawerSelectMode = !drawerSelectMode;
      if (drawerSelectMode) drawerSortMode = false;
      else selectedDrawerIds.clear();
      renderDrawerSection();
    });

    rootEl.querySelector('#psDrawerSelectAllChk').addEventListener('change', (e) => {
      const shouldCheck = e.target.checked;
      rootEl.querySelectorAll('[data-ps-drawer-card-id]').forEach((card) => {
        const id = card.dataset.psDrawerCardId;
        if (shouldCheck) selectedDrawerIds.add(id);
        else selectedDrawerIds.delete(id);
      });
      renderDrawerSection();
    });

    rootEl.querySelector('#psDrawerBulkMoveBtn').addEventListener('click', () => {
      if (selectedDrawerIds.size === 0) return B.showToast('먼저 이동할 항목을 체크해 주세요.', 'error');
      const targetCat = rootEl.querySelector('#psDrawerBulkCatSelect').value || '미분류';
      let moved = 0;
      ensureOocDrawer().forEach((item) => {
        if (selectedDrawerIds.has(item.id)) {
          item.category = targetCat;
          moved += 1;
        }
      });
      B.saveState(false, 'immediate');
      renderDrawerSection();
      B.showToast(`선택한 ${moved}개 항목을 [${targetCat}] 카테고리로 일괄 이동했습니다!`, 'success');
    });

    rootEl.querySelector('#psDrawerBulkCopyBtn').addEventListener('click', async () => {
      if (selectedDrawerIds.size === 0) return B.showToast('먼저 복사할 항목을 체크해 주세요.', 'error');
      const picked = ensureOocDrawer().filter((x) => selectedDrawerIds.has(x.id));
      const combined = picked.map((x) => x.text).join('\n\n');
      const ok = await B.copyToClipboard(combined);
      B.showToast(ok ? `선택한 ${picked.length}개 항목 본문을 합쳐서 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#psDrawerBulkDeleteBtn').addEventListener('click', async () => {
      if (selectedDrawerIds.size === 0) return B.showToast('먼저 삭제할 항목을 체크해 주세요.', 'error');
      const count = selectedDrawerIds.size;
      const ok = await B.showConfirm(`선택한 서랍 항목 ${count}개를 한꺼번에 삭제할까요?`, {
        title: '서랍 일괄 삭제',
        okText: `${count}개 삭제`,
        danger: true
      });
      if (!ok) return;
      ensureGlobalArchiveContainers().oocDrawer = ensureOocDrawer().filter((x) => !selectedDrawerIds.has(x.id));
      selectedDrawerIds.clear();
      B.saveState(false, 'immediate');
      renderDrawerSection();
      B.showToast(`서랍 항목 ${count}개를 일괄 삭제했습니다.`);
    });

    rootEl.querySelector('#psDrawerGrid').addEventListener('click', async (e) => {
      if (drawerSelectMode) {
        const card = e.target.closest('[data-ps-drawer-card-id]');
        if (!card) return;
        const id = card.dataset.psDrawerCardId;
        if (selectedDrawerIds.has(id)) selectedDrawerIds.delete(id);
        else selectedDrawerIds.add(id);
        renderDrawerSection();
        return;
      }
      const btn = e.target.closest('[data-ps-drawer-action]');
      if (!btn) return;
      const list = ensureOocDrawer();
      const item = list.find((x) => x.id === btn.dataset.drawerId);
      if (!item) return;
      const act = btn.dataset.psDrawerAction;
      if (act === 'move-up' || act === 'move-down') {
        const visibleIds = [...rootEl.querySelectorAll('#psDrawerGrid [data-ps-drawer-card-id]')].map((el) => el.dataset.psDrawerCardId);
        if (B.stepArrayById(list, item.id, act === 'move-up' ? -1 : 1, visibleIds)) {
          B.saveState(false, 'immediate');
          renderDrawerSection();
        }
      } else if (act === 'copy') {
        const ok = await B.copyToClipboard(item.text);
        B.showToast(ok ? `"${item.title}" 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'edit') {
        openDrawerForm(item);
      } else if (act === 'delete') {
        const ok = await B.showConfirm(`"${item.title}" 항목을 서랍에서 삭제할까요?`, { title: '항목 삭제', okText: '삭제', danger: true });
        if (!ok) return;
        ensureGlobalArchiveContainers().oocDrawer = list.filter((x) => x.id !== item.id);
        B.saveState(false, 'immediate');
        renderDrawerSection();
        B.showToast('삭제했습니다.');
      }
    });

    /* --- 3. Shared Personas Events --- */
    const openSpForm = (item = null) => {
      const box = rootEl.querySelector('#psSpFormBox');
      const groups = ensureSharedPersonaGroups();
      editingSpId = item ? item.id : null;
      rootEl.querySelector('#psSpFormTitle').textContent = item ? '✏️ 공용 페르소나 수정' : '➕ 새 공용 페르소나 등록';
      const defaultGrp = item
        ? (item.group || '미분류')
        : (spFilterGroup !== '전체' && spFilterGroup !== '미분류' && groups.includes(spFilterGroup) ? spFilterGroup : (groups[0] || '미분류'));
      populateCategorySelect(rootEl.querySelector('#psSpGroupInput'), groups, defaultGrp);
      rootEl.querySelector('#psSpTitleInput').value = item ? item.title : '';
      rootEl.querySelector('#psSpNoteInput').value = item ? (item.note || '') : '';
      rootEl.querySelector('#psSpTextInput').value = item ? item.text : '';
      box.classList.remove('hidden');
      rootEl.querySelector('#psSpTitleInput').focus();
    };

    rootEl.querySelector('#psToggleSpFormBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#psSpFormBox');
      if (!box.classList.contains('hidden') && !editingSpId) {
        box.classList.add('hidden');
      } else {
        openSpForm(null);
      }
    });

    rootEl.querySelector('#psCancelSpFormBtn').addEventListener('click', () => {
      editingSpId = null;
      rootEl.querySelector('#psSpFormBox').classList.add('hidden');
    });

    rootEl.querySelector('#psSaveSpBtn').addEventListener('click', () => {
      const group = rootEl.querySelector('#psSpGroupInput').value || '미분류';
      const title = rootEl.querySelector('#psSpTitleInput').value.trim();
      const note = rootEl.querySelector('#psSpNoteInput').value.trim();
      const text = rootEl.querySelector('#psSpTextInput').value.trim();
      if (!title || !text) return B.showToast('이름과 본문을 모두 입력해 주세요.', 'error');

      const list = ensureSharedPersonas();
      if (editingSpId) {
        const target = list.find((x) => x.id === editingSpId);
        if (target) {
          target.group = group;
          target.title = title;
          target.note = note;
          target.text = text;
        }
        B.showToast(`"${title}" 페르소나를 수정했습니다.`, 'success');
      } else {
        list.unshift({ id: B.uid('spn'), group, title, note, text });
        B.showToast(`"${title}" 공용 페르소나를 저장했습니다!`, 'success');
      }
      editingSpId = null;
      rootEl.querySelector('#psSpFormBox').classList.add('hidden');
      B.saveState(false, 'immediate');
      renderSharedPersonaSection();
    });

    const addSpGroup = () => {
      const inp = rootEl.querySelector('#psSpNewGroupInput');
      const val = inp.value.trim();
      if (!val) return B.showToast('추가할 카테고리 이름을 입력해 주세요.', 'error');
      if (val === '전체' || val === '미분류') return B.showToast(`"${val}"은 예약된 이름입니다.`, 'error');
      const groups = ensureSharedPersonaGroups();
      if (groups.includes(val)) return B.showToast(`"${val}" 카테고리가 이미 있습니다.`, 'error');
      groups.push(val);
      inp.value = '';
      B.saveState(false, 'immediate');
      renderSharedPersonaSection();
      B.showToast(`"${val}" 카테고리를 추가했습니다!`, 'success');
    };

    rootEl.querySelector('#psSpAddGroupBtn').addEventListener('click', addSpGroup);
    rootEl.querySelector('#psSpNewGroupInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.isComposing) addSpGroup();
    });

    rootEl.querySelector('#psSpFilterBar').addEventListener('click', async (e) => {
      const delBtn = e.target.closest('[data-ps-sp-del-group]');
      if (delBtn) {
        e.stopPropagation();
        const grp = delBtn.dataset.psSpDelGroup;
        const list = ensureSharedPersonas();
        const usedCount = list.filter((x) => x.group === grp).length;
        if (usedCount > 0) {
          const ok = await B.showConfirm(
            `"${grp}" 카테고리를 삭제할까요?\n(이 카테고리에 들어있던 페르소나 ${usedCount}개는 지워지지 않고 '미분류'로 이동됩니다.)`,
            { title: '카테고리 삭제', okText: '삭제', danger: true }
          );
          if (!ok) return;
          list.forEach((x) => { if (x.group === grp) x.group = '미분류'; });
        }
        ensureGlobalArchiveContainers().sharedPersonaGroups = ensureSharedPersonaGroups().filter((g) => g !== grp);
        if (spFilterGroup === grp) spFilterGroup = '전체';
        B.saveState(false, 'immediate');
        renderSharedPersonaSection();
        B.showToast(`"${grp}" 카테고리를 삭제했습니다.`);
        return;
      }
      const btn = e.target.closest('[data-ps-sp-group]');
      if (!btn) return;
      spFilterGroup = btn.dataset.psSpGroup;
      renderSharedPersonaSection();
    });

    rootEl.querySelector('#psSpSearchInput').addEventListener('input', (e) => {
      spSearchQuery = e.target.value;
      renderSharedPersonaSection();
    });

    rootEl.querySelector('#psToggleSpSortBtn').addEventListener('click', () => {
      spSortMode = !spSortMode;
      if (spSortMode) {
        spSelectMode = false;
        selectedSpIds.clear();
      }
      renderSharedPersonaSection();
    });
    rootEl.querySelector('#psExitSpSortBtn').addEventListener('click', () => {
      spSortMode = false;
      renderSharedPersonaSection();
    });
    B.attachGridSorter({
      containerEl: rootEl.querySelector('#psSpGrid'),
      itemSelector: '.ps-lore-card',
      idAttr: 'data-ps-sp-card-id',
      isEnabled: () => spSortMode,
      onReorder: (srcId, targetId, placeAfter) => {
        if (B.reorderArrayById(ensureSharedPersonas(), srcId, targetId, placeAfter)) {
          B.saveState(false, 'immediate');
          renderSharedPersonaSection();
        }
      }
    });

    rootEl.querySelector('#psToggleSpSelectBtn').addEventListener('click', () => {
      spSelectMode = !spSelectMode;
      if (spSelectMode) spSortMode = false;
      else selectedSpIds.clear();
      renderSharedPersonaSection();
    });

    rootEl.querySelector('#psSpSelectAllChk').addEventListener('change', (e) => {
      const shouldCheck = e.target.checked;
      rootEl.querySelectorAll('[data-ps-sp-card-id]').forEach((card) => {
        const id = card.dataset.psSpCardId;
        if (shouldCheck) selectedSpIds.add(id);
        else selectedSpIds.delete(id);
      });
      renderSharedPersonaSection();
    });

    rootEl.querySelector('#psSpBulkMoveBtn').addEventListener('click', () => {
      if (selectedSpIds.size === 0) return B.showToast('먼저 이동할 페르소나를 체크해 주세요.', 'error');
      const targetGrp = rootEl.querySelector('#psSpBulkCatSelect').value || '미분류';
      let moved = 0;
      ensureSharedPersonas().forEach((item) => {
        if (selectedSpIds.has(item.id)) {
          item.group = targetGrp;
          moved += 1;
        }
      });
      B.saveState(false, 'immediate');
      renderSharedPersonaSection();
      B.showToast(`선택한 ${moved}개 페르소나를 [${targetGrp}] 카테고리로 일괄 이동했습니다!`, 'success');
    });

    rootEl.querySelector('#psSpBulkDeleteBtn').addEventListener('click', async () => {
      if (selectedSpIds.size === 0) return B.showToast('먼저 삭제할 페르소나를 체크해 주세요.', 'error');
      const count = selectedSpIds.size;
      const ok = await B.showConfirm(`선택한 공용 페르소나 ${count}개를 한꺼번에 삭제할까요?`, {
        title: '공용 페르소나 일괄 삭제',
        okText: `${count}개 삭제`,
        danger: true
      });
      if (!ok) return;
      ensureGlobalArchiveContainers().sharedPersonas = ensureSharedPersonas().filter((x) => !selectedSpIds.has(x.id));
      selectedSpIds.clear();
      B.saveState(false, 'immediate');
      renderSharedPersonaSection();
      B.showToast(`공용 페르소나 ${count}개를 일괄 삭제했습니다.`);
    });

    rootEl.querySelector('#psSpGrid').addEventListener('click', async (e) => {
      if (spSelectMode) {
        const card = e.target.closest('[data-ps-sp-card-id]');
        if (!card) return;
        const id = card.dataset.psSpCardId;
        if (selectedSpIds.has(id)) selectedSpIds.delete(id);
        else selectedSpIds.add(id);
        renderSharedPersonaSection();
        return;
      }
      const btn = e.target.closest('[data-ps-shared-action]');
      if (!btn) return;
      const list = ensureSharedPersonas();
      const item = list.find((x) => x.id === btn.dataset.sharedId);
      if (!item) return;
      const act = btn.dataset.psSharedAction;
      if (act === 'move-up' || act === 'move-down') {
        const visibleIds = [...rootEl.querySelectorAll('#psSpGrid [data-ps-sp-card-id]')].map((el) => el.dataset.psSpCardId);
        if (B.stepArrayById(list, item.id, act === 'move-up' ? -1 : 1, visibleIds)) {
          B.saveState(false, 'immediate');
          renderSharedPersonaSection();
        }
      } else if (act === 'copy') {
        const ok = await B.copyToClipboard(item.text);
        B.showToast(ok ? `"${item.title}" 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'send-conv') {
        const pd = ensureWorkPluginData().persona;
        pd.master = item.text;
        rootEl.querySelector('#psMasterInput').value = item.text;
        B.saveState(false, 'immediate');
        updatePersonaBadges();
        switchSubTab('persona');
        B.showToast(`"${item.title}"을 작품별 변환기 마스터 칸으로 보냈습니다!`, 'success');
      } else if (act === 'edit') {
        openSpForm(item);
      } else if (act === 'delete') {
        const ok = await B.showConfirm(`"${item.title}" 공용 페르소나를 삭제할까요?`, { title: '페르소나 삭제', okText: '삭제', danger: true });
        if (!ok) return;
        ensureGlobalArchiveContainers().sharedPersonas = list.filter((x) => x.id !== item.id);
        B.saveState(false, 'immediate');
        renderSharedPersonaSection();
        B.showToast('삭제했습니다.');
      }
    });

    /* --- 4. Work-specific Persona Converter Events --- */
    rootEl.querySelector('#psMasterInput').addEventListener('input', (e) => {
      ensureWorkPluginData().persona.master = e.target.value;
      B.saveState(false, 'debounce');
      updatePersonaBadges();
    });

    rootEl.querySelector('#psTargetChars').addEventListener('input', () => {
      updatePersonaBadges();
      B.saveState(false, 'debounce');
    });

    rootEl.querySelector('#psConvertMode').addEventListener('change', (e) => {
      ensureWorkPluginData().persona.mode = e.target.value;
      B.saveState(false, 'immediate');
    });

    rootEl.querySelector('#psOutputInput').addEventListener('input', (e) => {
      ensureWorkPluginData().persona.output = e.target.value;
      B.saveState(false, 'debounce');
      updatePersonaBadges();
    });

    rootEl.addEventListener('click', (e) => {
      const pBtn = e.target.closest('[data-ps-preset]');
      if (!pBtn) return;
      const [charsStr, mode] = pBtn.dataset.psPreset.split('|');
      const pd = ensureWorkPluginData().persona;
      pd.targetChars = parseInt(charsStr, 10) || 500;
      pd.mode = mode;
      rootEl.querySelector('#psTargetChars').value = pd.targetChars;
      rootEl.querySelector('#psConvertMode').value = pd.mode;
      B.saveState(false, 'immediate');
      updatePersonaBadges();
      B.showToast(`${pd.targetChars}자 변환 프리셋을 적용했습니다.`);
    });

    rootEl.querySelector('#psCopyManualPromptBtn').addEventListener('click', async () => {
      const master = rootEl.querySelector('#psMasterInput').value.trim();
      if (!master) return B.showToast('먼저 마스터 페르소나를 입력해 주세요.', 'error');
      const target = parseInt(rootEl.querySelector('#psTargetChars').value, 10) || 500;
      const mode = rootEl.querySelector('#psConvertMode').value;
      const promptText = buildPersonaPrompt(master, target, mode);
      const ok = await B.copyToClipboard(promptText);
      B.showToast(ok ? `${target}자 페르소나 변환 프롬프트를 복사했습니다!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#psRunConvertBtn').addEventListener('click', async () => {
      const work = B.getActiveWork();
      const master = rootEl.querySelector('#psMasterInput').value.trim();
      if (!master) return B.showToast('먼저 마스터 페르소나를 입력해 주세요.', 'error');
      const target = parseInt(rootEl.querySelector('#psTargetChars').value, 10) || 500;
      const mode = rootEl.querySelector('#psConvertMode').value;

      const btn = rootEl.querySelector('#psRunConvertBtn');
      const spinner = rootEl.querySelector('#psConvertSpinner');
      btn.disabled = true;
      spinner.classList.remove('hidden');
      try {
        const promptText = buildPersonaPrompt(master, target, mode);
        const result = await B.callGeminiAPI(promptText, null, { rawOutput: true });
        const cleaned = mode === 'ko-bullet' ? B.cleanForbiddenSymbols(result) : result.trim();
        const targetWork = B.getState().works.find((w) => w.id === work.id) || work;
        if (!targetWork.pluginData) targetWork.pluginData = {};
        if (!targetWork.pluginData.persona) targetWork.pluginData.persona = { master, targetChars: target, mode, output: '', slots: [] };
        targetWork.pluginData.persona.output = cleaned;
        B.saveState(false, 'immediate');
        if (B.getActiveWork().id === work.id) {
          rootEl.querySelector('#psOutputInput').value = cleaned;
          updatePersonaBadges();
        }
        B.showToast(`페르소나 변환 완료! (${cleaned.length} / ${target}자)`, 'success');
      } catch (err) {
        B.showToast(`변환 실패: ${err.message}`, 'error');
      } finally {
        btn.disabled = false;
        spinner.classList.add('hidden');
      }
    });

    rootEl.querySelector('#psCopyOutputBtn').addEventListener('click', async () => {
      const text = rootEl.querySelector('#psOutputInput').value.trim();
      if (!text) return B.showToast('복사할 변환 결과가 비어 있습니다.', 'error');
      const ok = await B.copyToClipboard(text);
      B.showToast(ok ? '변환된 페르소나를 복사했습니다!' : '복사에 실패했습니다.', ok ? 'success' : 'error');
    });

    rootEl.querySelector('#psCleanOutputBtn').addEventListener('click', () => {
      const box = rootEl.querySelector('#psOutputInput');
      if (!box.value.trim()) return B.showToast('세탁할 내용이 없습니다.', 'error');
      const cleaned = B.cleanForbiddenSymbols(box.value);
      box.value = cleaned;
      ensureWorkPluginData().persona.output = cleaned;
      B.saveState(false, 'immediate');
      updatePersonaBadges();
      B.showToast('금지 기호와 줄 끝 마침표를 정리했습니다!', 'success');
    });

    rootEl.querySelector('#psSaveSlotBtn').addEventListener('click', () => {
      const text = rootEl.querySelector('#psOutputInput').value.trim();
      if (!text) return B.showToast('저장할 변환 결과가 비어 있습니다.', 'error');
      const modeMap = { 'ko-bullet': '개조식', 'ko-prose': '서술형', 'en-compact': '영문본' };
      const modeLabel = modeMap[rootEl.querySelector('#psConvertMode').value] || '버전';
      const label = `${text.length}자 ${modeLabel}`;
      const pd = ensureWorkPluginData().persona;
      if (!Array.isArray(pd.slots)) pd.slots = [];
      pd.slots.unshift({ id: B.uid('ps'), label, text });
      B.saveState(false, 'immediate');
      renderPersonaSlots();
      B.showToast(`"${label}" 슬롯으로 저장했습니다!`, 'success');
    });

    rootEl.querySelector('#psSlotList').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-ps-slot-action]');
      if (!btn) return;
      const pd = ensureWorkPluginData().persona;
      const slot = (pd.slots || []).find((s) => s.id === btn.dataset.slotId);
      if (!slot) return;
      const act = btn.dataset.psSlotAction;
      if (act === 'copy') {
        const ok = await B.copyToClipboard(slot.text);
        B.showToast(ok ? `"${slot.label}" 복사 완료!` : '복사에 실패했습니다.', ok ? 'success' : 'error');
      } else if (act === 'load') {
        rootEl.querySelector('#psOutputInput').value = slot.text;
        pd.output = slot.text;
        B.saveState(false, 'immediate');
        updatePersonaBadges();
        B.showToast('편집창으로 불러왔습니다.');
      } else if (act === 'delete') {
        pd.slots = pd.slots.filter((s) => s.id !== slot.id);
        B.saveState(false, 'immediate');
        renderPersonaSlots();
      }
    });
  }

  /* ---------- Register Tab into Studio ---------- */
  B.registerTab({
    id: 'persona',
    label: '🎛️ 세팅실',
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
      renderAll();
    },
    onStateReload() {
      renderAll();
    }
  });
})();
