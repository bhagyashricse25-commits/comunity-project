(() => {
  const panels = document.querySelectorAll(".panel");
  const hero = document.querySelector(".hero");

  const info = {
    crop: ["Crop Recommendation System", "Enter your soil and weather details to find the best crop for your farm."],
    fert: ["Fertilizer Recommendation", "Enter your crop, field size and soil test values to get a fertilizer plan."],
    irri: ["Irrigation Recommendation", "Tell us your crop, land shape and water source to find the best way to water your field."]
  };

  window.showPanel = name => {
    panels.forEach(p => { p.hidden = p.id !== name; });
    const isHome = name === "home";
    hero.hidden = isHome;                       // the Home screen has its own header
    if (!isHome && info[name]) {
      document.getElementById("heroTitle").textContent = info[name][0];
      document.getElementById("heroSub").textContent = info[name][1];
    }
    window.scrollTo({ top: 0 });
  };

  // Any button with data-go="..." opens that page
  document.addEventListener("click", e => {
    const go = e.target.closest("[data-go]");
    if (go && !go.disabled) window.showPanel(go.dataset.go);
  });

  window.showPanel("home");
})();