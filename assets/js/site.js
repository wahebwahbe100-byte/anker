(() => {
  "use strict";
  const english = new URL(location.href).searchParams.get("lang") === "en";
  const lang = english ? "en" : "de";
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector("#mobileToggle");
  const menu = document.querySelector("#menu");
  const switcher = document.querySelector("#languageSwitcher");
  const choice = document.querySelector("#languageSwitcherButton");
  const options = document.querySelector("#languageSwitcherMenu");
  const logo = document.querySelector("#siteHeaderLogoImage");
  const t = window.ankerEnglish || {};
  document.documentElement.lang = lang;
  document.getElementById("year").textContent = new Date().getFullYear();

  function translate() {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (node.parentElement.closest('.lang-switch, script, style, noscript, textarea, [translate="no"]'))
        continue;
      const original = node.nodeValue.trim();
      const key = original.replace(/\s+/g, " ");
      if (!key) continue;
      const price = /^(\d{1,3}(?:\.\d{3})*|\d+)(?:,(\d{2}))? €$/.exec(key);
      if (price) {
        const euros = price[1].replaceAll(".", ",");
        const cents = price[2] ? "." + price[2] : "";
        node.nodeValue = node.nodeValue.replace(original, () => "€" + euros + cents);
      } else if (Object.hasOwn(t, key)) {
        node.nodeValue = node.nodeValue.replace(original, () => t[key]);
      }
    }
    for (const name of ["alt", "aria-label", "placeholder", "title"]) {
      for (const el of document.querySelectorAll("[" + name + "]")) {
        const value = el.getAttribute(name).trim().replace(/\s+/g, " ");
        if (Object.hasOwn(t, value)) el.setAttribute(name, t[value]);
      }
    }
    if (t.title) {
      document.title = t.title;
      for (const el of document.querySelectorAll('meta[property="og:title"],meta[name="twitter:title"]'))
        el.content = t.title;
    }
    if (t.description) {
      const fields = 'meta[property="og:description"],meta[name="twitter:description"],meta[name="description"]';
      for (const el of document.querySelectorAll(fields)) el.content = t.description;
    }
    const locale = document.querySelector('[property="og:locale"]');
    if (locale) locale.content = "en_GB";
    for (const a of document.querySelectorAll("a[href]")) {
      const href = a.getAttribute("href");
      if (!/^[a-z0-9-]+\.html(?:[?#]|$)/i.test(href)) continue;
      const url = new URL(href, location.href);
      url.searchParams.set("lang", "en");
      a.href = url.href;
    }
  }
  if (english) translate();

  const setMenu = (open) => {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute(
      "aria-label",
      english ? (open ? "Close menu" : "Open menu") : open ? "Menü schließen" : "Menü öffnen",
    );
  };
  const setOptions = (open) => {
    options.hidden = !open;
    choice.setAttribute("aria-expanded", String(open));
  };

  function close() {
    setMenu(false);
    setOptions(false);
  }

  function updateHeader() {
    const folded = scrollY > 40;
    header.classList.toggle("is-scrolled", folded);
    const name = folded && innerWidth <= 760 ? "images/logo-icon.png" : logo.dataset.logoDesktop;
    if (logo.getAttribute("src") !== name) logo.setAttribute("src", name);
  }
  toggle.addEventListener("click", () => {
    setOptions(false);
    setMenu(!menu.classList.contains("is-open"));
    if (menu.classList.contains("is-open")) menu.querySelector("a").focus({ preventScroll: true });
  });
  choice.addEventListener("click", () => {
    setMenu(false);
    setOptions(options.hidden);
  });
  document.addEventListener("click", (e) => {
    if (!switcher.contains(e.target)) setOptions(false);
    if (!toggle.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (!options.hidden) choice.focus();
    if (menu.classList.contains("is-open")) toggle.focus();
    close();
  });
  document.querySelector("#languageCurrentCode").textContent = lang.toUpperCase();
  const flag = document.querySelector("#languageCurrentFlag");
  flag.src = english ? "images/gb.png" : "images/de.png";
  choice.setAttribute("aria-label", english ? "EN – Change language" : "DE – Sprache ändern");
  flag.alt = english ? "English" : "Deutsch";
  for (const o of options.querySelectorAll("[data-language]")) {
    const active = o.dataset.language === lang;
    o.classList.toggle("is-active", active);
    o.setAttribute("aria-current", String(active));
    o.addEventListener("click", () => {
      if (active) {
        setOptions(false);
        choice.focus();
        return;
      }
      const url = new URL(location.href);
      if (english) url.searchParams.delete("lang");
      else url.searchParams.set("lang", "en");
      location.assign(url.href);
    });
  }
  updateHeader();
  addEventListener("scroll", updateHeader, { passive: true });
  addEventListener("resize", () => {
    updateHeader();
    if (innerWidth > 1220) setMenu(false);
  });
  const contents = Array.from(document.querySelectorAll('.side-card a,.home .menu a[href^="#"]'))
    .map((link) => ({ link, el: document.getElementById(link.hash.slice(1)) }))
    .filter((v) => v.el);
  if (contents.length) {
    const refresh = () => {
      const active = contents.filter((v) => v.el.getBoundingClientRect().top <= 145).at(-1) || contents[0];
      contents.forEach((v) =>
        v.link.classList.toggle(menu.contains(v.link) ? "is-current-link" : "is-current", active === v),
      );
    };
    refresh();
    addEventListener("scroll", refresh, { passive: true });
  }
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const reveal = (entries, observer) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.classList.replace("is-pending", "is-revealed");
        observer.unobserve(target);
      }
    };
    const opening = document.querySelector("#produkte .event-header");
    if (opening) {
      opening.classList.add("is-pending");
      new IntersectionObserver(reveal, { threshold: 0.28, rootMargin: "0px 0px -8% 0px" }).observe(opening);
    }
    const observer = new IntersectionObserver(reveal, { rootMargin: "0px 0px -3% 0px" });
    document
      .querySelectorAll(
        ".reveal,.reveal-left,.reveal-right,.reveal-zoom,.section-head,.benefit,.step,.image-panel,.gallery-item",
      )
      .forEach((el) => {
        if (el.getBoundingClientRect().top < innerHeight * 0.94) return;
        el.classList.add("is-pending");
        observer.observe(el);
      });
  }
})();
