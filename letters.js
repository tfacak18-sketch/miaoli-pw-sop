// 公文範本共用元件：小抄、真實原例與挖空切換、填寫、複製。資料來自 templates_data.js
window.Letters = (() => {
  const VAR = /\{\{([^{}|]*)\|([^{}]*)\}\}/g;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]));
  const get = id => TEMPLATE_DATA.find(t => t.id === id);
  const TYPE_STYLE = { '函':'bg-blue-50 text-blue-800 border-blue-200', '書函':'bg-sky-50 text-sky-800 border-sky-200', '大簽':'bg-violet-50 text-violet-800 border-violet-200', '簡簽':'bg-fuchsia-50 text-fuchsia-800 border-fuchsia-200', '公文簽註單':'bg-amber-50 text-amber-900 border-amber-200', '會議紀錄':'bg-emerald-50 text-emerald-800 border-emerald-200', '會勘紀錄':'bg-teal-50 text-teal-800 border-teal-200' };
  const L = { mode: {}, fill: {}, hl: esc, open: null, tab: null };
  const mode = id => L.mode[id] || 'real';
  const example = t => t.body.replace(VAR, (m, n, v) => v);
  const text = id => mode(id) === 'real' ? example(get(id)) : get(id).body.replace(VAR, (m, n) => (L.fill[id] || {})[n] || '{{' + n + '}}');
  const badge = t => `<span class="shrink-0 mt-0.5 px-2 py-0.5 rounded-md text-xs font-bold border ${TYPE_STYLE[t.type] || 'bg-slate-50 text-slate-700 border-slate-300'}">${t.type}</span>`;

  function body(t) {
    return t.body.split('\n').map(l => {
      const lab = l.match(/^(簽　於|敬會|主旨|說明|擬辦|正本|副本|敬陳)/);
      let out = '', last = 0;
      l.replace(VAR, (x, n, v, i) => {
        out += esc(l.slice(last, i)); last = i + x.length;
        if (mode(t.id) === 'real') out += `<span class="val">${esc(v)}</span>`;
        else { const f = (L.fill[t.id] || {})[n]; out += `<span class="var ${f ? 'done' : ''}" contenteditable="true" spellcheck="false" role="textbox" aria-label="${esc(n)}" data-t="${t.id}" data-n="${esc(n)}">${esc(f || '{{' + n + '}}')}</span>`; }
      });
      out += esc(l.slice(last));
      if (lab) out = out.replace(lab[0], `<span class="lbl">${lab[0]}</span>`);
      return `<span class="ln">${out}</span>`;
    }).join('');
  }

  function inner(t) {
    const m = mode(t.id), real = t.origin === 'nas' ? '真實原例' : '示範填寫';
    const row = (k, v) => `<div class="min-w-0"><dt class="text-xs text-slate-500">${k}</dt><dd class="text-sm font-bold text-slate-900 leading-6">${esc(v)}</dd></div>`;
    const no = /^\d+$/.test(t.sys.fileNo) ? `0115/${t.sys.fileNo}/01` : t.sys.fileNo;
    const tab = (k, s) => `<button onclick="Letters.setMode('${t.id}','${k}')" aria-pressed="${m === k}" class="px-3.5 py-2 rounded-lg text-sm font-bold ${m === k ? 'bg-white shadow text-slate-900' : 'text-slate-600'}">${s}</button>`;
    return `<section class="rounded-xl bg-slate-50 border border-slate-200 p-4"><h4 class="text-sm font-black mb-2.5">📌 上公文系統設定小抄</h4>
        <dl class="grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-3">${row('檔號（年度自行更換）', no)}${row('保存年限', t.sys.keep)}${row('會辦順序', t.sys.route)}${row('核章', t.sys.sign)}<div class="col-span-2">${row('正副本與附件', t.sys.send)}</div></dl></section>
      <div class="mt-4 flex flex-wrap items-center gap-2">
        <div class="inline-flex rounded-xl bg-slate-100 p-1" role="group" aria-label="切換顯示">${tab('real', real)}${tab('blank', '挖空範本')}</div>
        <button onclick="Letters.copyText('${t.id}')" class="px-4 py-2.5 rounded-xl text-sm font-bold bg-blue-600 text-white hover:bg-blue-700">📋 一鍵複製全文</button>
        <button onclick="Letters.copyPrompt('${t.id}')" class="px-4 py-2.5 rounded-xl text-sm font-bold bg-white border border-slate-300 text-slate-700 hover:border-slate-500">複製 Gemini 提示詞</button>
        ${m === 'blank' ? `<button onclick="Letters.reset('${t.id}')" class="px-3 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-900">清除填寫</button>` : ''}
      </div>
      ${m === 'blank' ? `<p class="mt-2.5 text-sm text-amber-800">點黃色欄位直接打字，同名欄位會一起更新。填好再按複製。</p>` : ''}
      <div class="doc mt-3 rounded-xl border border-slate-300 bg-white px-4 sm:px-8 py-6">${body(t)}</div>
      <p class="mt-2 text-xs text-slate-500">來源：${esc(t.source)}</p>
      ${formChips(formsOf(t.id))}
      <section class="mt-4 rounded-xl border-l-4 border-amber-400 bg-amber-50 px-4 sm:px-5 py-4"><h4 class="text-sm font-black text-amber-950 mb-2">✨ 撰寫亮點與審稿防退件眉角</h4><ul class="space-y-1.5 text-[15px] leading-7 text-slate-800 list-disc pl-5">${t.tips.map(x => `<li>${L.hl(x)}</li>`).join('')}</ul></section>`;
  }
  // 表單下載
  const FORMS = typeof TEMPLATE_FORMS === 'undefined' ? [] : TEMPLATE_FORMS;
  const formLink = f => `href="./forms/${f.file}" download="${esc(f.name)}.${f.file.split('.').pop()}"`;
  const formTag = f => /docx$/.test(f.file) ? '<span class="shrink-0 mt-0.5 px-2 py-0.5 rounded-md text-xs font-bold border bg-blue-50 text-blue-800 border-blue-200">Word</span>' : '<span class="shrink-0 mt-0.5 px-2 py-0.5 rounded-md text-xs font-bold border bg-emerald-50 text-emerald-800 border-emerald-200">Excel</span>';
  const formRow = f => `<div id="f-${f.id}" class="flex flex-col sm:flex-row sm:items-start gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 scroll-mt-28"><div class="flex-1 min-w-0 flex items-start gap-3">${formTag(f)}<div class="min-w-0"><div class="text-[15px] font-bold text-slate-900 leading-7">${L.hl(f.when)}</div><div class="text-[14px] text-slate-700 leading-6">${L.hl(f.name)}<span class="text-slate-500">，${esc(f.who)}填寫</span></div><div class="text-[13px] text-slate-600 leading-6">${L.hl(f.note)}</div></div></div><a ${formLink(f)} class="shrink-0 self-start px-4 py-2 rounded-lg text-sm font-bold bg-slate-900 text-white hover:bg-slate-700">下載表單</a></div>`;
  const formsOf = id => FORMS.filter(f => f.t.includes(id));
  const formsIn = c => FORMS.filter(f => f.ch.includes(c));
  const formChips = l => l.length ? `<div class="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"><h4 class="text-sm font-black text-slate-900 mb-2">這篇公文常搭配的空白表單</h4><div class="flex flex-wrap gap-2">${l.map(f => `<a ${formLink(f)} class="px-3 py-1.5 rounded-lg text-[13px] font-bold bg-white border border-slate-300 text-slate-800 hover:border-slate-600">下載 ${esc(f.name)}</a>`).join('')}</div></div>` : '';
  const detail = t => `<div data-letter="${t.id}">${inner(t)}</div>`;
  const refresh = id => document.querySelectorAll(`[data-letter="${id}"]`).forEach(e => { e.innerHTML = inner(get(id)); });

  // 填寫欄位
  const field = e => e.target.closest && e.target.closest('.var');
  document.addEventListener('focusin', e => { const v = field(e); if (v && !v.classList.contains('done')) { const r = document.createRange(); r.selectNodeContents(v); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } });
  document.addEventListener('beforeinput', e => { if (field(e) && /insertParagraph|insertLineBreak/.test(e.inputType)) e.preventDefault(); });
  document.addEventListener('paste', e => { if (field(e)) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')); } });
  document.addEventListener('input', e => {
    const v = field(e); if (!v) return;
    const { t, n } = v.dataset, ph = '{{' + n + '}}';
    if (v.textContent !== ph && v.textContent.includes(ph)) { v.textContent = v.textContent.replace(ph, ''); const r = document.createRange(); r.selectNodeContents(v); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
    const x = v.textContent; (L.fill[t] = L.fill[t] || {})[n] = x;
    document.querySelectorAll('.var').forEach(o => { if (o.dataset.t === t && o.dataset.n === n) { if (o !== v) o.textContent = x || ph; o.classList.toggle('done', !!x); } });
  });
  document.addEventListener('focusout', e => { const v = field(e); if (v && !v.textContent.trim()) { v.textContent = '{{' + v.dataset.n + '}}'; v.classList.remove('done'); if (L.fill[v.dataset.t]) delete L.fill[v.dataset.t][v.dataset.n]; } });

  // 複製
  let toast, timer;
  async function copy(s, msg) {
    let ok = false;
    try { await navigator.clipboard.writeText(s); ok = true; }
    catch (e) { const a = document.createElement('textarea'); a.value = s; a.style.position = 'fixed'; a.style.opacity = 0; document.body.appendChild(a); a.select(); ok = document.execCommand('copy'); a.remove(); }
    if (!toast) { toast = document.createElement('div'); toast.setAttribute('role', 'status'); toast.className = 'fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-slate-900 text-white text-sm font-bold shadow-xl pointer-events-none transition-opacity'; document.body.appendChild(toast); }
    toast.textContent = ok ? msg : '複製失敗，請手動選取文字'; toast.style.opacity = 1; clearTimeout(timer); timer = setTimeout(() => toast.style.opacity = 0, 2200);
  }
  const copyText = id => copy(text(id), mode(id) === 'real' ? '已複製，記得換成本案資料' : '已複製挖空範本');
  const copyPrompt = id => copy(`@public-works-review 請先審查我上傳的附件，再用「${get(id).title}」範本產出完整${get(id).type}。附件看得到的資料直接帶入，看不到的欄位用【待填】標示，並列出上公文系統的檔號、保存年限、會辦順序。`, '已複製提示詞，貼到 Gemini 並附上檔案');
  const askPrompt = q => `@public-works-review 請用工務組股長的角度回答我：\n${q}\n\n先講結論和我現在該做什麼，再列依據、應備文件、會辦順序和期限，需要發文就直接給我可以複製的公文全文。`;

  // 白話問句找公文：用兩字詞比對情況說明、標題與關鍵字
  let idf;
  const ALIAS = [[/太慢|很慢|趕不上|拖延/, '進度落後'], [/電線桿|自來水管|台電|台水/, '電桿管線遷移'], [/抱怨|投訴|檢舉|反映|1999/, '民眾陳情'], [/裂|漏水|破掉|壞掉/, '損壞'], [/塌|沖走|沖毀|(渠道|水溝|水路).*(壞|破|斷)/, '授權 站長決行 緊急派工 搶險搶修通知單'], [/主計.*(退|問)|退.*主計/, '請款 估驗 附記欄'], [/加做|多做|順便做|追加/, '變更設計 新增項目 議價'], [/保險|保單/, '保險 到期 加保'], [/(發|寄|打|寫)錯|錯.*(寄出|發出|發文|寄了)|(寄出|發出|發文).*錯/, '更正 已發文 發錯 寫錯'], [/不合格|有問題|沒過|不通過/, '不符改善'], [/^(?!.*(陳情|民眾|回覆)).*(沒做完|做不完|超過期限|來不及)/, '逾期違約金'], [/(陳情|民眾).*(來不及|延後|超過|還沒回)/, '陳情 延長 告知'], [/水源|斷水|沒水|馬上修|馬上要修|緊急/, '授權 站長決行 緊急派工'], [/鄰居|隔壁|民宅|鄰房/, '鄰房鑑定 鄰損'], [/退回|寫錯|有錯|補件|補正/, '補正 檢還 審查意見 退件'], [/驗收/, '派驗收'], [/請款|付錢/, '請款 估驗 附記欄'], [/換人/, '更換人員'], [/豪雨|淹水|災害/, '颱風搶險'], [/下雨|泥濘|天氣/, '下雨展延'], [/錢不夠|沒錢|沒有錢/, '爭取經費補助'], [/錢下來|撥款/, '配合款支票'], [/私人土地|別人的地/, '私有地地主'], [/法院|官司|律師/, '訴訟判決']];
  const STOP = /不知道|想知道|我要辦|我要|怎麼辦|怎麼寫|怎麼|如何|什麼|可以嗎|該怎|要寄|請問/g;
  const grams = s => { const a = s.replace(/臺/g, '台').replace(/污/g, '汙').replace(/[^\p{L}\p{N}]/gu, ' ').split(/\s+/); return [...new Set(a.flatMap(w => w.length < 3 ? (w.length === 2 ? [w] : []) : [...Array(w.length - 1).keys()].map(i => w.slice(i, i + 2))))]; };
  function suggest(q, n = 6) {
    if (!idf) { idf = {}; TEMPLATE_DATA.forEach(t => { t._w = new Set(grams(t.when.replace(STOP, ' '))); t._k = new Set(grams(t.title + ' ' + t.keywords.join(' '))); new Set([...t._w, ...t._k]).forEach(g => idf[g] = (idf[g] || 0) + 1); }); }
    const N = TEMPLATE_DATA.length, G = grams(q.replace(STOP, ' ') + ' ' + ALIAS.filter(a => a[0].test(q)).map(a => a[1]).join(' ')).filter(g => idf[g]);
    return TEMPLATE_DATA.map(t => [G.reduce((s, g) => s + ((t._w.has(g) ? 1.5 : 0) + (t._k.has(g) ? 1 : 0)) * Math.log(1 + N / idf[g]), 0), t]).filter(x => x[0] > 2.5).sort((a, b) => b[0] - a[0]).slice(0, n).map(x => x[1]);
  }

  // SOP 章節頁的公文區
  function row(t) {
    const o = L.open === t.id;
    return `<article id="lt-${t.id}" class="rounded-2xl border ${o ? 'border-blue-400 shadow-md' : 'border-slate-200 hover:border-blue-300'} scroll-mt-24">
      <div class="flex items-start gap-2 p-3 sm:p-4">
        <button onclick="Letters.toggle('${t.id}')" aria-expanded="${o}" class="flex-1 min-w-0 text-left flex items-start gap-3">${badge(t)}<span class="min-w-0"><span class="block text-[15px] font-bold text-slate-900 leading-7">${esc(t.when)}</span><span class="block text-[13px] text-slate-500 leading-6">${esc(t.title)}</span></span></button>
        <button onclick="Letters.copyText('${t.id}')" class="shrink-0 px-3 py-2 rounded-lg text-xs font-bold bg-blue-600 text-white hover:bg-blue-700" aria-label="複製${esc(t.title)}">複製</button>
        <button onclick="Letters.toggle('${t.id}')" class="shrink-0 px-3 py-2 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200">${o ? '收合' : '展開'}</button>
      </div>${o ? `<div class="px-3 sm:px-5 pb-5 pt-4 border-t border-slate-100">${detail(t)}</div>` : ''}</article>`;
  }
  let sop = '01';
  const chapter = id => (SOP_LETTERS[id] || []).map(get);
  function sectionInner() {
    const own = chapter(sop), tab = L.tab || (own.length ? 'own' : 'all');
    const b = (k, s) => `<button onclick="Letters.setTab('${k}')" aria-pressed="${tab === k}" class="px-3.5 py-2 rounded-lg text-sm font-bold ${tab === k ? 'bg-white shadow text-slate-900' : 'text-slate-600'}">${s}</button>`;
    return `<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
        <div><h3 class="text-base sm:text-lg font-black text-slate-900">📝 簽核公文，直接複製貼上</h3>
        <p class="text-[13px] text-slate-600 mt-1 leading-6">找到你遇到的情況，按「複製」就能貼進公文系統。展開可以看會辦順序、檔號，也能填空後再複製。</p></div>
        <div class="inline-flex rounded-xl bg-slate-100 p-1 self-start shrink-0" role="group" aria-label="公文範圍">${own.length ? b('own', `這個步驟 ${own.length} 篇`) : ''}${b('all', `全部情況 ${TEMPLATE_DATA.length} 篇`)}</div></div>
      ${tab === 'own' ? `<div class="space-y-2.5">${own.map(row).join('')}</div>`
        : `<div class="space-y-2.5">${TEMPLATE_SITUATIONS.map(([n, ids]) => { const o = ids.includes(L.open) || L.group === n; return `<details class="group rounded-2xl border border-slate-200 bg-slate-50" ${o ? 'open' : ''}><summary class="cursor-pointer px-4 py-3 text-[15px] font-bold text-slate-900">${n}<span class="ml-2 text-[13px] font-medium text-slate-500">${ids.length} 篇</span></summary><div class="px-2 sm:px-3 pb-3 space-y-2.5 [&>article]:bg-white">${ids.map(get).map(row).join('')}</div></details>`; }).join('')}</div>`}
      ${formsIn(sop).length ? `<details class="rounded-2xl border border-slate-200 bg-slate-50" ${L.formsOpen === false ? '' : 'open'} ontoggle="Letters.formsOpen = this.open"><summary class="cursor-pointer px-4 py-3 text-[15px] font-bold text-slate-900">這個步驟會用到的空白表單<span class="ml-2 text-[13px] font-medium text-slate-500">${formsIn(sop).length} 份，可下載</span></summary><div class="px-2 sm:px-3 pb-3 space-y-2.5">${formsIn(sop).map(formRow).join('')}</div></details>` : ''}
      <div class="flex flex-wrap gap-x-5 gap-y-2"><a href="./templates.html" class="text-sm font-bold text-blue-700 underline underline-offset-4">到公文範本庫用關鍵字搜尋</a><a href="./templates.html#forms" class="text-sm font-bold text-blue-700 underline underline-offset-4">看全部空白表單</a></div>`;
  }
  function section(id) { if (id !== sop) { L.open = null; L.tab = null; L.group = null; } sop = id; return `<section id="letters" class="bg-white rounded-3xl border-2 border-amber-300/80 p-5 sm:p-7 shadow-sm space-y-4 scroll-mt-24">${sectionInner()}</section>`; }
  const jump = id => { const n = chapter(id).length; return `<button onclick="document.getElementById('letters').scrollIntoView({behavior:'smooth'})" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-bold bg-amber-500 text-slate-950 hover:bg-amber-400">📝 ${n ? `直接看這個步驟的簽核公文（${n} 篇）` : `依情況找簽核公文（${TEMPLATE_DATA.length} 篇）`}</button>`; };
  const redraw = () => { document.getElementById('letters').innerHTML = sectionInner(); };

  return Object.assign(L, { VAR, esc, get, example, text, badge, detail, suggest, askPrompt, copy, copyText, copyPrompt, section, jump, forms: FORMS, formRow,
    setMode(id, m) { L.mode[id] = m; refresh(id); },
    reset(id) { delete L.fill[id]; refresh(id); },
    setTab(k) { L.tab = k; L.open = null; redraw(); },
    toggle(id) { L.open = L.open === id ? null : id; L.group = (TEMPLATE_SITUATIONS.find(g => g[1].includes(id)) || [])[0]; redraw(); const e = document.getElementById('lt-' + id); if (L.open && e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); } });
})();
