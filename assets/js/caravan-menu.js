/* Desktop vehicle navigation. The original catalogue link remains usable on its own. */
(() => {
  "use strict";
  const nav = document.getElementById("menu");
  const link = nav?.querySelector('a[href$="#produkte"],a[href$="#avci"],a[href$="#vail"]');
  if (!link) return;

  const desktop = matchMedia("(min-width: 1221px)");
  const en = document.documentElement.lang === "en";
  const home = document.body.dataset.page === "index";
  const url = file => file + (en ? "?lang=en" : "");
  const section = hash => (home ? "" : url("index.html")) + "#" + hash;
  const thumbnail = slug => "images/navigation/" + slug + ".webp";
  // Use the same orientation and readable decals as the catalogue cards.
  const leftFacing = {
    "luxon-x1-offroad": "tow-luxon-x1",
    "europlus": "tow-europlus",
    "microvan": "tow-microvan",
    "vail-360x": "tow-vail-360x"
  };
  const brands = [
    { id: "ankaravan", title: "ANKARAVAN", featured: "new-400", models: [
      ["new-400", "New 400"], ["eco-350", "Eco 350"],
      ["mini-270", "Mini 270"], ["micro-240", "Micro 240"]
    ] },
    { id: "avci", title: "A.V.C.I", featured: "luxon-x1-offroad", models: [
      ["lifeplus-333", "LifePlus 333"], ["microvan", "MicroVan"],
      ["europlus", "EuroPlus"], ["luxon-s", "Luxon S"],
      ["luxon-x", "Luxon X"], ["luxon-x1-offroad", "Luxon X1 Offroad"]
    ] },
    { id: "vail", title: "VAIL", featured: "vail-370-f", models: [
      ["vail-370-f", "VAIL 370 F"], ["vail-360x", "VAIL 360X Comfort Plus"],
      ["vail-300x", "VAIL 300X Comfort Plus"]
    ] }
  ];

  const root = document.createElement("div");
  root.className = "caravan-nav";
  const label = en ? "Caravan models" : "Wohnwagenmodelle";
  const block = ({ id, title, featured, models }) => {
    const current = models.find(([slug]) => document.body.dataset.page === "wohnwagen-" + slug);
    const initial = id === "ankaravan" ? featured : current?.[0] || featured;
    const rows = models.map(([slug, name]) =>
      `<li><a href="${url("wohnwagen-" + slug + ".html")}" data-vehicle="${slug}"
        ${current?.[0] === slug ? 'aria-current="page"' : ""}>${name}</a></li>`
    ).join("");
    return `<div class="caravan-column" data-default="${initial}">
      <a class="caravan-brand" href="${section(id)}">
        <span><strong>${title}</strong><small>${models.length} ${en ? "models" : "Modelle"}</small></span>
        <div class="caravan-preview tow-view">
          <picture><img alt="" decoding="async"></picture>
        </div>
      </a>
      <ul aria-label="${title}">${rows}</ul>
    </div>`;
  };
  root.innerHTML = `
    <button class="caravan-toggle" type="button" aria-controls="caravan-flyout" aria-expanded="false" aria-label="${label}">
      <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 6 4.5 4.5L12.5 6"/></svg>
    </button>
    <div id="caravan-flyout" role="group" aria-label="${label}" hidden>
      <div class="caravan-sheet">
        <div class="caravan-columns">${brands.map(block).join("")}</div>
        <div class="caravan-actions">
          <a href="${section("produkte")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
            ${en ? "All caravans" : "Alle Wohnwagen"}
          </a>
          <a href="${url("kontakt.html")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m3 6 9 7 9-7"/></svg>
            ${en ? "Request advice" : "Beratung anfragen"}
          </a>
        </div>
      </div>
    </div>`;
  const button = root.querySelector(".caravan-toggle");
  const flyout = root.querySelector("#caravan-flyout");
  const columns = Array.from(flyout.querySelectorAll(".caravan-column"));
  const actions = Array.from(flyout.querySelectorAll("a"));
  let leaveTimer;
  let loaded = false;

  function preview(column, slug = column.dataset.default) {
    const img = column.querySelector("img");
    if (img.dataset.shown === slug) return;
    img.dataset.shown = slug;
    const picture = img.parentElement;
    const correction = leftFacing[slug];
    picture.className = correction ? "tow-right " + correction : "";
    img.src = thumbnail(slug);
    if (correction) picture.style.setProperty("--cutout", `url("${img.src}")`);
    else picture.style.removeProperty("--cutout");
  }
  for (const column of columns) {
    const show = e => {
      const row = e.target.closest("[data-vehicle]");
      if (row) preview(column, row.dataset.vehicle);
      else if (e.target.closest(".caravan-brand")) preview(column);
    };
    column.addEventListener("pointerover", show);
    column.addEventListener("focusin", show);
    column.addEventListener("pointerleave", () => preview(column));
    column.addEventListener("focusout", e => {
      if (!column.contains(e.relatedTarget)) preview(column);
    });
  }
  function open() {
    clearTimeout(leaveTimer);
    if (!desktop.matches || !flyout.hidden) return;
    const language = document.getElementById("languageSwitcherButton");
    if (language?.getAttribute("aria-expanded") === "true") language.click();
    columns.forEach(column => preview(column));
    flyout.hidden = false;
    button.setAttribute("aria-expanded", "true");
    root.classList.add("is-open");
    if (!loaded) {
      // Only fetch the small model thumbnails after the first desktop interaction.
      for (const row of flyout.querySelectorAll("[data-vehicle]")) {
        const image = new Image();
        image.fetchPriority = "low";
        image.src = thumbnail(row.dataset.vehicle);
      }
      loaded = true;
    }
  }
  function close() {
    clearTimeout(leaveTimer);
    flyout.hidden = true;
    root.classList.remove("is-open");
    button.setAttribute("aria-expanded", "false");
  }
  function mount() {
    close();
    if (desktop.matches && !root.isConnected) {
      link.replaceWith(root);
      root.prepend(link);
      nav.classList.add("has-caravans");
    } else if (!desktop.matches && root.isConnected) {
      root.replaceWith(link);
      nav.classList.remove("has-caravans");
    }
  }
  root.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse" || event.pointerType === "pen") open();
  });
  root.addEventListener("pointerleave", () => {
    // Allow diagonal movement from the navigation link to either outer column.
    leaveTimer = setTimeout(() => {
      if (!flyout.contains(document.activeElement)) close();
    }, 240);
  });
  button.addEventListener("click", () => flyout.hidden ? open() : close());
  root.addEventListener("click", event => {
    if (event.target.closest("a")) close();
  });
  root.addEventListener("focusout", event => {
    if (!root.contains(event.relatedTarget)) close();
  });
  root.addEventListener("keydown", event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    open();
    const pos = actions.indexOf(event.target);
    const increasing = event.key === "ArrowDown";
    const index = pos < 0 ? (increasing ? 0 : actions.length - 1) :
      (pos + (increasing ? 1 : -1) + actions.length) % actions.length;
    actions[index].focus();
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || flyout.hidden) return;
    if (flyout.contains(document.activeElement)) button.focus({preventScroll:true});
    close();
  });
  document.addEventListener("pointerdown", event => {
    if (!flyout.hidden && !root.contains(event.target)) close();
  });
  window.addEventListener("blur", close);
  window.addEventListener("pagehide", close);
  desktop.addEventListener("change", mount);
  mount();
})();
