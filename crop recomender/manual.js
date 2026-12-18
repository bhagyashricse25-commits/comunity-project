document.addEventListener("click", function (e) {
  var btn = e.target.closest("#fManualToggle");
  if (!btn) return;

  var box = document.getElementById("fManualBox");
  if (!box) {
    console.error("The box with id fManualBox was not found in index.html");
    return;
  }
  box.hidden = !box.hidden;
  btn.setAttribute("aria-expanded", String(!box.hidden));
});