(() => {
  const slides = [...document.querySelectorAll(".slider .slide")];
  const thumbs = [...document.querySelectorAll(".thumbs .thumb")];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const en = document.documentElement.lang === "en";
  const card = document.querySelector(".slider-card");
  const dialog = document.querySelector("#gallery");
  const stage = dialog.querySelector(".gallery-lightbox__media");
  const counter = dialog.querySelector(".gallery-lightbox__counter");
  const label = dialog.querySelector(".gallery-lightbox__title");
  const expand = card.querySelector(".gallery-expand-button");
  const previews = dialog.querySelector(".gallery-lightbox__thumbs");
  let current = 0,
    timer;
  const stop = () => clearTimeout(timer);
  function schedule(delay = 5000) {
    stop();
    if (
      document.hidden ||
      reduced.matches ||
      dialog.open ||
      slides[current].querySelector("video") ||
      card.matches(":focus-within,:hover")
    )
      return;
    timer = setTimeout(() => show(current + 1), delay);
  }
  function show(index) {
    current = (index + slides.length) % slides.length;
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
      counter.textContent = current + 1 + " / " + slides.length;
      previews.children[current].scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    schedule();
  }
  function open(index) {
    slides[current].querySelector("video")?.pause();
    document.body.classList.add("gallery-lightbox-open");
    dialog.classList.add("is-open");
    dialog.showModal();
    show(index);
  }
  thumbs.forEach((t, i) => {
    t.addEventListener("click", () => show(i));
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("aria-label", t.getAttribute("aria-label") || (en ? "Show image " : "Bild ") + (i + 1));
    b.className = "gallery-lightbox__thumb";
    b.append(t.querySelector("img").cloneNode(true));
    b.addEventListener("click", () => show(i));
    previews.append(b);
    const image = slides[i].querySelector("img");
    if (image) image.addEventListener("click", () => open(i));
    const video = slides[i].querySelector("video");
    video?.addEventListener("play", stop);
    video?.addEventListener("ended", () => show(i + 1));
  });
  expand.addEventListener("click", () => open(current));
  dialog.querySelector(".gallery-lightbox__close").addEventListener("click", () => dialog.close());
  dialog.querySelector(".gallery-lightbox__nav--prev").addEventListener("click", () => show(current - 1));
  dialog.querySelector(".gallery-lightbox__nav--next").addEventListener("click", () => show(current + 1));
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("keydown", (e) => {
    if (e.target.tagName === "VIDEO") return;
    if (e.key === "ArrowRight") show(current + 1);
    if (e.key === "ArrowLeft") show(current - 1);
  });
  dialog.addEventListener("close", () => {
    stage.querySelector("video")?.pause();
    stage.replaceChildren();
    dialog.classList.remove("is-open");
    document.body.classList.remove("gallery-lightbox-open");
    expand.focus({ preventScroll: true });
    schedule();
  });
  card.addEventListener("mouseenter", stop);
  card.addEventListener("mouseleave", () => schedule());
  card.addEventListener("focusin", stop);
  card.addEventListener("focusout", () => requestAnimationFrame(() => schedule()));
  document.addEventListener("visibilitychange", () => schedule());
  reduced.addEventListener("change", () => schedule());
  show(0);
})();
