(() => {
  const film = document.getElementById("video-dialog");
  if (!film?.showModal) return;
  const opener = document.querySelector(".video-play");
  const player = film.querySelector("video");
  opener.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    film.showModal();
    player.play().catch(() => {});
  });
  film.querySelector("button").addEventListener("click", () => film.close());
  film.addEventListener("click", (event) => {
    if (event.target === film) film.close();
  });
  film.addEventListener("close", () => {
    player.pause();
    opener.focus({ preventScroll: true });
  });
})();
