(() => {
  const $ = id => document.getElementById(id);

  // n: what the crop does to soil nitrogen ("fixes" = legume that adds nitrogen)
  // pop: how common the crop is (3 = very common), used to break ties
  const cropData = {
    "Rice":        { icon:"🌾", seasons:["kharif"],                family:"Grass",      n:"heavy",  roots:"shallow", pop:3 },
    "Wheat":       { icon:"🌾", seasons:["rabi"],                  family:"Grass",      n:"heavy",  roots:"shallow", pop:3 },
    "Maize":       { icon:"🌽", seasons:["kharif","rabi","zaid"],  family:"Grass",      n:"heavy",  roots:"deep",    pop:3 },
    "Jowar":       { icon:"🌾", seasons:["kharif","rabi"],         family:"Grass",      n:"medium", roots:"deep",    pop:2 },
    "Bajra":       { icon:"🌾", seasons:["kharif"],                family:"Grass",      n:"medium", roots:"deep",    pop:2 },
    "Ragi":        { icon:"🌾", seasons:["kharif"],                family:"Grass",      n:"light",  roots:"shallow", pop:2 },
    "Chickpea":    { icon:"🌱", seasons:["rabi"],                  family:"Legume",     n:"fixes",  roots:"deep",    pop:3 },
    "Pigeon Peas": { icon:"🌱", seasons:["kharif"],                family:"Legume",     n:"fixes",  roots:"deep",    pop:3 },
    "Mung Bean":   { icon:"🌱", seasons:["kharif","zaid"],         family:"Legume",     n:"fixes",  roots:"shallow", pop:3 },
    "Black Gram":  { icon:"🌱", seasons:["kharif","zaid"],         family:"Legume",     n:"fixes",  roots:"shallow", pop:3 },
    "Lentil":      { icon:"🌱", seasons:["rabi"],                  family:"Legume",     n:"fixes",  roots:"shallow", pop:2 },
    "Groundnut":   { icon:"🥜", seasons:["kharif","zaid"],         family:"Legume",     n:"fixes",  roots:"shallow", pop:3 },
    "Soybean":     { icon:"🌱", seasons:["kharif"],                family:"Legume",     n:"fixes",  roots:"deep",    pop:3 },
    "Mustard":     { icon:"🌼", seasons:["rabi"],                  family:"Cabbage",    n:"medium", roots:"deep",    pop:3 },
    "Sunflower":   { icon:"🌻", seasons:["kharif","rabi","zaid"],  family:"Daisy",      n:"medium", roots:"deep",    pop:2 },
    "Sesame":      { icon:"🌿", seasons:["kharif","zaid"],         family:"Sesame",     n:"light",  roots:"shallow", pop:2 },
    "Cotton":      { icon:"☁️", seasons:["kharif"],                family:"Mallow",     n:"heavy",  roots:"deep",    pop:3 },
    "Jute":        { icon:"🌿", seasons:["kharif"],                family:"Mallow",     n:"medium", roots:"shallow", pop:1 },
    "Potato":      { icon:"🥔", seasons:["rabi"],                  family:"Nightshade", n:"heavy",  roots:"shallow", pop:3 },
    "Onion":       { icon:"🧅", seasons:["rabi","kharif"],         family:"Onion",      n:"medium", roots:"shallow", pop:2 },
    "Tomato":      { icon:"🍅", seasons:["kharif","rabi","zaid"],  family:"Nightshade", n:"heavy",  roots:"deep",    pop:2 },
    "Brinjal":     { icon:"🍆", seasons:["kharif","rabi"],         family:"Nightshade", n:"heavy",  roots:"deep",    pop:2 },
    "Chilli":      { icon:"🌶️", seasons:["kharif","rabi"],         family:"Nightshade", n:"heavy",  roots:"shallow", pop:2 },
    "Cabbage":     { icon:"🥬", seasons:["rabi"],                  family:"Cabbage",    n:"heavy",  roots:"shallow", pop:2 },
    "Cauliflower": { icon:"🥦", seasons:["rabi"],                  family:"Cabbage",    n:"heavy",  roots:"shallow", pop:2 },
    "Okra":        { icon:"🌿", seasons:["kharif","zaid"],         family:"Mallow",     n:"medium", roots:"deep",    pop:2 }
  };
  const seasonName = { kharif: "Kharif", rabi: "Rabi", zaid: "Zaid" };
  const label = (s, y) => `${y} ${seasonName[s]}`;

  // How well crops handle salty or acidic soil (everything not listed is "medium")
  const saltTolerant = ["Cotton"];
  const saltSensitive = ["Maize","Chickpea","Pigeon Peas","Mung Bean","Black Gram","Lentil","Groundnut",
    "Sesame","Potato","Onion","Chilli","Cabbage","Cauliflower","Okra"];
  const acidTolerant = ["Rice","Ragi","Potato","Groundnut"];
  const acidSensitive = ["Wheat","Chickpea","Lentil","Mustard","Cabbage","Cauliflower","Onion"];
  const level = (name, tol, sens) => tol.includes(name) ? "tolerant" : sens.includes(name) ? "sensitive" : "medium";

  // Fill the crop list and the year
  $("rCrop").innerHTML = Object.keys(cropData).map(n => `<option>${n}</option>`).join("");
  $("rYear").value = new Date().getFullYear();

  // The next seasons: Kharif -> Rabi -> Kharif (next year). Zaid -> Kharif -> Rabi.
  function nextSeasons(season, year, count) {
    const out = [];
    let s = season, y = year;
    for (let i = 0; i < count; i++) {
      if (s === "kharif") s = "rabi";
      else if (s === "rabi") { s = "kharif"; y += 1; }
      else s = "kharif";
      out.push({ season: s, year: y });
    }
    return out;
  }

  // How good is crop c (name cName) after the previous crop p?
  function score(p, c, cName, history, problem) {
    let s = c.pop;
    if (c.n === "fixes" && (p.n === "heavy" || p.n === "medium")) s += 4;     // legume after a hungry crop
    else if (c.n === "fixes" && p.n !== "fixes") s += 2;
    if (p.n === "fixes" && c.n === "heavy") s += 3;                           // uses the nitrogen left behind
    else if (p.n === "fixes" && c.n === "medium") s += 1;
    if (c.family === p.family) s -= 3;                                         // same family: pests and disease carry over
    if (c.n === "fixes" && p.n === "fixes") s -= 1;
    if (p.n === "heavy" && c.n === "heavy") s -= 1;
    if (c.roots !== p.roots) s += 1;
    if (history.slice(-3).includes(cName)) s -= 2;                             // do not repeat a recent crop

    // The soil problem
    if (problem === "lown" && c.n === "fixes") s += 2;
    if (problem === "lowom" && c.n === "fixes") s += 1;
    if (problem === "salty") s += { tolerant: 3, medium: 1, sensitive: -3 }[level(cName, saltTolerant, saltSensitive)];
    if (problem === "acid")  s += { tolerant: 2, medium: 0, sensitive: -3 }[level(cName, acidTolerant, acidSensitive)];
    return s;
  }

  // Short reasons in simple English
  function explain(pn, p, cn, c, problem) {
    const out = [];
    if (c.n === "fixes" && (p.n === "heavy" || p.n === "medium"))
      out.push(`${pn} takes a lot of nitrogen from the soil. ${cn} is a legume and puts nitrogen back.`);
    else if (c.n === "fixes" && p.n !== "fixes")
      out.push(`${cn} is a legume. It adds nitrogen to the soil.`);
    if (p.n === "fixes" && c.n === "heavy")
      out.push(`${pn} left nitrogen in the soil, and ${cn} can use it.`);
    if (problem === "salty") {
      const lv = level(cn, saltTolerant, saltSensitive);
      if (lv === "tolerant") out.push(`${cn} handles salty soil better than most crops.`);
      else if (lv === "medium") out.push(`${cn} handles some salt in the soil.`);
    }
    if (problem === "acid" && level(cn, acidTolerant, acidSensitive) === "tolerant")
      out.push(`${cn} grows well in acidic soil.`);
    if (c.family !== p.family)
      out.push(`${cn} is from a different plant family than ${pn}, so pests and diseases do not carry over.`);
    if (c.roots !== p.roots)
      out.push(`${cn} has ${c.roots} roots while ${pn} has ${p.roots} roots, so it uses a different layer of soil.`);
    return out.slice(0, 3);
  }

  // The line about nitrogen on each card
  function nLine(c, prev) {
    if (c.n === "fixes") return prev && (prev.n === "heavy" || prev.n === "medium") ? "Restores nitrogen" : "Adds nitrogen";
    if (c.n === "heavy") return prev && prev.n === "fixes" ? "Uses remaining nitrogen" : "Uses a lot of nitrogen";
    if (c.n === "medium") return "Uses some nitrogen";
    return "Uses little nitrogen";
  }

  // A short summer crop for the gap between a Rabi crop and the next Kharif crop
  function summerCrop(prev, next, history, problem) {
    const list = Object.keys(cropData)
      .filter(n => cropData[n].seasons.includes("zaid") && cropData[n].family !== prev.family && cropData[n].family !== next.family)
      .map((n, i) => ({ name: n, order: i, score: score(prev, cropData[n], n, history, problem) }))
      .sort((a, b) => b.score - a.score || a.order - b.order);
    return list.length ? list[0].name : null;
  }

  // ----- Pieces of the picture -----
  function cardHtml(seasonText, name, c, prev, blue) {
    return `<div class="rp-card${blue ? " blue" : ""}">
      <div>
        <span class="rp-pill">${seasonText}</span>
        <div class="rp-name">${name}</div>
        <div class="rp-line">${nLine(c, prev)}</div>
        <div class="rp-line">${c.roots === "deep" ? "Deep" : "Shallow"} roots</div>
      </div>
      <div class="rp-icon">${c.icon}</div>
    </div>`;
  }

  function gapHtml(cropName) {
    const g = cropName ? cropData[cropName] : null;
    return `<div class="rp-gap">
      <span class="t">Summer Gap (March – June)</span>
      <div class="rp-q">Water Available?</div>
      <div class="rp-branch">
        <div class="rp-opt"><span class="tag yes">Yes</span><br>${g ? `${g.icon} ${cropName}<br>or ` : ""}Green Manure</div>
        <div class="rp-opt"><span class="tag no">No</span><br>🚜 Deep Ploughing<br><small>to kill pests &amp; weeds</small></div>
      </div>
    </div>`;
  }

  const arrow = '<div class="rp-arrow">↓</div>';
  const fertButton = name => `<button type="button" class="link-btn to-fert" data-crop="${name}">🧪 ${name}</button>`;

  $("rotGo").addEventListener("click", () => {
    const out = $("rotResults");
    const startName = $("rCrop").value;
    const season = $("rSeason").value;
    const year = parseInt($("rYear").value, 10);
    const count = parseInt($("rCount").value, 10);
    const problem = $("rProblem").value;

    if (isNaN(year)) { out.innerHTML = '<p class="error">Please enter the year.</p>'; return; }

    const start = cropData[startName];
    const steps = [];
    const history = [startName];
    let prevName = startName, prev = start, prevSeason = season;

    nextSeasons(season, year, count).forEach(({ season: s, year: y }) => {
      const list = Object.keys(cropData)
        .filter(n => cropData[n].seasons.includes(s) && n !== prevName)
        .map((n, i) => ({ name: n, order: i, score: score(prev, cropData[n], n, history, problem) }))
        .sort((a, b) => b.score - a.score || cropData[b.name].pop - cropData[a.name].pop || a.order - b.order);

      const pick = list[0].name;
      const alts = list.slice(1, 3).map(x => x.name);
      const avoid = list.filter(x => cropData[x.name].family === prev.family).slice(0, 3).map(x => x.name);

      // A Rabi crop followed by a Kharif crop leaves a summer gap
      let gap = null;
      if (prevSeason === "rabi" && s === "kharif")
        gap = { crop: summerCrop(prev, cropData[pick], history, problem) };

      steps.push({ season: s, year: y, pick, alts, avoid, gap, prevName,
                   why: explain(prevName, prev, pick, cropData[pick], problem) });

      history.push(pick);
      prevName = pick; prev = cropData[pick]; prevSeason = s;
    });

    // ----- The plan, like the picture -----
    const title = count === 5 ? "3-Year Crop Rotation Plan" : count === 3 ? "2-Year Crop Rotation Plan" : "Crop Rotation Plan";
    let html = `<div class="rp-head"><h3>🌱 ${title}</h3><p>Healthy Soil • Higher Yield • Sustainable Farming</p></div>`;

    if (!start.seasons.includes(season))
      html += `<p class="warn">${startName} is usually not grown in ${seasonName[season]}. Please check the season.</p>`;

    html += arrow + cardHtml(label(season, year), startName, start, null, false);

    steps.forEach(st => {
      const c = cropData[st.pick];
      html += arrow;
      if (st.gap) html += gapHtml(st.gap.crop) + arrow;
      html += cardHtml(label(st.season, st.year), st.pick, c, cropData[st.prevName], c.n !== "fixes");
    });

    html += arrow + `<div class="rp-end">✅ <div>Healthier Soil for Next Season!<small>Continue Crop Rotation</small></div></div>`;

    // ----- Key insights and tips -----
    const tips = [];
    if (start.n === "heavy")
      tips.push(`${startName} takes a lot of nitrogen. Add well-rotted manure or compost before the next crop.`);
    if (steps.some(st => cropData[st.pick].n === "fixes"))
      tips.push("After a legume crop, plough in the roots and leaves left in the field. They add nitrogen and organic matter.");
    if (problem === "lown")
      tips.push("Your soil is low in nitrogen. The legume crops in this plan help, and compost or manure helps too.");
    if (problem === "salty")
      tips.push("For salty soil: keep the field well drained, wash salts down with extra water when you can, and ask your agriculture officer about gypsum.");
    if (problem === "acid")
      tips.push("For acidic soil: ask your agriculture officer how much lime to add, and mix it well into the soil before sowing.");
    if (problem === "lowom")
      tips.push("For low organic matter: add manure or compost every year, plough in crop waste, and grow green manure when the field is empty.");
    tips.push("If the field stays empty for more than 45 days, grow dhaincha or sunhemp and plough it in when it flowers (green manure).");
    tips.push("Do not leave the soil bare. Cover it with straw, leaves or crop waste.");
    tips.push("Test your soil every year before sowing. Use the Fertilizer tab to get the right amounts.");

    const crops = [startName, ...steps.map(st => st.pick)].filter((n, i, a) => a.indexOf(n) === i);
    const info = {
      why: steps.map(st => `<p><b>${label(st.season, st.year)}: ${st.pick}</b></p>` +
             st.why.map(t => `<p>✅ ${t}</p>`).join("")).join(""),
      fert: `<p>Open the fertilizer plan for a crop:</p>` + crops.map(fertButton).join(""),
      alt: steps.map(st => st.alts.length
             ? `<p><b>${label(st.season, st.year)}:</b> ${st.alts.join(", ")}</p>` : "").join("") || "<p>No other options.</p>",
      avoid: steps.map(st => st.avoid.length
             ? `<p><b>${label(st.season, st.year)}:</b> ${st.avoid.join(", ")} (same plant family as ${st.prevName})</p>` : "").join("")
             || "<p>Nothing special to avoid.</p>",
      tips: tips.map(t => `<p>✅ ${t}</p>`).join("")
    };

    html += `<div class="rp-tips">
      <h4>💡 Key Insights &amp; Tips</h4>
      <div class="rp-tabs">
        <button type="button" class="rp-tab" data-k="why">🌱 Why this crop?</button>
        <button type="button" class="rp-tab" data-k="fert">🧪 Fertilizer Plan</button>
        <button type="button" class="rp-tab" data-k="alt">🔄 Other Options</button>
        <button type="button" class="rp-tab" data-k="avoid">🚫 Avoid These Crops</button>
        <button type="button" class="rp-tab" data-k="tips">🌿 Soil Recovery Tips</button>
      </div>
      <div id="rpPanel" class="rp-panel" hidden></div>
    </div>
    <p class="basis">This is a simple guide based on nitrogen, plant families, root depth and the soil problem you chose. Local weather, water and market prices also matter, so please check with your district agriculture office.</p>`;

    out.innerHTML = html;

    // Tap a button to open that part, tap again to close it
    const panel = $("rpPanel");
    out.querySelectorAll(".rp-tab").forEach(b => b.addEventListener("click", () => {
      const wasOn = b.classList.contains("on");
      out.querySelectorAll(".rp-tab").forEach(x => x.classList.remove("on"));
      if (wasOn) { panel.hidden = true; return; }
      b.classList.add("on");
      panel.innerHTML = info[b.dataset.k];
      panel.hidden = false;
      panel.querySelectorAll(".to-fert").forEach(f => f.addEventListener("click", () => {
        const sel = $("fCrop");
        if (sel) sel.value = f.dataset.crop;
        if (window.showPanel) window.showPanel("fert");
      }));
    }));
  });
})();