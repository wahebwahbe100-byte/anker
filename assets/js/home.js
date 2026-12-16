(() => {
  const slider = document.getElementById("heroSlider");
  if (!slider) return;

  const slides = Array.from(slider.querySelectorAll(".hero-slide"));
  const images = slides.map((slide) => slide.querySelector(".hero-bg img"));
  const dots = Array.from(slider.querySelectorAll(".hero-dot"));
  const decoded = new Map();
  const failed = new Set();
  const interval = 6000;
  slider.style.setProperty("--hero-interval", interval + "ms");
  let current = 0;
  let requested = -1;
  let timer;
  let paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pause = slider.querySelector("#heroPause");
  function label() {
    const english = document.documentElement.lang === "en";

    pause.setAttribute(
      "aria-label",
      paused
        ? english
          ? "Play slideshow"
          : "Diashow abspielen"
        : english
          ? "Pause slideshow"
          : "Diashow anhalten",
    );
    slider.classList.toggle("paused", paused);
  }
  pause.addEventListener("click", () => {
    paused = !paused;
    label();
    restart();
  });
  document.addEventListener("visibilitychange", restart);
  slider.addEventListener("focusin", () => clearTimeout(timer));
  slider.addEventListener("focusout", () => requestAnimationFrame(restart));
  label();

  function ready(index) {
    const image = images[index];
    return image.complete && image.naturalWidth > 0 && decoded.get(index) === image.currentSrc;
  }

  function restart() {
    clearTimeout(timer);
    const src = decoded.get(current);
    if (src) slider.style.setProperty("--last-hero", "url(" + JSON.stringify(src) + ")");
    const bar = dots[current].querySelector("span");
    for (const animation of bar.getAnimations?.() || []) {
      if (animation.animationName === "heroProgress") animation.currentTime = 0;
    }
    if (!document.hidden && !paused && (!slider.matches(":focus-within") || document.activeElement === pause))
      timer = setTimeout(() => move(1), interval);
  }

  function show(index) {
    if (!ready(index)) return;
    requested = -1;
    if (current !== index) {
      const canFade = ready(current);
      slides.forEach((slide, i) => {
        slide.classList.toggle("is-outgoing", canFade && i === current);
        slide.classList.toggle("is-entering", canFade && i === index);
        slide.classList.toggle("active", i === index);
        slide.toggleAttribute("inert", i !== index);
        slide.setAttribute("aria-hidden", String(i !== index));
        dots[i].classList.toggle("active", i === index);
        dots[i].setAttribute("aria-pressed", String(i === index));
      });
      current = index;
    }
    restart();
  }

  function move(direction) {
    requested = -1;
    for (let distance = 1; distance <= slides.length; distance++) {
      const next = (current + direction * distance + slides.length) % slides.length;
      if (ready(next)) {
        show(next);
        return;
      }
    }
  }

  // Keep the previous photograph fully opaque until the new one covers it.
  slider.addEventListener("transitionend", (event) => {
    if (event.target !== slides[current] || event.propertyName !== "opacity") return;
    for (const slide of slides) slide.classList.remove("is-outgoing");
  });

  async function loaded(index) {
    const image = images[index];
    const src = image.currentSrc;
    if (decoded.get(index) === src) return;
    if (image.decode) {
      try {
        await image.decode();
      } catch {
        /* A resize can change the selected source. */
      }
    }
    if (image.currentSrc !== src || !image.complete || !image.naturalWidth) return;
    decoded.set(index, src);
    failed.delete(index);
    dots[index].disabled = false;
    if (requested === index || failed.has(current)) show(index);
    else if (index === current) restart();
  }

  function unavailable(index) {
    decoded.delete(index);
    failed.add(index);
    dots[index].disabled = true;
    if (requested === index) requested = -1;
    if (current === index) move(1);

    // If the entire image set is unavailable, try the other supplied size once.
    if (failed.size === images.length) {
      for (const image of images) {
        const source = image.parentElement.querySelector("source");
        if (!source) continue;
        const alternative = matchMedia(source.media).matches ? image.src : source.srcset;
        source.remove();
        image.src = alternative;
      }
    }
  }

  images.forEach((image, index) => {
    image.addEventListener("load", () => loaded(index));
    image.addEventListener("error", () => unavailable(index));
    if (image.complete) {
      if (image.naturalWidth) loaded(index);
      else if (image.currentSrc) unavailable(index);
    }
    dots[index].addEventListener("click", () => {
      if (ready(index)) show(index);
      else requested = index;
    });
  });
  slider.querySelector("#heroPrev").addEventListener("click", () => move(-1));
  slider.querySelector("#heroNext").addEventListener("click", () => move(1));
})();
