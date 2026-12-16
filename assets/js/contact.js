(function () {
  "use strict";
  const form = document.getElementById("inquiryForm");
  const interest = document.getElementById("interest");
  const model = new URLSearchParams(location.search).get("modell");
  if (model && !interest.value && Array.from(interest.options).some((option) => option.value === model)) {
    interest.value = model;
  }

  const button = form.querySelector(".kontakt-submit");
  const label = button.firstElementChild;
  const result = document.getElementById("formResult");
  const statusText = document.getElementById("formStatusText");
  form.addEventListener("input", () => {
    result.hidden = true;
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled || form.elements.botcheck.checked) return;
    const en = document.documentElement.lang.startsWith("en");
    const original = label.textContent;
    const data = new FormData(form);
    button.disabled = true;
    label.textContent = en ? "Sending…" : "Wird gesendet…";
    result.hidden = true;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        redirect: "error",
        body: data,
        credentials: "omit",
        referrerPolicy: "no-referrer",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!response.ok || (await response.json()).success !== true) throw new Error("Unconfirmed");
      if (String(new URLSearchParams(data)) === String(new URLSearchParams(new FormData(form)))) form.reset();
      result.dataset.state = "success";
      statusText.textContent = en
        ? "Thank you! Your inquiry has been sent. We’ll be in touch shortly."
        : "Vielen Dank! Ihre Anfrage wurde gesendet. Wir melden uns in Kürze bei Ihnen.";
    } catch {
      result.dataset.state = "unconfirmed";
      statusText.textContent = en
        ? "Sending could not be confirmed. Your entries are still here. Please try again or contact us directly."
        : "Der Versand konnte nicht bestätigt werden. Ihre Eingaben bleiben erhalten. Bitte versuchen Sie es erneut oder kontaktieren Sie uns direkt.";
    } finally {
      clearTimeout(timeout);
      result.hidden = false;
      result.scrollIntoView({ block: "nearest" });
      button.disabled = false;
      label.textContent = original;
    }
  });
  button.disabled = false;
})();
