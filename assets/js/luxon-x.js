(() => {
  const film = document.getElementById("x-film");
  if (!film?.showModal) return;
  const opener = document.querySelector(".x-play");
  const player = film.querySelector("video");
  opener.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    film.showModal();
    player.play().catch(() => { /* Keep native controls available if playback needs a second tap. */ });
  });
  film.querySelector("button").addEventListener("click", () => film.close());
  film.addEventListener("click", event => {
    if (event.target === film) film.close();
  });
  film.addEventListener("close", () => {
    player.pause();
    opener.focus({ preventScroll: true });
  });
})();
