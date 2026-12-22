(() => {
  const figure = document.querySelector(".vehicle-intro .vehicle-image");
  const photo = figure?.querySelector("img");
  if (!photo) return;

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  // Source pixels: axle centre, rolling radius, rim crop radius, optional perspective width.
  const wheels = {
    "bild-01-card.png": [318, 579, 76, 61],
    "bild-02-card.png": [342, 622, 79, 61],
    "bild-03-card.png": [361, 474, 61, 40],
    "new-400.png": [516, 934, 88, 68],
    "europlus.webp": [1078, 740, 104, 79, 0.87],
    "lifeplus-333.webp": [672, 750, 104, 81],
    "luxon-s.webp": [665, 756, 105, 81],
    "luxon-x.webp": [506, 768, 103, 78],
    "luxon-x1.webp": [922, 691, 154, 119],
    "microvan.webp": [899, 861, 116, 92],
    "vail-300x.webp": [434, 789, 117, 86],
    "vail-360x.webp": [893, 755, 107, 80],
    "vail-370-f-closed.webp": [391, 763, 103, 74, 0.76],
  };

  function arrive() {
    const box = figure.getBoundingClientRect();
    if (reduced.matches || !figure.animate || !photo.naturalWidth ||
        box.bottom <= 0 || box.top >= innerHeight || !box.width) return;

    const distance = box.right + 8;
    // Let the trailer pick up speed gently. Keep the wheels on the same curve.
    const duration = Math.min(1950, 1370 + distance * 0.72);
    const roll = { duration, easing: "cubic-bezier(.28,.11,.43,1)", fill: "backwards" };
    const viewportWidth = innerWidth;
    const animations = [];
    let rim;
    function onResize() {
      // Mobile browser controls can resize the viewport without moving the axle.
      if (innerWidth !== viewportWidth || Math.abs(figure.offsetHeight - box.height) > 1) finish();
    }
    function finish() {
      animations.forEach(animation => animation.cancel());
      rim?.remove();
      reduced.removeEventListener("change", finish);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pagehide", finish);
    }

    try {
      const axle = wheels[photo.src.split("/").pop()];
      if (axle) {
        const [cx, cy, radius, crop, aspect = 1] = axle;
        const rect = photo.getBoundingClientRect();
        // All cutouts are centred at the bottom. New 400 uses cover to crop its transparent sky.
        const fit = getComputedStyle(photo).objectFit === "cover" ? Math.max : Math.min;
        const scale = fit(rect.width / photo.naturalWidth, rect.height / photo.naturalHeight);
        const facingRight = photo.closest(".tow-right");
        const axleX = facingRight ? photo.naturalWidth - cx : cx;
        const x = rect.width / 2 + (axleX - photo.naturalWidth / 2) * scale;
        const y = rect.height + (cy - photo.naturalHeight) * scale;
        const r = crop * scale;

        // Only the hub and spokes rotate. Reuse the loaded photo without another request.
        rim = document.createElement("canvas");
        const pixels = Math.min(2 * crop, Math.ceil(2 * r * devicePixelRatio * 1.4));
        rim.width = rim.height = pixels;
        rim.setAttribute("aria-hidden", "true");
        const ctx = rim.getContext("2d");
        if (ctx) {
          ctx.imageSmoothingQuality = "high";
          // Mirror the rim artwork with the body, but keep the direction of travel.
          if (facingRight) ctx.setTransform(-1, 0, 0, 1, pixels, 0);
          ctx.drawImage(photo, cx - crop * aspect, cy - crop, 2 * crop * aspect, 2 * crop,
                        0, 0, rim.width, rim.height);
          rim.className = "vehicle-rim";
          Object.assign(rim.style, {
            width: 2 * r + "px", height: 2 * r + "px",
            left: rect.left - box.left + x - r + "px", top: rect.top - box.top + y - r + "px",
          });
          figure.append(rim);
          const turn = distance / (radius * scale);
          animations.push(rim.animate([
            { transform: `scaleX(${aspect}) rotate(${-turn}rad)` },
            { transform: `scaleX(${aspect}) rotate(0rad)` },
          ], roll));
        }

        // A small, damped pitch about the axle as the trailer comes to rest.
        animations.push((facingRight || photo).animate([
          { offset: 0, transform: "rotate(0deg)" },
          { offset: .41, transform: "rotate(0deg)", easing: "ease-in-out" },
          { offset: .73, transform: "rotate(.17deg)", easing: "ease-in-out" },
          { offset: .91, transform: "rotate(-.03deg)", easing: "ease-in-out" },
          { offset: 1, transform: "rotate(0deg)" },
        ].map(frame => ({ ...frame, transformOrigin: `${x}px ${y}px` })), { duration }));
      }

      const motion = figure.animate([
        { transform: `translate3d(${-distance}px,0,0)` },
        { transform: "translate3d(0,0,0)" },
      ], roll);
      animations.push(motion);
      motion.onfinish = finish;
      reduced.addEventListener("change", finish);
      window.addEventListener("resize", onResize);
      window.addEventListener("pagehide", finish);
    } catch {
      finish();
    }
  }

  async function start() {
    try {
      // Take over the CSS timeout before waiting for a slow or uncached image.
      const hold = figure.getAnimations?.().find(animation => animation.animationName === "wait-for-vehicle");
      if (!hold || reduced.matches || !photo.decode) return;
      hold.pause();
      await photo.decode();
      arrive();
    } catch {
      // The unanimated image and its alt text remain available if decoding fails.
    } finally {
      figure.classList.add("vehicle-ready");
    }
  }
  start();
  window.addEventListener("pageshow", event => {
    if (event.persisted) arrive();
  });
})();
