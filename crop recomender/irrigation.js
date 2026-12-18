(() => {
  const groupOf = {
    "Rice":"paddy", "Jute":"paddy",
    "Wheat":"drycereal", "Jowar":"drycereal", "Bajra":"drycereal", "Ragi":"drycereal",
    "Maize":"maize",
    "Chickpea":"pulseoil", "Pigeon Peas":"pulseoil", "Mung Bean":"pulseoil", "Black Gram":"pulseoil",
    "Lentil":"pulseoil", "Groundnut":"pulseoil", "Mustard":"pulseoil", "Soybean":"pulseoil",
    "Sunflower":"pulseoil", "Sesame":"pulseoil",
    "Cotton":"cotton", "Sugarcane":"sugarcane",
    "Potato":"veg", "Onion":"veg", "Tomato":"veg", "Brinjal":"veg", "Cabbage":"veg",
    "Cauliflower":"veg", "Okra":"veg", "Chilli":"veg",
    "Turmeric":"rhizome", "Ginger":"rhizome", "Black Pepper":"pepper",
    "Tea":"teacoffee", "Coffee":"teacoffee", "Rubber":"rubber", "Banana":"banana",
    "Mango":"orchard", "Orange":"orchard", "Pomegranate":"orchard", "Guava":"orchard",
    "Apple":"orchard", "Papaya":"orchard", "Grapes":"orchard", "Cashew":"orchard",
    "Arecanut":"orchard", "Coconut":"orchard"
  };

  // How well each method suits each crop group (0 = not suitable, 5 = best)
  const base = {
    paddy:     { flood:5, furrow:0, border:0, sprinkler:1, drip:1, basin:0 },
    drycereal: { flood:3, furrow:3, border:4, sprinkler:4, drip:1, basin:0 },
    maize:     { flood:1, furrow:5, border:2, sprinkler:4, drip:3, basin:0 },
    pulseoil:  { flood:2, furrow:3, border:3, sprinkler:5, drip:3, basin:0 },
    cotton:    { flood:1, furrow:4, border:1, sprinkler:2, drip:5, basin:0 },
    sugarcane: { flood:2, furrow:4, border:1, sprinkler:2, drip:5, basin:0 },
    veg:       { flood:1, furrow:4, border:1, sprinkler:3, drip:5, basin:0 },
    rhizome:   { flood:1, furrow:3, border:1, sprinkler:4, drip:4, basin:0 },
    pepper:    { flood:1, furrow:0, border:0, sprinkler:3, drip:5, basin:3 },
    teacoffee: { flood:0, furrow:0, border:0, sprinkler:5, drip:4, basin:1 },
    rubber:    { flood:0, furrow:0, border:0, sprinkler:2, drip:4, basin:3 },
    banana:    { flood:2, furrow:3, border:0, sprinkler:1, drip:5, basin:2 },
    orchard:   { flood:1, furrow:1, border:0, sprinkler:2, drip:5, basin:3 },
    general:   { flood:2, furrow:3, border:3, sprinkler:3, drip:3, basin:1 }
  };

  const slopeMod = {
    flat:     { flood:1, furrow:1, border:1, basin:1 },
    gentle:   { flood:-1, furrow:1 },
    moderate: { flood:-2, furrow:-1, border:-3, sprinkler:1, drip:1 },
    steep:    { flood:-4, furrow:-3, border:-4, sprinkler:1, drip:1, basin:-1 },
    uneven:   { flood:-3, furrow:-1, border:-3, sprinkler:1, drip:1, basin:-1 },
    terraced: { flood:1, furrow:-1, border:-2, drip:1, basin:1 }
  };
  const sourceMod = {
    canal:    { flood:1, furrow:1, border:1, sprinkler:-1, drip:-1, basin:1 },
    river:    {},
    openwell: { flood:-1, sprinkler:1, drip:1 },
    borewell: { flood:-1, sprinkler:1, drip:1 },
    pond:     { flood:-1, sprinkler:1, drip:1 },
    rain:     { flood:-2, furrow:-1, border:-1, sprinkler:1, drip:1 }
  };
  const supplyMod = {
    adequate: {},
    limited:  { drip:2, sprinkler:1, flood:-2, border:-1, furrow:-1 },
    seasonal: { drip:1, sprinkler:1, flood:-1 }
  };
  const textureMod = {
    sandy:  { flood:-2, border:-2, furrow:-1, sprinkler:1, drip:1, basin:-1 },
    clayey: { flood:1, sprinkler:-1, drip:1 },
    loamy:  {}, silty: {}
  };
  const typeMod = {
    red:      { flood:-1, sprinkler:1, drip:1 },
    laterite: { flood:-1, sprinkler:1, drip:1 },
    sandy:    { flood:-1, sprinkler:1, drip:1 },
    saline:   { sprinkler:-1 }
  };
  const qualityMod = {
    good:  {},
    muddy: { drip:-1 },
    salty: { drip:1, sprinkler:-2, flood:-1 },
    iron:  { drip:-1 },
    algae: { drip:-1 }
  };

  const methods = {
    flood:     { name:"Basin / flood irrigation",
                 what:"The field is divided into small basins. Each basin is filled with water.",
                 tips:["Level the land well. This saves a lot of water."] },
    furrow:    { name:"Furrow irrigation",
                 what:"Water flows in small channels between the crop rows.",
                 tips:["Water every second furrow to save water.", "Keep the slope of the furrows gentle so the soil does not wash away."] },
    border:    { name:"Border-strip irrigation",
                 what:"The field is divided into long strips. Water flows down each strip.",
                 tips:["Works best on land with a gentle, even slope."] },
    sprinkler: { name:"Sprinkler irrigation",
                 what:"Water is sprayed over the crop like rain.",
                 tips:["Water in the morning or evening. Do not water when the wind is strong.", "You need a pump that gives enough pressure."] },
    drip:      { name:"Drip irrigation",
                 what:"Water goes drop by drop to the roots of each plant through pipes.",
                 tips:["Always use a filter so the pipes do not get blocked.", "You can also send fertilizer through the pipes. This saves fertilizer."] },
    basin:     { name:"Ring-basin irrigation",
                 what:"A round basin is made around each tree and filled with water.",
                 tips:["Make the basin bigger as the tree grows.", "Cover the soil in the basin with dry leaves or straw to keep it moist."] }
  };

  const soilTypeTips = {
    alluvial: "Alluvial soil holds water well. Water when the top soil starts to dry.",
    black:    "Black soil holds a lot of water and cracks when dry. Water deeply but less often, and do not over-water.",
    red:      "Red soil holds little water. Water in small amounts and more often.",
    laterite: "Laterite soil drains fast and holds little water. Water in small amounts and cover the soil with mulch.",
    sandy:    "Sandy and desert soil loses water very fast. Use drip or sprinkler and cover the soil with mulch.",
    mountain: "Water runs off fast on hill soil. Use contour bunds and drip or sprinkler.",
    saline:   "Salty soil needs extra care. Sprinklers can burn the leaves of sensitive crops. Ask your agriculture officer about washing out the salts and using gypsum."
  };
  const textureTips = {
    sandy:  "Sandy soil drains very fast. Water often, in small amounts.",
    loamy:  "Loamy soil is good for most crops. Water when the top soil starts to dry.",
    clayey: "Clay soil takes in water slowly. Water slowly and in smaller amounts so the water does not run off or stand on top.",
    silty:  "Silty soil holds water well. Do not over-water."
  };
  const qualityTips = {
    muddy: "Your water is muddy. Let it rest in a tank so the mud settles, then use a sand filter and a screen filter. Clean the filters often.",
    salty: "Salty water can harm crops and soil. Get the water tested (EC). Choose salt-tolerant crops, water little and often, and give extra water now and then to wash salts below the roots. Ask your agriculture officer.",
    iron:  "Water with iron or hardness can block drip pipes with a red or white crust. Let the water stand in an open tank, filter it, and clean the pipes regularly.",
    algae: "Algae can block pipes. Cover the tank or pond, filter the water well, and flush the pipes often."
  };
  const sourceTips = {
    canal:    "Canal water comes only on fixed days. Keep a small farm pond or tank to store water for the days you do not get canal water.",
    river:    "River water carries mud and sand. Put a net on the pump pipe and filter the water.",
    openwell: "Open wells can go dry in summer. Check how much water your well gives and use a water-saving method.",
    borewell: "Borewell water can reduce in dry months. Irrigate only as much land as the borewell can support. A solar pump can lower your electricity bill.",
    pond:     "Pond water has mud and algae. Filter it well before it enters the pipes.",
    rain:     "If you depend on rain only, collect rainwater in a farm pond, cover the soil with straw or leaves, and give water at important stages like flowering."
  };
  const cropTips = {
    "Rice": "Do not keep the field flooded all the time. Let the water go down, then fill it again. This saves water, usually without losing yield.",
    "Cotton": "Drip with a plastic mulch sheet is common for cotton.",
    "Sugarcane": "Drip with fertilizer through the pipes, or watering every second furrow, saves water in sugarcane.",
    "Tea": "Sprinklers help during dry weather.",
    "Coffee": "Sprinklers are also used to give light showers that help coffee flower.",
    "Tomato": "Do not wet the leaves with sprinklers. Wet leaves can cause plant diseases.",
    "Brinjal": "Do not wet the leaves with sprinklers. Wet leaves can cause plant diseases.",
    "Chilli": "Do not wet the leaves with sprinklers. Wet leaves can cause plant diseases."
  };

  const $ = id => document.getElementById(id);
  const label = id => { const s = $(id); return s.options[s.selectedIndex].text.toLowerCase(); };
  const sum = (key, mods) => mods.reduce((t, m) => t + ((m && m[key]) || 0), 0);

  $("iCrop").innerHTML = crops.map(c => `<option>${c.name}</option>`).join("");

  $("irriGo").addEventListener("click", () => {
    const out = $("irriResults");
    const crop = $("iCrop").value;
    const soilType = $("iSoilType").value;
    const texture = $("iTexture").value;
    const slope = $("iSlope").value;
    const source = $("iSource").value;
    const supply = $("iSupply").value;
    const quality = $("iQuality").value;

    const group = groupOf[crop] || "general";
    const b = base[group];

    // Rice is flooded whatever the soil, so soil does not change its method
    const soilMods = group === "paddy" ? [] : [textureMod[texture], typeMod[soilType]];
    const mods = [slopeMod[slope], sourceMod[source], supplyMod[supply], qualityMod[quality], ...soilMods];

    const order = ["drip", "sprinkler", "furrow", "border", "basin", "flood"];
    const scored = Object.keys(b)
      .map(m => ({ m, base: b[m], score: b[m] + sum(m, mods) }))
      .sort((a, c) => c.score - a.score || order.indexOf(a.m) - order.indexOf(c.m));

    const best = scored[0];
    const alts = scored.slice(1).filter(s => s.score >= 3).slice(0, 2);
    const avoid = scored.filter(s => s.base >= 3 && s.score <= 1);

    // Tips
    const sloped = ["moderate", "steep", "uneven"].includes(slope);
    const tips = [...methods[best.m].tips];
    if (best.m === "drip" && sloped)
      tips.push("Use drippers that give equal water on slopes (pressure-compensating drippers), so every plant gets the same amount.");
    if (best.m === "drip" && ["canal", "river", "pond"].includes(source) && quality === "good")
      tips.push("Let the water rest in a tank first so the mud settles. Then pass it through a sand filter and a screen filter.");
    if (sloped)
      tips.push("Plant along the contour lines (across the slope) and build bunds or terraces so the soil does not wash away.");
    if (group === "paddy" && (texture === "sandy" || ["sandy", "red", "laterite"].includes(soilType)))
      tips.push("Rice needs a lot of water. This soil drains fast, so you will need much more water than usual.");
    if (soilTypeTips[soilType]) tips.push(soilTypeTips[soilType]);
    if (textureTips[texture]) tips.push(textureTips[texture]);
    if (qualityTips[quality]) tips.push(qualityTips[quality]);
    if (supply === "seasonal")
      tips.push("Your water is only there in some months. Store water in a farm pond or tank for the dry months.");
    if (cropTips[crop]) tips.push(cropTips[crop]);
    tips.push(sourceTips[source]);
    tips.push("Ask your district agriculture or horticulture office if you can get a subsidy for drip or sprinkler (for example, the PMKSY – Per Drop More Crop scheme).");
    const uniqueTips = [...new Set(tips)];

    out.innerHTML = `
      <div class="best">
        <small>Best way to water your field</small>
        <div class="crop small">${methods[best.m].name}</div>
        <div class="pct">${methods[best.m].what}</div>
      </div>
      ${best.score < 3 ? `<p class="warn">⚠️ ${crop} does not suit this land and water situation well. Try levelling or terracing the land, improving the water, or storing water in a farm pond.</p>` : ""}
      ${alts.length ? `<div class="alts"><div>Other good options:</div>${alts.map(a => `<span>${methods[a.m].name}</span>`).join("")}</div>` : ""}
      ${avoid.length ? `<div class="why"><h3>🚫 Do not use on your field</h3>${avoid.map(a => `<p>${methods[a.m].name}</p>`).join("")}</div>` : ""}
      <div class="why">
        <h3>💡 Tips</h3>
        ${uniqueTips.map(t => `<p>✅ ${t}</p>`).join("")}
      </div>
      <p class="basis">Advice for ${crop}. Slope: ${label("iSlope")}. Water from: ${label("iSource")} (${label("iSupply")}). Water quality: ${label("iQuality")}.</p>`;
  });
})();