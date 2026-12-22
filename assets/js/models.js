(() => {
  const card = document.querySelector(".slider-card");
  const dialog = document.querySelector("#gallery");
  if (!card || !dialog) return;

  const slides = [...card.querySelectorAll(".slider .slide")];
  const strip = card.querySelector(".thumbs");
  const thumbs = [...strip.querySelectorAll(".thumb")];
  const viewer = card.querySelector(".gallery-viewport");
  const expand = card.querySelector(".gallery-expand-button");
  const videoLink = card.querySelector(".gallery-video-slide");
  const film = document.querySelector("#x-film");
  const count = card.querySelector(".gallery-position b");
  const progress = card.querySelector(".gallery-track");
  const stage = dialog.querySelector(".gallery-lightbox__media");
  const counter = dialog.querySelector(".gallery-lightbox__counter");
  const label = dialog.querySelector(".gallery-lightbox__title");
  const previews = dialog.querySelector(".gallery-lightbox__thumbs");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const en = document.documentElement.lang === "en";
  const number = n => String(n).padStart(2, "0");
  if (en) videoLink?.setAttribute("aria-label", "Play video");
  let current = 0, timer, opener = expand;
  const stop = () => clearTimeout(timer);
  function schedule() {
    stop();
    if (document.hidden || reduced.matches || dialog.open || film?.open ||
        slides[current].querySelector("video") || card.matches(":focus-within,:hover")) return;
    timer = setTimeout(() => show(current + 1), 5000);
  }

  // Scroll only the strip, never the surrounding page. Preserve full thumbnails at the edges.
  function reveal(row, animate = true) {
    const item = row.children[current];
    if (!item || !row.clientWidth) return;
    const edge = item.offsetLeft - row.scrollLeft;
    if (edge >= -1 && edge + item.offsetWidth <= row.clientWidth + 1) return;
    const step = row.children[1]?.offsetLeft - row.children[0].offsetLeft || item.offsetWidth;
    const visible = Math.round((row.clientWidth - item.offsetWidth) / step) + 1;
    row.scrollTo({
      left: Math.max(0, current - Math.floor(visible / 2)) * step,
      behavior: animate && !reduced.matches ? "smooth" : "instant",
    });
  }

  function show(index) {
    current = (index + slides.length) % slides.length;
    for (const i of [current, (current + 1) % slides.length, (current + slides.length - 1) % slides.length]) {
      const photo = slides[i].querySelector("img[data-full]");
      if (!photo) continue;
      photo.src = photo.dataset.full;
      photo.removeAttribute("data-full");
    }
    slides.forEach((s, i) => {
      const active = i === current;
      s.classList.toggle("active", active);
      s.inert = !active;
      s.setAttribute("aria-hidden", String(!active));
      if (!active) s.querySelector("video")?.pause();
      thumbs[i].classList.toggle("active", active);
      thumbs[i].setAttribute("aria-pressed", String(active));
      const button = previews.children[i];
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-current", String(active));
    });
    count.textContent = number(current + 1);
    progress.style.setProperty("--progress", (current + 1) / slides.length);
    reveal(strip);
    if (dialog.open) {
      stage.querySelector("video")?.pause();
      const media = slides[current].querySelector("img,video").cloneNode(true);
      if (media.tagName === "IMG") media.loading = "eager";
      else {
        media.controls = true;
        media.muted = false;
        media.autoplay = false;
      }
      stage.replaceChildren(media);
      label.textContent = media.alt || media.getAttribute("aria-label") || "Video";
      counter.textContent = number(current + 1) + " / " + number(slides.length);
      reveal(previews);
    }
    schedule();
  }

  function open(index, trigger = expand) {
    if (dialog.open) return;
    slides[current].querySelector("video")?.pause();
    opener = trigger;
    document.body.classList.add("gallery-lightbox-open");
    dialog.showModal();
    show(index);
  }

  thumbs.forEach((t, i) => {
    const slide = slides[i];
    const small = t.querySelector("img");
    const image = slide.querySelector("img");
    const video = slide.querySelector("video");
    t.addEventListener("click", () => show(i));
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", t.getAttribute("aria-label") || (en ? "Show image " : "Bild ") + (i + 1));
    b.className = "gallery-lightbox__thumb";
    b.classList.toggle("thumb-video", !!video);
    b.append(small.cloneNode(true));
    b.addEventListener("click", () => show(i));
    previews.append(b);
    if (image) {
      if (i > 0) {
        slide.classList.add("has-backdrop");
        slide.style.backgroundImage = 'url("' + small.src + '")';
      }
      image.addEventListener("click", () => open(i));
    }
    video?.addEventListener("play", stop);
    video?.addEventListener("ended", () => show(i + 1));
  });

  expand.addEventListener("click", () => open(current));
  videoLink?.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    open(slides.findIndex(s => s.querySelector("video")), videoLink);
    stage.querySelector("video")?.play().catch(() => { /* Native controls remain available. */ });
  });
  dialog.querySelector(".gallery-lightbox__close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".gallery-lightbox__nav--prev").addEventListener("click", () => show(current - 1));
  dialog.querySelector(".gallery-lightbox__nav--next").addEventListener("click", () => show(current + 1));
  dialog.addEventListener("click", e => {
    if (e.target === dialog || e.target.classList.contains("gallery-lightbox__stage")) dialog.close();
  });
  dialog.addEventListener("close", () => {
    stage.querySelector("video")?.pause();
    stage.replaceChildren();
    document.body.classList.remove("gallery-lightbox-open");
    opener.focus({ preventScroll: true });
    schedule();
  });
  card.querySelector(".gallery-prev").addEventListener("click", () => show(current - 1));
  card.querySelector(".gallery-next").addEventListener("click", () => show(current + 1));
  // Announce manual changes without reading the automatic slideshow aloud.
  const position = count.parentElement;
  card.addEventListener("focusin", () => {
    stop();
    position.setAttribute("aria-live", "polite");
  });
  card.addEventListener("focusout", () => {
    position.removeAttribute("aria-live");
    requestAnimationFrame(schedule);
  });
  card.addEventListener("mouseenter", stop);
  card.addEventListener("mouseleave", schedule);
  document.addEventListener("visibilitychange", schedule);
  reduced.addEventListener("change", schedule);
  for (const root of [card, dialog]) {
    root.addEventListener("keydown", event => {
      if (event.target.tagName === "VIDEO" || event.altKey || event.ctrlKey || event.metaKey) return;
      const keys = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      show(keys[event.key]);
      if (event.target.closest(".thumb,.gallery-lightbox__thumb")) {
        (root === card ? thumbs : previews.children)[current].focus({ preventScroll: true });
      }
    });
  }
  for (const surface of [viewer, dialog.querySelector(".gallery-lightbox__stage")]) {
    let start;
    surface.addEventListener("touchstart", event => {
      start = event.touches.length === 1 && !event.target.closest("button,video") ? event.touches[0] : null;
      stop();
    }, { passive: true });
    surface.addEventListener("touchcancel", () => {
      start = null;
      schedule();
    });
    surface.addEventListener("touchend", event => {
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy) * 1.35) {
        show(current + (dx > 0 ? -1 : 1));
      } else {
        schedule();
      }
    }, { passive: true });
  }
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(entries => entries.forEach(({ target }) => reveal(target, false)));
    observer.observe(strip);
    observer.observe(previews);
  }
  show(0);
})();
