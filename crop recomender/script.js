const esc = s => String(s).replace(/[&<>"']/g,
  c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Names of vegetables. Everything else is shown under "Crop".
// To move a plant to the other group, add or remove its name here.
const vegetables = ["Potato", "Onion", "Tomato", "Brinjal", "Cabbage", "Cauliflower", "Okra", "Chilli",
  "Broccoli", "Carrot", "Radish", "Beetroot", "Turnip", "Spinach", "Cucumber", "Bottle Gourd",
  "Bitter Gourd", "Ridge Gourd", "Snake Gourd", "Ash Gourd", "Ivy Gourd", "Pumpkin", "Capsicum",
  "French Beans", "Drumstick", "Sweet Potato", "Yam", "Colocasia", "Elephant Foot Yam"];
const isVeg = name => vegetables.includes(name);

// Factors used to rank crops
const fields = ["n", "p", "k", "ph", "temp", "humidity", "rainfall"];
const labels = { n: "Nitrogen", p: "Phosphorus", k: "Potassium", ph: "pH",
                 temp: "Temperature", humidity: "Humidity", rainfall: "Rainfall" };

// Extra soil factors, used for Soil Health Notes
const extra = ["ec", "oc", "s", "zn", "fe", "cu", "mn", "b"];
const low = limit => v => v < limit ? ["Low. Your soil needs this nutrient.", false] : ["Enough", true];

const checks = [
  { id: "ph", name: "pH", rate: v => v < 6.5 ? ["Acidic soil", false] : v <= 7.5 ? ["Neutral soil (good)", true]
                                  : v <= 8.5 ? ["Alkaline soil", false] : ["Very alkaline soil", false] },
  { id: "ec", name: "EC", unit: "dS/m", rate: v => v < 1 ? ["Normal", true]
                                  : v <= 2 ? ["A little salty. Some sensitive crops may suffer.", false]
                                  : ["Too salty. Most crops may suffer.", false] },
  { id: "oc", name: "Organic Carbon", unit: "%", rate: v => v < 0.5 ? ["Low", false]
                                  : v <= 0.75 ? ["Medium", true] : ["High", true] },
  { id: "s",  name: "Sulphur",   unit: "ppm", rate: low(10) },
  { id: "zn", name: "Zinc",      unit: "ppm", rate: low(0.6) },
  { id: "fe", name: "Iron",      unit: "ppm", rate: low(4.5) },
  { id: "cu", name: "Copper",    unit: "ppm", rate: low(0.2) },
  { id: "mn", name: "Manganese", unit: "ppm", rate: low(1.0) },
  { id: "b",  name: "Boron",     unit: "ppm", rate: low(0.5) }
];

function readNumber(id) {
  const box = document.getElementById(id);
  return box ? parseFloat(box.value) : NaN;
}

function soilNotes(input) {
  const rows = checks
    .filter(c => !isNaN(input[c.id]))
    .map(c => {
      const [label, ok] = c.rate(input[c.id]);
      return `<p>${ok ? "✅" : "⚠️"} ${c.name} (${input[c.id]}${c.unit ? " " + c.unit : ""}): ${label}</p>`;
    });
  return rows.length ? `<div class="why"><h3>🧪 Soil Health Notes</h3>${rows.join("")}</div>` : "";
}

function otherNotes() {
  const list = window.otherValues || [];
  if (!list.length) return "";
  return `<div class="why"><h3>📄 Other values in your report</h3>` +
    list.map(o => `<p>• ${esc(o.name)}: ${o.value} ${esc(o.unit)}</p>`).join("") +
    `<p class="basis">We cannot rate these values. Please ask your agriculture officer what they mean for your crop.</p></div>`;
}

function recommend(input) {
  const used = fields.filter(f => !isNaN(input[f]));

  const ranked = crops.map(c => {
    const hit = used.filter(f => input[f] >= c[f][0] && input[f] <= c[f][1]);
    const distance = used.reduce((s, f) => {
      const [lo, hi] = c[f];
      return s + Math.abs(input[f] - (lo + hi) / 2) / ((hi - lo) || 1);
    }, 0);
    return { name: c.name, hit, distance, match: Math.round((hit.length / used.length) * 100) };
  });

  ranked.sort((a, b) => b.match - a.match || a.distance - b.distance);
  return { ranked, used };
}

function reasonsFor(hit) {
  const list = [];
  if (["n", "p", "k"].some(f => hit.includes(f))) list.push("Your soil nutrients suit this crop");
  if (hit.includes("rainfall")) list.push("The rainfall is right for this crop");
  if (hit.includes("temp")) list.push("The temperature is right for this crop");
  if (hit.includes("ph")) list.push("Your soil pH suits this crop");
  if (hit.includes("humidity")) list.push("The humidity is right for this crop");
  return list.slice(0, 3);
}

// One block: the best pick, other options and the reasons
function groupHtml(label, icon, list, plural) {
  if (!list.length) return "";
  const best = list[0];
  const alts = list.slice(1, 4);
  const reasons = reasonsFor(best.hit);
  return `
    <div class="rgroup">
      <h3 class="rtitle">${icon} Recommended ${label}</h3>
      <div class="best">
        <div class="crop">${best.name}</div>
        <div class="pct">${best.match}% match</div>
      </div>
      ${alts.length ? `<div class="alts"><div>Other ${plural}:</div>${alts.map(a => `<span>${a.name}</span>`).join("")}</div>` : ""}
      <div class="why">
        <h3>💡 Why ${best.name}?</h3>
        ${reasons.length
          ? reasons.map(r => `<p>✅ ${r}</p>`).join("")
          : "<p>This is the closest match to what you entered.</p>"}
      </div>
    </div>`;
}

// Shows the recommendation. Used by the button and by the scan.
function runCrop() {
  const out = document.getElementById("results");
  const stateBox = document.getElementById("state");
  const place = stateBox ? stateBox.value.trim() : "";
  const placeHtml = place ? `<p class="place">📍 ${esc(place)}</p>` : "";

  const input = {};
  [...fields, ...extra].forEach(f => input[f] = readNumber(f));

  if ([...fields, ...extra].every(f => isNaN(input[f]))) {
    out.innerHTML = '<p class="error">Please enter at least one value or scan a report.</p>';
    return;
  }

  const notes = soilNotes(input) + otherNotes();

  if (fields.every(f => isNaN(input[f]))) {
    out.innerHTML = placeHtml +
      '<p class="error">Not enough details to suggest a crop. Add at least one of N, P, K, pH, temperature, humidity or rainfall.</p>' +
      notes;
    return;
  }

  const { ranked, used } = recommend(input);
  const cropList = ranked.filter(c => !isVeg(c.name));
  const vegList = ranked.filter(c => isVeg(c.name));

    out.innerHTML = placeHtml +
    `<div class="rgroups">` +
      groupHtml("Crop", "🌾", cropList, "crops") +
      groupHtml("Vegetable", "🥕", vegList, "vegetables") +
    `</div>` +
    notes +
    `<p class="basis">Chosen using: ${used.map(f => labels[f]).join(", ")}.
      ${used.length < fields.length ? "Add more details for a more accurate result." : ""}</p>`;
}

// Gets the local weather by itself if the weather boxes are empty
async function fillWeather() {
  const ids = ["temp", "humidity", "rainfall"];
  const allEmpty = ids.every(id => { const b = document.getElementById(id); return !b || b.value === ""; });
  if (!allEmpty) return;
  try {
    const loc = await getLocation();                            // from scan.js
    const w = await fetchWeather(loc.latitude, loc.longitude);  // from scan.js
    ids.forEach(id => { const b = document.getElementById(id); if (b) b.value = w[id]; });
  } catch (e) { /* weather is optional */ }
}

document.getElementById("go").addEventListener("click", async () => {
  await fillWeather();
  runCrop();
});