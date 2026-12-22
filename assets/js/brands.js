(() => {
  const list = document.querySelector(".brand-switch");
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((tab) => document.getElementById(tab.getAttribute("aria-controls")));
  if (panels.some((panel) => !panel)) return;

  function select(index, updateURL = false) {
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(index === i));
      tab.tabIndex = index === i ? 0 : -1;
      panels[i].hidden = index !== i;
    });
    if (updateURL) history.replaceState(history.state, "", "#" + tabs[index].id);
  }
  function fromHash() {
    const index = tabs.findIndex((tab) => tab.id === location.hash.slice(1));
    if (index >= 0) select(index);
  }

  tabs.forEach((tab, i) => {
    panels[i].setAttribute("role", "tabpanel");
    panels[i].setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(i, true));
    tab.addEventListener("keydown", (e) => {
      const positions = {
        ArrowLeft: (i + tabs.length - 1) % tabs.length,
        ArrowRight: (i + 1) % tabs.length,
        Home: 0,
        End: tabs.length - 1,
      };
      if (!Object.hasOwn(positions, e.key)) return;
      e.preventDefault();
      select(positions[e.key], true);
      tabs[positions[e.key]].focus({ preventScroll: true });
    });
  });
  select(0);
  list.hidden = false;
  fromHash();
  addEventListener("hashchange", fromHash);
})();

(() => {
  const carousel = document.querySelector("#models-avci .model-carousel");
  if (!carousel) return;
  const deck = carousel.querySelector("#avci-cards");
  const cards = Array.from(deck.children);
  const size = 3;
  const pages = Math.ceil(cards.length / size);
  if (pages <= 1) return;

  const prev = carousel.querySelector(".model-prev");
  const next = carousel.querySelector(".model-next");
  const pager = carousel.querySelector(".model-pages");
  const status = carousel.querySelector(".model-announcement");
  const desktop = matchMedia("(min-width: 981px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const english = document.documentElement.lang === "en";
  let current = 0;
  let motion = [];

  if (english) {
    prev.setAttribute("aria-label", "Previous models");
    next.setAttribute("aria-label", "Next models");
  }
  const names = page => cards.slice(size * page, size * (page + 1))
    .map(card => card.querySelector("h3").textContent).join(", ");
  const buttons = Array.from({ length: pages }, (_, page) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-controls", deck.id);
    button.setAttribute("aria-label", (english ? "Show " : "Anzeigen: ") + names(page));
    button.addEventListener("click", () => change(page - current));
    pager.append(button);
    return button;
  });

  function render(direction = 0) {
    motion.forEach(animation => animation.cancel());
    motion = [];
    const paged = desktop.matches;
    carousel.classList.toggle("is-paged", paged);
    prev.hidden = next.hidden = pager.hidden = !paged;
    prev.disabled = current === 0;
    next.disabled = current === pages - 1;
    const animate = paged && direction && !reduced.matches && deck.clientWidth > 0;
    const step = animate ? direction * (deck.clientWidth + parseFloat(getComputedStyle(deck).columnGap)) : 0;
    cards.forEach((card, index) => {
      const wasVisible = !card.hasAttribute("inert");
      const visible = !paged || Math.floor(index / size) === current;
      card.toggleAttribute("inert", !visible);
      if (animate && visible !== wasVisible && card.animate) {
        motion.push(card.animate([
          { transform: 'translateX(' + (visible ? step : 0) + 'px)', visibility: "visible" },
          { transform: 'translateX(' + (visible ? 0 : -step) + 'px)', visibility: "visible" },
        ], { duration: 420, easing: "cubic-bezier(.24,.75,.22,1)" }));
      }
    });
    buttons.forEach((button, index) => button.setAttribute("aria-current", String(index === current)));
    status.textContent = paged ? names(current) : "";
  }

  function change(delta) {
    const target = current + delta;
    if (!desktop.matches || !delta || target < 0 || target >= pages) return;
    const focused = document.activeElement;
    const slot = cards.indexOf(focused);
    current = target;
    render(Math.sign(delta));
    if (slot !== -1) cards[Math.min(size * current + slot % size, cards.length - 1)].focus({preventScroll:true});
    if ((focused === prev || focused === next) && focused.disabled) {
      buttons[current].focus({preventScroll:true});
    }
  }
  prev.addEventListener("click", () => change(-1));
  next.addEventListener("click", () => change(1));
  carousel.addEventListener("keydown", event => {
    if (!desktop.matches || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    change(event.key === "ArrowRight" ? 1 : -1);
    if (pager.contains(event.target)) buttons[current].focus({preventScroll:true});
  });
  desktop.addEventListener("change", () => {
    const focused = cards.indexOf(document.activeElement);
    if (focused >= 0) current = Math.floor(focused / size);
    render();
  });
  render();
})();

// Keep reading and keyboard order in sync with the one-column phone layout.
// Capture the original order after the desktop carousel has built its pages.
(() => {
  const phone = matchMedia("(max-width: 760px)");
  const catalogues = Array.from(document.querySelectorAll(".brand-panel .sortiment-product-grid"), grid => ({
    grid,
    cards: Array.from(grid.children),
  }));
  function applyOrder() {
    for (const { grid, cards } of catalogues) {
      const order = phone.matches ? cards.slice().reverse() : cards;
      if (grid.firstElementChild === order[0]) continue;
      const focused = document.activeElement;
      const restoreFocus = grid.contains(focused);
      grid.append(...order);
      if (restoreFocus) focused.focus({ preventScroll: true });
    }
  }
  applyOrder();
  phone.addEventListener("change", applyOrder);
})();
