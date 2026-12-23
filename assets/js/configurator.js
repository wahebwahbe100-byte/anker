(() => {
  const en = document.documentElement.lang === "en";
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
  const touring = (price, packagePrice = 1199) => ({
    price,
    options: {
      autark: ["Autarkpaket", "Off-grid package", packagePrice],
      ...commonOptions,
      kassette: ["Fest installiertes Kassetten-WC", "Permanently installed cassette toilet", 699],
    },
  });
  const models = {
    EuroPlus: touring(18499, 1299),
    "Luxon X1 Offroad": { price: 18999, options: commonOptions },
    "Luxon X": touring(15499),
    "Luxon S": touring(18999),
    MicroVan: touring(14999),
    "LifePlus 333": touring(16499, 1100),
  };
  if (!Object.hasOwn(models, model)) return;
  const { price: basePrice, options: available } = models[model];
  const amount = new Intl.NumberFormat(en ? "en-GB" : "de-DE", {
    style: "currency", currency: "EUR", maximumFractionDigits: 0, minimumFractionDigits: 0,
  });
  const costOf = (keys) => keys.reduce((sum, id) => sum + available[id][2], 0);
  const selected = new Set((query.get("extras") || "").split(",").filter(Boolean));

  if (message) {
    if (message.value || !selected.size) return;
    const items = Object.keys(available).filter((key) => selected.has(key));
    const upgrades = items.filter((id) => id.startsWith("li"));
    if (!items.length || upgrades.length > 1) return;
    if (available.autark && upgrades.length && !selected.has("autark")) return;
    const display = amount.format(basePrice + costOf(items));
    const intro = en
      ? "Please send me a quote for the A.V.C.I Caravan " + model + " (2027) with the following options."
      : "Bitte senden Sie mir ein Angebot für den A.V.C.I Caravan " + model + " (2027) mit folgender Sonderausstattung.";
    message.value = intro + "\n\n" + items.map((key) => "• " + available[key][en ? 1 : 0]).join("\n");
    message.value += "\n\n" + (en ? "Estimated total incl. VAT " : "Voraussichtlicher Gesamtpreis inkl. MwSt. ") + display;
    return;
  }

  const section = document.getElementById("preisliste");
  if (!section) return;
  const reset = document.getElementById("reset-extras");
  const choices = Array.from(section.querySelectorAll(".price-row input"));
  const links = Array.from(document.querySelectorAll("[data-inquiry]"));
  const kit = section.querySelector('input[value="autark"]');
  const batteries = document.getElementById("battery-upgrades");
  if (selected.size) {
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
    const cost = costOf(ids);
    document.getElementById("extras-price").textContent = amount.format(cost);
    document.getElementById("total-price").textContent = amount.format(cost + basePrice);
    reset.hidden = !ids.length;
    const params = new URLSearchParams({ modell: model });
    if (en) params.set("lang", "en");
    if (ids.length) params.set("extras", ids.join(","));
    for (const link of links) link.href = "kontakt.html?" + params + "#inquiryForm";
    return params.get("extras");
  }
  section.classList.add("is-interactive");
  section.querySelector(".option-hint").hidden = false;

  function saveSelection() {
    const extras = update();
    const url = new URL(location.href);
    if (extras) url.searchParams.set("extras", extras);
    else url.searchParams.delete("extras");
    if (location.protocol !== "file:") history.replaceState(history.state, "", url);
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
