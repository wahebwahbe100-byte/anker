(() => {
  const language = document.documentElement.lang === "en" ? "en" : "de";
  const en = language === "en";
  const query = new URLSearchParams(location.search);
  const message = document.getElementById("message");
  const model = message ? query.get("modell") : document.getElementById("model-title")?.textContent.trim();
  const commonOptions = {
    li100: ["100 Ah Lithiumbatterie", "100 Ah lithium battery", 350],
    li150: ["150 Ah Lithiumbatterie", "150 Ah lithium battery", 480],
    li200: ["200 Ah Lithiumbatterie", "200 Ah lithium battery", 600],
    klima: ["12 V Dachklimaanlage", "12 V roof air conditioner", 1300],
    therme: ["Warmwassertherme", "Water heater", 750],
    heizung: ["5 kW Dieselstandheizung", "5 kW diesel parking heater", 499],
    citywasser: ["Citywasseranschluss", "Mains water connection", 299],
    grauwasser: ["Mobiler Grauwassertank", "Portable grey water tank", 99],
    tv: ["19-Zoll-Smart-TV inklusive Halterung", "19-inch smart TV with bracket", 399],
    sat: ["Mobile Dach-Satellitenantenne", "Mobile roof satellite antenna", 599],
    wc: ["Portable Campingtoilette", "Portable camping toilet", 150],
    stufe: ["Ausziehbare Eingangstrittstufe", "Retractable entrance step", 150],
    gardinen: ["Gardinenset", "Curtain set", 399],
    knott: ["KNOTT Antischlingerkupplung", "KNOTT anti-sway coupling", 749],
  };
  const touringOptions = {
    autark: ["Autarkpaket", "Off-grid package", 1199],
    ...commonOptions,
    kassette: ["Fest installiertes Kassetten-WC", "Permanently installed cassette toilet", 699],
  };
  const models = {
    EuroPlus: {...touringOptions, autark:["Autarkpaket","Off-grid package",1299]},
    "Luxon X1 Offroad": commonOptions,
    "Luxon X": touringOptions,
    "Luxon S": touringOptions,
    "MicroVan": touringOptions,
    "LifePlus 333": {...touringOptions, autark:["Autarkpaket","Off-grid package",1100]},
  };
  if (!Object.hasOwn(models, model)) return;
  const available = models[model];
  if (message) {
    if (message.value || !query.has("extras")) return;
    const ids = new Set(query.get("extras").split(","));
    const items = Object.keys(available).filter((key) => ids.has(key));
    const upgrades = items.filter((id) => id.startsWith("li"));
    if (!items.length || upgrades.length > 1) return;
    if (available.autark && upgrades.length && !ids.has("autark")) return;
    const basePrices = {
  "Luxon X": 15499,
  "Luxon X1 Offroad": 18999,
  "Luxon S": 18999,
  "EuroPlus": 18499,
  "MicroVan": 14999,
  "LifePlus 333": 16499
};
    const estimate = basePrices[model] + items.reduce((sum,key) => sum + available[key][2],0);
    const display = new Intl.NumberFormat(en ? 'en-GB' : 'de-DE', {
      style:'currency',currency:'EUR',maximumFractionDigits:0,minimumFractionDigits:0
    }).format(estimate);
    const intro = en
      ? "Please send me a quote for the A.V.C.I Caravan " + model + " (2027) with the following options."
      : "Bitte senden Sie mir ein Angebot für den A.V.C.I Caravan " + model + " (2027) mit folgender Sonderausstattung.";
    message.value = intro + "\n\n" + items.map((key) => "• " + available[key][en ? 1 : 0]).join("\n");
    message.value += "\n\n" + (en ? "Estimated total incl. VAT " : "Voraussichtlicher Gesamtpreis inkl. MwSt. ") + display;
    return;
  }

  const section = document.getElementById("preisliste");
  if (!section) return;
  const all = document.getElementById("toggle-groups");
  const groups = Array.from(document.querySelectorAll(".equipment-list details"));
  const updateText = () => {
    const opened = groups.every((group) => group.open);
    all.textContent = en ? (opened ? "Collapse all" : "Expand all") : (opened ? "Alle schließen" : "Alle öffnen");
    all.setAttribute("aria-expanded", String(opened));
  };
  all.addEventListener("click", () => {
    const open = !groups.every((group) => group.open);
    for (const group of groups) group.open = open;
    updateText();
  });
  groups.forEach((group) => group.addEventListener("toggle", updateText));
  updateText();
  all.hidden = false;
  if (en) {
    const pdf = document.getElementById("price-pdf");
    pdf.href = pdf.getAttribute("href").replace("-DE.pdf", "-EN.pdf");
  }
  const basePrice = Number(document.getElementById("base-price").dataset.value);
  const amount = new Intl.NumberFormat(en ? "en-GB" : "de-DE", {
    style: "currency", currency: "EUR", maximumFractionDigits: 0, minimumFractionDigits: 0,
  });
  const reset = document.getElementById("reset-extras");
  const choices = Array.from(section.querySelectorAll(".price-row input"));
  const links = Array.from(document.querySelectorAll("[data-inquiry]"));
  const kit = section.querySelector('input[value="autark"]');
  const batteries = document.getElementById("battery-upgrades");
  if (Object.hasOwn(models, model) && query.has("extras")) {
    const selected = new Set(query.get("extras").split(","));
    for (const input of choices) {
      if (Object.hasOwn(available, input.value) && selected.has(input.value)) input.checked = true;
    }
  }
  function update() {
    if (kit && batteries) {
      batteries.disabled = !kit.checked;
      if (!kit.checked) batteries.querySelector('input[value="standard"]').checked = true;
    }
    const ids = choices.filter((input) => input.checked && !input.matches(":disabled") && Object.hasOwn(available, input.value))
      .map((input) => input.value);
    const cost = ids.reduce((sum, id) => sum + available[id][2], 0);
    document.getElementById("extras-price").textContent = amount.format(cost);
    document.getElementById("total-price").textContent = amount.format(cost + basePrice);
    reset.hidden = !ids.length;
    const params = new URLSearchParams({ modell: model });
    if (en) params.set("lang", "en");
    if (ids.length) params.set("extras", ids.join(","));
    for (const link of links) link.href = "kontakt.html?" + params + "#inquiryForm";
  }
  section.classList.add("interactive");
  section.querySelector(".option-hint").hidden = false;
  function saveSelection() {
    update();
    if (!Object.hasOwn(models, model)) return;
    const url = new URL(location.href);
    const extras = new URL(links[0].href).searchParams.get("extras");
    if (extras) url.searchParams.set("extras", extras);
    else url.searchParams.delete("extras");
    history.replaceState(history.state, "", url);
  }
  section.addEventListener("change", saveSelection);
  reset.addEventListener("click", () => {
    choices.forEach((input) => { input.checked = input.defaultChecked; });
    saveSelection();
    choices[0].focus();
  });
  addEventListener("pageshow", update);
  update();
})();
