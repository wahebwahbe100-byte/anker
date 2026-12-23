(() => {
  const english = document.documentElement.lang === "en";
  const pdf = document.querySelector("#brochure, #price-pdf");
  if (english && pdf) pdf.href = pdf.getAttribute("href").replace("-DE.pdf", "-EN.pdf");

  const button = document.getElementById("toggle-groups");
  const groups = Array.from(document.querySelectorAll("#equipment-groups details"));
  if (!button || !groups.length) return;
  const expanded = () => groups.every((group) => group.open);
  const refresh = () => {
    const allOpen = expanded();
    button.textContent = english ? (allOpen ? "Collapse all" : "Expand all") : (allOpen ? "Alle schließen" : "Alle öffnen");
    button.setAttribute("aria-expanded", String(allOpen));
  };
  button.addEventListener("click", () => {
    const open = !expanded();
    groups.forEach((group) => { group.open = open; });
    refresh();
  });
  groups.forEach((group) => group.addEventListener("toggle", refresh));
  button.hidden = false;
  refresh();
})();
