const patterns = {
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
const soilIds = Object.keys(patterns);
const allIds = [...soilIds, "temp", "humidity", "rainfall"];
const niceName = { n:"Nitrogen", p:"Phosphorus", k:"Potassium", ph:"pH", ec:"EC", oc:"Organic carbon",
  s:"Sulphur", zn:"Zinc", fe:"Iron", cu:"Copper", mn:"Manganese", b:"Boron" };

const byId = id => document.getElementById(id);
function setVal(id, value) { const box = byId(id); if (box) box.value = value; }

// Reads the value after each nutrient name (same line, or the next line)
function extractValues(text) {
  const t = text.toLowerCase().replace(/,/g, "").replace(/p2o5|k2o/g, "").replace(/[|_]/g, " ");
  const num = "(\\d+(?:\\.\\d+)?)";
  const out = {};
  for (const [key, names] of Object.entries(patterns)) {
    let m = t.match(new RegExp("(?:" + names + ")[^0-9\\n]{0,30}" + num));
    if (!m) {
      const fullNames = names.split("|").filter(x => !x.startsWith("\\b")).join("|");
      if (fullNames) m = t.match(new RegExp("(?:" + fullNames + ")[^0-9\\n]{0,30}\\n[^0-9\\n]{0,10}" + num));
    }
    out[key] = m ? parseFloat(m[1]) : null;
  }
  return out;
}

// Finds any other "name  number  unit" lines, such as Calcium 1200 ppm
function extractOthers(text) {
  const skip = new RegExp(Object.values(patterns).join("|"), "i");
  const re = /([a-z][a-z ()\/.\-]{2,40}?)\s*[:\-]?\s*(\d+(?:\.\d+)?)\s*(ppm|mg\/kg|kg\/ha|ds\/m|%|meq\/100\s?g|cmol\/kg|cmol)/gi;
  const seen = new Set();
  const found = [];

  text.replace(/,/g, "").split("\n").forEach(line => {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(line)) !== null) {
      const name = m[1].trim().replace(/[:\-]+$/, "").trim();
      if (!name || skip.test(name) || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      found.push({
        name: name.replace(/\b\w/g, c => c.toUpperCase()),
        value: parseFloat(m[2]),
        unit: m[3]
      });
    }
  });
  return found.slice(0, 10);
}

function getLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error("No geolocation"));
    navigator.geolocation.getCurrentPosition(
      pos => resolve(pos.coords),
      err => reject(err),
      { timeout: 10000 }
    );
  });
}

async function fetchWeather(lat, lon) {
  const url = "https://api.open-meteo.com/v1/forecast" +
    `?latitude=${lat}&longitude=${lon}` +
    "&daily=temperature_2m_mean,relative_humidity_2m_mean,precipitation_sum" +
    "&past_days=30&forecast_days=1&timezone=auto";
  const res = await fetch(url);
  if (!res.ok) throw new Error("Weather request failed");
  const d = (await res.json()).daily;

  const clean = arr => arr.filter(x => x !== null);
  const avg = arr => clean(arr).reduce((s, x) => s + x, 0) / clean(arr).length;
  const sum = arr => clean(arr).reduce((s, x) => s + x, 0);

  return {
    temp: avg(d.temperature_2m_mean).toFixed(1),
    humidity: avg(d.relative_humidity_2m_mean).toFixed(0),
    rainfall: sum(d.precipitation_sum).toFixed(0)
  };
}

byId("scanBtn").addEventListener("click", async () => {
  const msg = byId("scanMsg");
  const file = byId("reportFile").files[0];

  if (!file) { msg.textContent = "Please choose a report image first."; return; }
  if (typeof Tesseract === "undefined") {
    msg.textContent = "The report reader did not load. Please check your internet and refresh the page.";
    return;
  }

  // clear old values
  allIds.forEach(f => setVal(f, ""));
  window.otherValues = [];
  if (byId("scanText")) byId("scanText").textContent = "";

  // 1. Read the picture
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
  if (byId("scanText")) byId("scanText").textContent = text || "(nothing was read)";

  // 2. Pick out the values
  const v = extractValues(text);
  if (v.ph !== null && (v.ph < 0 || v.ph > 14)) v.ph = null;

  const found = [];
  let secondaryCount = 0;
  const secondary = ["s", "zn", "fe", "cu", "mn", "b"];
  soilIds.forEach(f => {
    if (v[f] !== null && !isNaN(v[f])) {
      setVal(f, v[f]);                         // secondary boxes stay hidden but still get the value
      if (secondary.includes(f)) secondaryCount++;
      else found.push(niceName[f]);
    }
  });
  window.otherValues = extractOthers(text);

  // 3. Try to add weather (optional)
  let weatherOk = false;
  try {
    msg.textContent = "Getting weather for your location...";
    const loc = await getLocation();
    const w = await fetchWeather(loc.latitude, loc.longitude);
    setVal("temp", w.temp);
    setVal("humidity", w.humidity);
    setVal("rainfall", w.rainfall);
    weatherOk = true;
  } catch (e) { /* weather is optional */ }

  if (!found.length && !secondaryCount && !weatherOk) {
    msg.textContent = "Could not find any nutrient values in this report. Open 'Show text read from the report' below to see what was read, or type the values.";
    return;
  }

  // 4. Show the recommendation
  try {
    runCrop();
  } catch (e) {
    console.error(e);
    msg.textContent = "The values were read, but the recommendation failed: " + (e.message || e);
    return;
  }

  msg.textContent =
    `Found: ${found.length ? found.join(", ") : "no main values"}` +
    `${secondaryCount ? " and " + secondaryCount + " more nutrient value" + (secondaryCount > 1 ? "s" : "") : ""}` +
    `${weatherOk ? ". Local weather added" : ""}. See the result on the right.`;
});