(() => {
  const IDX = { hi: 0, kn: 1, te: 2, ta: 3 };
  const T = TRANSLATIONS;                       // from languages.js

  const SEASONS = {
    Kharif: ["खरीफ", "ಮುಂಗಾರು", "ఖరీఫ్", "காரீப்"],
    Rabi:   ["रबी", "ಹಿಂಗಾರು", "రబీ", "ரபி"],
    Zaid:   ["जायद", "ಬೇಸಿಗೆ", "జైద్", "ஜைத்"]
  };
  const MATCH = ["मेल", "ಹೊಂದಾಣಿಕೆ", "సరిపోలిక", "பொருத்தம்"];
  const WHY = [x => `${x} क्यों?`, x => `${x} ಏಕೆ?`, x => `${x} ఎందుకు?`, x => `${x} ஏன்?`];

  // Texts with changing parts, such as "2026 Kharif" or "86% match"
  const PATTERNS = [
    [/^(\d{4}) (Kharif|Rabi|Zaid)$/, (m, i) => `${m[1]} ${SEASONS[m[2]][i]}`],
    [/^(\d+)% match$/,               (m, i) => `${m[1]}% ${MATCH[i]}`],
    [/^Why (.+)\?$/,                 (m, i) => WHY[i](lookup(m[1], i) || m[1])]
  ];

  function lookup(core, i) {
    const e = T[core];
    if (e) return e[i];
    for (const [rx, fn] of PATTERNS) {
      const m = core.match(rx);
      if (m) return fn(m, i);
    }
    return null;
  }

  // Splits "🌱 Why this crop? 🌱" into: symbols before, the words, symbols after
  const SPLIT = /^([^\p{L}\p{N}]*)([\s\S]*?)([\s\p{Extended_Pictographic}\uFE0F\u200D]*)$/u;
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "PRE", "CODE"]);
  const OPTS = { childList: true, subtree: true, characterData: true };

  const originals = new WeakMap();   // text node -> its English text
  const applied = new WeakMap();     // text node -> the text we put there
  let lang = "en";
  try { lang = localStorage.getItem("lang") || "en"; } catch (e) {}

  function doText(node) {
    const p = node.parentElement;
    if (!p || SKIP.has(p.tagName) || p.closest("[data-no-i18n]")) return;
    const cur = node.nodeValue;
    if (!cur.trim()) return;

    // Is this still our own translation, or new text from the page?
    let en;
    if (applied.has(node) && applied.get(node) === cur) en = originals.get(node);
    else { en = cur; originals.set(node, en); }

    // A dropdown choice keeps its English text as its value, so the tools still work
    if (p.tagName === "OPTION" && !p.hasAttribute("value")) p.setAttribute("value", en.trim());

    let out = en;
    if (lang !== "en") {
      const m = en.match(SPLIT);
      const tr = m ? lookup(m[2].trim(), IDX[lang]) : null;
      if (tr) out = m[1] + tr + m[3];
    }
    if (out !== cur) node.nodeValue = out;
    applied.set(node, out);
  }

  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(doText);
  }

  // Watches for new text (results, weather, banner) and translates it
  const observer = new MutationObserver(records => {
    observer.disconnect();
    records.forEach(r => {
      if (r.type === "characterData") doText(r.target);
      r.addedNodes.forEach(n => {
        if (n.nodeType === 3) doText(n);
        else if (n.nodeType === 1) walk(n);
      });
    });
    observer.observe(document.body, OPTS);
  });

  function apply() {
    observer.disconnect();
    walk(document.body);
    observer.observe(document.body, OPTS);
  }

  function setLang(l) {
    lang = l;
    try { localStorage.setItem("lang", l); } catch (e) {}
    document.documentElement.lang = l;
    apply();
  }

  const sel = document.getElementById("langSelect");
  sel.value = lang;
  sel.addEventListener("change", () => setLang(sel.value));
  document.documentElement.lang = lang;
  apply();
})();