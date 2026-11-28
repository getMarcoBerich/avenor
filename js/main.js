const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");

if (header) {
  const onScroll = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

if (header && toggle) {
  const setOpen = (open) => {
    header.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
  };

  toggle.addEventListener("click", () => {
    setOpen(!header.classList.contains("is-open"));
  });

  header.querySelectorAll(".nav a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setOpen(false);
  });
}

const form = document.querySelector("[data-contact-form]");
const success = document.querySelector("[data-contact-success]");
const error = document.querySelector("[data-contact-error]");

if (form && success) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const honey = form.querySelector("[name='_honey']");
    if (honey && honey.value) return;

    const button = form.querySelector("[type='submit']");
    const payload = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    if (error) error.hidden = true;

    try {
      const response = await fetch("https://formsubmit.co/ajax/3b243fec52392833abfab1e92018ef5f", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) !== "true") {
        throw new Error(result.message || "The message was not accepted.");
      }
      form.hidden = true;
      success.hidden = false;
      success.focus();
    } catch {
      if (error) error.hidden = false;
      button.disabled = false;
    }
  });
}
