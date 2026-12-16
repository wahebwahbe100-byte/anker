if (new URLSearchParams(location.search).get("lang") === "en") {
  document.documentElement.lang = "en";
  document.title = "Thank you for your inquiry | ANKER Caravan";
  document.querySelectorAll('a[href$=".html"]').forEach((a) => (a.search = "?lang=en"));
}
