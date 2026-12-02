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

const motionOk = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const reveals = document.querySelectorAll(".reveal");

if (reveals.length) {
  if (!motionOk || !("IntersectionObserver" in window)) {
    reveals.forEach((item) => item.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((item) => observer.observe(item));
  }
}

const runtime = document.querySelector("[data-runtime]");

if (runtime) {
  const field = (name) => runtime.querySelector(`[data-field="${name}"]`);
  const rules = field("rules");
  const script = field("script");
  const mode = field("mode");
  const viewport = field("viewport");

  if (rules) {
    const sheet = [...document.styleSheets].find((item) => item.href && item.href.includes("styles.css"));
    try {
      rules.textContent = sheet ? String(sheet.cssRules.length) : "styles.css";
    } catch {
      rules.textContent = "styles.css";
    }
  }

  if (script) {
    const file = [...document.scripts].find((item) => item.src && item.src.includes("main.js"));
    const inlineLabel = document.documentElement.lang === "hr" ? "u stranici" : "inline";
    script.textContent = file ? "main.js" : inlineLabel;
  }

  if (mode) {
    const standards = document.documentElement.lang === "hr" ? "standardi" : "standards";
    mode.textContent = document.compatMode === "CSS1Compat" ? standards : document.compatMode;
  }

  if (viewport) {
    const paintViewport = () => {
      viewport.textContent = `${window.innerWidth} × ${window.innerHeight}`;
    };
    paintViewport();
    window.addEventListener("resize", paintViewport, { passive: true });
  }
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
