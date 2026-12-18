(() => {
  // true = option buttons (tap one to see that part), false = show every part together
  const SHOW_OPTIONS = true;

  // Usual dose in kg per hectare of N : P2O5 : K2O (approximate values)
  const doses = {
    "Rice":[100,50,50], "Wheat":[120,60,40], "Maize":[120,60,40], "Jowar":[80,40,40],
    "Bajra":[80,40,40], "Ragi":[60,30,30],
    "Chickpea":[20,50,20], "Pigeon Peas":[20,50,20], "Mung Bean":[20,40,20],
    "Black Gram":[20,40,20], "Lentil":[20,40,20],
    "Groundnut":[20,40,40], "Mustard":[80,40,40], "Soybean":[30,60,40],
    "Sunflower":[60,60,40], "Sesame":[50,25,25],
    "Cotton":[120,60,60], "Jute":[60,30,30], "Sugarcane":[250,100,120],
    "Potato":[150,60,100], "Onion":[100,50,50], "Tomato":[120,60,60], "Brinjal":[100,50,50],
    "Cabbage":[120,60,60], "Cauliflower":[120,60,60], "Okra":[100,50,50], "Chilli":[100,50,50],
    "Turmeric":[120,60,60], "Ginger":[75,50,50]
  };
  const legumes = ["Chickpea","Pigeon Peas","Mung Bean","Black Gram","Lentil","Groundnut","Soybean"];

  // Soil test limits in kg/ha: [low below, high above]
  const limits = { n:[280,560], p:[10,25], k:[120,280] };
  const factor = { Low:1.25, Medium:1, High:0.75 };

  // ---------- Micronutrient fertilizers ----------
  const micro = [
    { id:"s",  name:"Sulphur",   limit:10,  fert:"Gypsum",             perHa:110, spray:"" },
    { id:"zn", name:"Zinc",      limit:0.6, fert:"Zinc sulphate",      perHa:25,  spray:"0.5% (50 g in 10 litres of water)" },
    { id:"fe", name:"Iron",      limit:4.5, fert:"Ferrous sulphate",   perHa:25,  spray:"0.5% (50 g in 10 litres of water)" },
    { id:"cu", name:"Copper",    limit:0.2, fert:"Copper sulphate",    perHa:5,   spray:"0.2% (20 g in 10 litres of water)" },
    { id:"mn", name:"Manganese", limit:1.0, fert:"Manganese sulphate", perHa:10,  spray:"0.5% (50 g in 10 litres of water)" },
    { id:"b",  name:"Boron",     limit:0.5, fert:"Borax",              perHa:10,  spray:"0.2% (20 g in 10 litres of water)" }
  ];
  const microNeeds = {
    "Rice":["zn"], "Wheat":["zn","mn"], "Maize":["zn"], "Jowar":["zn"], "Bajra":["zn"], "Ragi":["zn"],
    "Chickpea":["s","zn"], "Pigeon Peas":["s","zn"], "Mung Bean":["s","zn"], "Black Gram":["s","zn"], "Lentil":["s","zn"],
    "Groundnut":["s","fe"], "Mustard":["s","b"], "Soybean":["s","zn"], "Sunflower":["s","b"], "Sesame":["s","zn"],
    "Cotton":["zn","b"], "Jute":["zn"], "Sugarcane":["zn","fe"],
    "Potato":["zn"], "Onion":["s","zn"], "Tomato":["b","zn"], "Brinjal":["b","zn"],
    "Cabbage":["b"], "Cauliflower":["b"], "Okra":["zn","b"], "Chilli":["zn","b"],
    "Turmeric":["zn"], "Ginger":["zn"]
  };

  // ---------- Organic fertilizers ----------
  const fym = {
    "Rice":10, "Wheat":10, "Maize":10, "Jowar":10, "Bajra":10, "Ragi":10,
    "Chickpea":5, "Pigeon Peas":5, "Mung Bean":5, "Black Gram":5, "Lentil":5,
    "Groundnut":5, "Mustard":5, "Soybean":5, "Sunflower":5, "Sesame":5,
    "Cotton":10, "Jute":5, "Sugarcane":25,
    "Potato":25, "Onion":20, "Tomato":20, "Brinjal":20, "Cabbage":20, "Cauliflower":20, "Okra":20, "Chilli":20,
    "Turmeric":25, "Ginger":25
  };
  const greenManureCrops = ["Rice","Wheat","Maize","Jowar","Bajra","Ragi","Cotton","Sugarcane","Potato"];
  const neemCrops = ["Potato","Onion","Tomato","Brinjal","Cabbage","Cauliflower","Okra","Chilli","Turmeric","Ginger","Sugarcane"];

  // Words to look for in the report
  const pat = {
    n: "nitrogen|\\bn\\b",
    p: "phosphorus|phosphorous|\\bp\\b",
    k: "potassium|potash|\\bk\\b",
    ph: "\\bph\\b",
    ec: "electrical conductivity|\\bec\\b",
    oc: "organic carbon|\\boc\\b",
    s: "sulphur|sulfur",
    zn: "zinc|\\bzn\\b",
    fe: "iron|\\bfe\\b",
    cu: "copper|\\bcu\\b",
    mn: "manganese|\\bmn\\b",
    b: "boron"
  };
  const niceName = { n:"Nitrogen", p:"Phosphorus", k:"Potassium", ph:"pH", ec:"EC", oc:"Organic carbon",
    s:"Sulphur", zn:"Zinc", fe:"Iron", cu:"Copper", mn:"Manganese", b:"Boron" };

  const soilTypeNotes = {
    alluvial: "Alluvial soil is usually fertile. Nitrogen is often low, so do not skip nitrogen.",
    black:    "Black soil is usually rich in potash and lime, but low in nitrogen and phosphorus.",
    red:      "Red soil is usually low in nitrogen, phosphorus and organic matter. Add more manure or compost.",
    laterite: "Laterite soil is acidic and low in nutrients. Add manure or compost, and ask your agriculture officer about lime.",
    sandy:    "Sandy and desert soil holds very little water and nutrients. Give fertilizer in small parts and add plenty of manure.",
    mountain: "Mountain and forest soil is often rich in organic matter but can be acidic. Check the soil pH before you add fertilizer.",
    saline:   "Saline or alkaline soil needs special care. Ask your agriculture officer about gypsum and the right fertilizer for your field."
  };
  const textureNotes = {
    sandy:  "Sandy texture: nutrients wash out quickly. Give nitrogen in three small parts instead of two.",
    loamy:  "Loamy texture is good for most crops. Follow the normal plan.",
    clayey: "Clay texture holds nutrients well but drains slowly. Do not put a lot of fertilizer just before heavy rain.",
    silty:  "Silty texture holds water and nutrients well. Follow the normal plan."
  };

  const $ = id => document.getElementById(id);
  const has = x => x !== null && x !== undefined && !isNaN(x);
  const r = x => Math.round(x);
  const f1 = x => Math.round(x * 10) / 10;
  const rate = (v, lim) => !has(v) ? "Medium" : v < lim[0] ? "Low" : v <= lim[1] ? "Medium" : "High";

  // Each nutrient has a box with an id like fN, fOc, fZn
  const allKeys = ["oc", "n", "p", "k", "ph", "ec", "s", "zn", "fe", "cu", "mn", "b"];
  const idOf = k => "f" + k.charAt(0).toUpperCase() + k.slice(1);

  // Fill the crop list (uses crops.js)
  $("fCrop").innerHTML = crops.map(c => `<option>${c.name}</option>`).join("");

  // Reads the number after each nutrient name (same line, or the next line)
  function readReport(text) {
    const t = text.toLowerCase().replace(/,/g, "").replace(/p2o5|k2o/g, "").replace(/[|_]/g, " ");
    const num = "(\\d+(?:\\.\\d+)?)";
    const out = {};
    for (const [key, names] of Object.entries(pat)) {
      let m = t.match(new RegExp("(?:" + names + ")[^0-9\\n]{0,30}" + num));
      if (!m) {
        const full = names.split("|").filter(x => !x.startsWith("\\b")).join("|");
        if (full) m = t.match(new RegExp("(?:" + full + ")[^0-9\\n]{0,30}\\n[^0-9\\n]{0,10}" + num));
      }
      out[key] = m ? parseFloat(m[1]) : null;
    }
    if (out.ph !== null && (out.ph < 0 || out.ph > 14)) out.ph = null;
    return out;
  }

  // Takes the numbers from the boxes
  function collect() {
    const o = {};
    allKeys.forEach(k => {
      const v = parseFloat($(idOf(k)).value);
      o[k] = isNaN(v) ? null : v;
    });
    if (o.ph !== null && (o.ph < 0 || o.ph > 14)) o.ph = null;
    return o;
  }

  // Checks crop and area. Returns null (and shows a message) if something is missing.
  function basics() {
    const out = $("fertResults");
    const crop = $("fCrop").value;
    if (!doses[crop]) {
      out.innerHTML = `<p class="warn">The fertilizer amount for ${crop} depends on the age of the tree
        and is usually given per plant. Please ask your district horticulture office or the crop board.</p>`;
      return null;
    }
    const area = parseFloat($("fArea").value);
    if (isNaN(area) || area <= 0) {
      out.innerHTML = '<p class="error">Please enter the field area.</p>';
      return null;
    }
    const unit = $("fUnit").value;
    return { crop, area, unit, ha: unit === "ha" ? area : area / 2.471 };
  }

  function showPlan({ crop, area, unit, ha }, soil) {
    const out = $("fertResults");
    const dose = doses[crop];
    const keys = ["n", "p", "k"];
    const haveSoil = allKeys.some(k => has(soil[k]));
    const isLegume = legumes.includes(crop);
    const tex = $("fTexture").value;

    const rating = {}, need = {};
    keys.forEach((x, i) => {
      rating[x] = rate(soil[x], limits[x]);
      need[x] = dose[i] * factor[rating[x]];
    });

    const dap  = need.p / 0.46;                              // gives all the phosphorus
    const urea = Math.max(0, need.n - dap * 0.18) / 0.46;    // DAP also gives some nitrogen
    const mop  = need.k / 0.60;

    // ----- Your soil test -----
    const names = { n:"Nitrogen", p:"Phosphorus", k:"Potassium" };
    let soilHtml;
    if (haveSoil) {
      soilHtml = keys.map(x => has(soil[x])
        ? `<p>${rating[x] === "Low" ? "⚠️" : "✅"} ${names[x]}: ${soil[x]} kg/ha → ${rating[x]}</p>`
        : `<p>➖ ${names[x]}: not given (we use the standard dose)</p>`).join("");

      if (has(soil.ph))
        soilHtml += soil.ph < 5.5
          ? `<p>⚠️ The soil is acidic (pH ${soil.ph}). Lime may help. Ask your agriculture officer how much lime to use.</p>`
          : soil.ph > 8.5
          ? `<p>⚠️ The soil is very alkaline (pH ${soil.ph}). Gypsum and more manure may help. Ask your agriculture officer.</p>`
          : `<p>✅ Soil pH is good (${soil.ph}).</p>`;
      if (has(soil.ec))
        soilHtml += soil.ec > 2
          ? `<p>⚠️ The soil is salty (EC ${soil.ec} dS/m). Ask your agriculture officer before you add fertilizer.</p>`
          : soil.ec > 1
          ? `<p>⚠️ The soil is a little salty (EC ${soil.ec} dS/m). Some sensitive crops may suffer.</p>`
          : `<p>✅ Salt level is normal (EC ${soil.ec} dS/m).</p>`;
      if (has(soil.oc))
        soilHtml += soil.oc < 0.5
          ? `<p>⚠️ Organic carbon is low (${soil.oc}%). Add manure or compost every year.</p>`
          : `<p>✅ Organic carbon is fine (${soil.oc}%).</p>`;
    } else {
      soilHtml = `<p>You did not give soil test values, so this plan uses the standard dose for ${crop}.
        Scan your soil report or type the values to get a more exact plan.</p>`;
    }

    // ----- How to apply the chemical fertilizers -----
    const timing = isLegume
      ? "Put all the chemical fertilizer in the soil at sowing. Keep it near the seed row, but not touching the seed."
      : tex === "sandy"
      ? "At sowing: apply all the DAP, all the MOP and one-third of the urea. Give the rest of the urea in three equal parts through the growing period."
      : "At sowing: apply all the DAP, all the MOP and one-third of the urea. Give the rest of the urea in two equal parts later, when the crop is growing fast and when it starts to flower.";

    const rows = [["Urea", urea], ["DAP", dap], ["MOP (Potash)", mop]]
      .map(([name, q]) => `<tr><td>${name}</td><td>${r(q)} kg</td><td>${r(q * ha)} kg</td></tr>`).join("");

    // ----- Micronutrient fertilizers -----
    const microTable = list => `<table class="tbl">
      <tr><th>Fertilizer</th><th>Soil dose</th><th>Leaf spray</th></tr>
      ${list.map(m => `<tr>
        <td>${m.fert}<br><small>for ${m.name}</small></td>
        <td>${m.perHa} kg per hectare<br><small>${r(m.perHa * ha)} kg for your field</small></td>
        <td>${m.spray || "–"}</td></tr>`).join("")}
    </table>`;

    const lowList = [], okNames = [];
    micro.forEach(m => {
      const v = soil[m.id];
      if (!has(v)) return;
      if (v < m.limit) lowList.push({ m, v }); else okNames.push(m.name);
    });
    const untested = (microNeeds[crop] || [])
      .map(id => micro.find(m => m.id === id))
      .filter(m => m && !has(soil[m.id]));

    let microHtml = '<div class="why"><h3>🧂 Micronutrient fertilizers</h3>';
    if (lowList.length)
      microHtml += `<p>⚠️ Your soil is low in ${lowList.map(x => `${x.m.name} (${x.v} ppm)`).join(", ")}. Add these at sowing:</p>`
        + microTable(lowList.map(x => x.m));
    if (untested.length)
      microHtml += `<p>${crop} often needs ${untested.map(m => m.name.toLowerCase()).join(" and ")}.
        You have not given these values, so add them only if a soil test shows they are low:</p>` + microTable(untested);
    if (okNames.length)
      microHtml += `<p>✅ Enough in your soil: ${okNames.join(", ")}. You do not need to add these.</p>`;
    if (!lowList.length && !untested.length && !okNames.length)
      microHtml += "<p>No common micronutrient problem is known for this crop. A soil test will tell you for sure.</p>";
    microHtml += `<p class="basis">Mix the fertilizer with dry sand or fine manure so it spreads evenly. Do not mix zinc sulphate with DAP.
      If the crop already shows signs of a shortage, a leaf spray works faster. Apply only when the soil test says low, and not more than once in 2 to 3 seasons.</p></div>`;

    // ----- Organic fertilizers -----
    const lowOc = has(soil.oc) && soil.oc < 0.5;
    const fymHa = (fym[crop] || 10) * (lowOc ? 1.25 : 1);
    const organic = [];
    organic.push(`<b>Manure or compost:</b> ${f1(fymHa)} tonnes per hectare (${f1(fymHa / 2.471)} tonnes per acre). For your field: ${f1(fymHa * ha)} tonnes. Mix it in 2 to 3 weeks before sowing.`);
    if (lowOc) organic.push("<b>Low organic carbon:</b> we added 25% more manure.");
    organic.push("<b>Vermicompost:</b> 2 to 5 tonnes per hectare. It can replace some manure.");
    if (greenManureCrops.includes(crop))
      organic.push("<b>Green manure:</b> grow dhaincha or sunhemp first. Plough it in when it flowers.");
    organic.push(isLegume
      ? "<b>Biofertilizer:</b> mix the seed with Rhizobium and PSB culture."
      : "<b>Biofertilizer:</b> mix the seed with Azospirillum or Azotobacter, and PSB culture.");
    if (crop === "Rice")
      organic.push("<b>Azolla:</b> grow it in the flooded field to add nitrogen.");
    if (neemCrops.includes(crop))
      organic.push("<b>Neem cake:</b> 250 kg per hectare. It also helps against soil pests.");
    organic.push("<b>Mulch:</b> cover the soil with straw or dry leaves.");

    const organicHtml = `<div class="why"><h3>🌿 Organic fertilizers</h3>
      ${organic.map(t => `<p>✅ ${t}</p>`).join("")}
      <p class="basis">Manure also gives some nutrients. Ask your agriculture officer if you can use a little less chemical fertilizer.</p></div>`;

    // ----- Notes about soil type and texture -----
    const type = $("fSoilType").value;
    const siteNotes = [soilTypeNotes[type], textureNotes[tex]].filter(Boolean);
    const siteHtml = siteNotes.length
      ? `<div class="why"><h3>🏞️ About your soil</h3>${siteNotes.map(t => `<p>• ${t}</p>`).join("")}</div>` : "";

    // ----- The parts -----
    const soilPartHtml = `<div class="why"><h3>🌱 Your soil test</h3>${soilHtml}
      ${haveSoil ? '<p class="basis">Low means we add 25% more fertilizer. High means we add 25% less. We assume N, P and K are in kg per hectare.</p>' : ""}</div>`;

    const chemicalHtml = `<div class="why">
        <h3>🧪 Chemical fertilizers (N, P, K) for ${crop}</h3>
        <p>Nitrogen ${r(need.n)}, Phosphorus ${r(need.p)}, Potassium ${r(need.k)} (kg per hectare)</p>
        <table class="tbl">
          <tr><th>Fertilizer</th><th>For 1 hectare</th><th>For your field (${area} ${unit === "ha" ? "ha" : "acre"})</th></tr>
          ${rows}
        </table>
        <p>${timing}</p>
      </div>`;

    const parts = [
      { icon: "🌱", title: "Your soil test", html: soilPartHtml },
      { icon: "🧪", title: "Chemical fertilizers", html: chemicalHtml },
      { icon: "🧂", title: "Micronutrient fertilizers", html: microHtml },
      { icon: "🌿", title: "Organic fertilizers", html: organicHtml }
    ];
    if (siteHtml) parts.push({ icon: "🏞️", title: "About your soil", html: siteHtml });

    const unitWord = unit === "ha" ? (area === 1 ? "hectare" : "hectares") : (area === 1 ? "acre" : "acres");
    const disclaimer = '<p class="basis">This is general advice. The right amount can change with your state, the crop variety, and whether the crop is rainfed or irrigated. Please check with your district agriculture office or follow your Soil Health Card advice.</p>';

    // Show every part together
    if (!SHOW_OPTIONS) {
      out.innerHTML = `<p class="place">${crop} · ${area} ${unitWord}</p>` + parts.map(p => p.html).join("") + disclaimer;
      return;
    }

    // Option buttons: tap one to see that part, tap again to hide it
    const hint = '<p class="placeholder">Tap an option above to see the details.</p>';
    out.innerHTML = `
      <p class="place">${crop} · ${area} ${unitWord}</p>
      <div class="opts">
        ${parts.map(p => `<button type="button" class="opt">${p.icon} ${p.title}</button>`).join("")}
      </div>
      <div id="fertPart">${hint}</div>
      ${disclaimer}`;

    const buttons = out.querySelectorAll(".opt");
    const holder = $("fertPart");
    function showPart(i) {
      const wasOpen = buttons[i].classList.contains("on");
      buttons.forEach(b => b.classList.remove("on"));
      if (wasOpen) { holder.innerHTML = hint; return; }
      buttons[i].classList.add("on");
      holder.innerHTML = parts[i].html;
    }
    buttons.forEach((b, i) => b.addEventListener("click", () => showPart(i)));
  }

  // Option 1: scan the report
  $("fScanBtn").addEventListener("click", async () => {
    const msg = $("fScanMsg");
    const file = $("fReportFile").files[0];
    $("fRaw").hidden = true;

    if (!file) { msg.textContent = "Please choose a report image first."; return; }
    if (typeof Tesseract === "undefined") {
      msg.textContent = "The report reader did not load. Please check your internet and refresh the page.";
      return;
    }
    const b = basics();
    if (!b) { msg.textContent = "Please choose the crop and enter the field area first."; return; }

    let text = "";
    try {
      msg.textContent = "Reading report... 0%";
      const { data } = await Tesseract.recognize(file, "eng", {
        logger: m => {
          if (m.status === "recognizing text")
            msg.textContent = `Reading report... ${Math.round(m.progress * 100)}%`;
        }
      });
      text = data.text || "";
    } catch (e) {
      console.error(e);
      msg.textContent = "Could not read the image: " + (e.message || e) + ". Please check your internet and try again.";
      return;
    }
    $("fScanText").textContent = text || "(nothing was read)";
    $("fRaw").hidden = false;

    const v = readReport(text);
    const found = allKeys.filter(k => v[k] !== null).map(k => niceName[k]);
    if (!found.length) {
      msg.textContent = "Could not find any nutrient values in this report. Open 'Show text read from the report' to see what was read, or type the values below.";
      return;
    }

    // Put the values in the boxes
    allKeys.forEach(k => { $(idOf(k)).value = v[k] !== null ? v[k] : ""; });

    try {
      showPlan(b, collect());
      msg.textContent = `Found: ${found.join(", ")}. See your plan on the right.`;
    } catch (e) {
      console.error(e);
      msg.textContent = "The values were read, but the plan failed: " + (e.message || e);
    }
  });

  // Option 2: enter manually
  $("fertGo").addEventListener("click", () => {
    const b = basics();
    if (!b) return;
    $("fScanMsg").textContent = "";
    showPlan(b, collect());
  });
})();