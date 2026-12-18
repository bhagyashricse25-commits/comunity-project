(() => {
  const $ = id => document.getElementById(id);

  // The menu button opens and closes the small menu
  $("menuBtn").addEventListener("click", () => { $("menuList").hidden = !$("menuList").hidden; });
  $("menuList").addEventListener("click", () => { $("menuList").hidden = true; });
  document.addEventListener("click", e => {
    if (!e.target.closest(".menu-wrap")) $("menuList").hidden = true;
  });

  // The bell shows a small message
  let toastTimer;
  $("bellBtn").addEventListener("click", () => {
    const t = $("toast");
    t.textContent = "No new notifications";
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 2500);
  });

  // Banner messages with dots
  const slides = [
    "Healthy Crops<br>Happy Farmers",
    "Test your soil.<br>Grow smarter.",
    "Save water.<br>Grow more.",
    "Right fertilizer.<br>Right amount.",
    "Plan early.<br>Harvest well."
  ];
  const dots = $("bannerDots");
  let current = 0, timer;

  function show(i) {
    current = i;
    $("bannerText").innerHTML = slides[i];
    [...dots.children].forEach((d, k) => d.classList.toggle("on", k === i));
  }
  function start() {
    clearInterval(timer);
    timer = setInterval(() => show((current + 1) % slides.length), 4000);
  }
  slides.forEach((_, i) => {
    const d = document.createElement("span");
    d.addEventListener("click", () => { show(i); start(); });
    dots.appendChild(d);
  });
  show(0);
  start();

  // Weather for the visitor's location (Open-Meteo, free, no key)
  function describe(code) {
    if (code === 0) return ["Sunny", "☀️"];
    if (code <= 2) return ["Partly cloudy", "⛅"];
    if (code === 3) return ["Cloudy", "☁️"];
    if (code <= 48) return ["Foggy", "🌫️"];
    if (code <= 57) return ["Drizzle", "🌦️"];
    if (code <= 67) return ["Rain", "🌧️"];
    if (code <= 77) return ["Snow", "❄️"];
    if (code <= 82) return ["Rain showers", "🌦️"];
    if (code <= 86) return ["Snow showers", "❄️"];
    return ["Thunderstorm", "⛈️"];
  }

  async function loadWeather() {
    $("wDesc").textContent = "Loading weather...";
    try {
      const pos = await new Promise((resolve, reject) => {
        if (!navigator.geolocation) return reject(new Error("No geolocation"));
        navigator.geolocation.getCurrentPosition(p => resolve(p.coords), reject, { timeout: 10000 });
      });
      const url = "https://api.open-meteo.com/v1/forecast" +
        `?latitude=${pos.latitude}&longitude=${pos.longitude}` +
        "&current=temperature_2m,relative_humidity_2m,weather_code,is_day&timezone=auto";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Weather request failed");
      const c = (await res.json()).current;

      let [text, icon] = describe(c.weather_code);
      if (c.weather_code === 0 && c.is_day === 0) { text = "Clear night"; icon = "🌙"; }

      $("wTemp").textContent = Math.round(c.temperature_2m) + "°C";
      $("wDesc").textContent = text;
      $("wIcon").textContent = icon;
      $("wHum").textContent = Math.round(c.relative_humidity_2m) + "%";
    } catch (e) {
      $("wDesc").textContent = "Tap to allow location";
    }
  }
  $("weatherCard").addEventListener("click", loadWeather);
  loadWeather();
})();