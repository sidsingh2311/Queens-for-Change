document.addEventListener("DOMContentLoaded", () => {
  if (typeof lucide !== "undefined") lucide.createIcons();

  window.addEventListener("load", () => {
    setTimeout(() => document.body.classList.add("loaded"), 2200);
  });

  const cursorDot = document.querySelector(".cursor-dot");
  const cursorOutline = document.querySelector(".cursor-outline");
  const hoverTargets = document.querySelectorAll(".hover-target, button, a");

  if (window.matchMedia("(pointer: fine)").matches && cursorDot && cursorOutline) {
    window.addEventListener("mousemove", (e) => {
      cursorDot.style.left = `${e.clientX}px`;
      cursorDot.style.top = `${e.clientY}px`;
      cursorOutline.animate(
        { left: `${e.clientX}px`, top: `${e.clientY}px` },
        { duration: 500, fill: "forwards" }
      );
    });

    hoverTargets.forEach((target) => {
      target.addEventListener("mouseenter", () => cursorOutline.classList.add("hovering"));
      target.addEventListener("mouseleave", () => cursorOutline.classList.remove("hovering"));
    });
  }

  const navbar = document.getElementById("navbar");
  const heroBg = document.getElementById("heroBg");
  const parallaxImg = document.getElementById("parallaxImg");
  const featuredBg = document.getElementById("featuredBg");

  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;

    if (navbar) {
      navbar.classList.toggle("scrolled", scrollY > 50);
    }

    if (heroBg && scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${scrollY * 0.4}px) scale(1.05)`;
    }

    if (parallaxImg) {
      const wrapper = parallaxImg.closest(".img-wrapper");
      if (wrapper) {
        const rect = wrapper.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          const scrolledPast = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
          const yOffset = -10 + scrolledPast * 20;
          parallaxImg.style.transform = `translateY(${yOffset}%)`;
        }
      }
    }

    if (featuredBg) {
      const section = featuredBg.closest(".featured");
      if (section) {
        const rect = section.getBoundingClientRect();
        const offset = (window.innerHeight / 2 - (rect.top + rect.height / 2)) * 0.15;
        featuredBg.style.transform = `translate3d(0, ${offset}px, 0) scale(1.08)`;
      }
    }
  }, { passive: true });

  const observerOptions = { threshold: 0.15, rootMargin: "0px 0px -100px 0px" };
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add("active");

      if (entry.target.classList.contains("stat-item")) {
        const counterEl = entry.target.querySelector(".stat-number");
        if (counterEl && !counterEl.dataset.counted) {
          animateValue(counterEl, 0, parseInt(counterEl.dataset.target, 10), 2500);
          counterEl.dataset.counted = "true";
        }
      }
      observer.unobserve(entry.target);
    });
  }, observerOptions);

  document.querySelectorAll(".reveal-up, .reveal-scale").forEach((el) => observer.observe(el));

  function animateValue(obj, start, end, duration) {
    let startTimestamp = null;
    const step = (timestamp) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / duration, 1);
      const easeOutExpo = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const currentVal = Math.floor(easeOutExpo * (end - start) + start);
      obj.textContent = currentVal.toLocaleString() + (end >= 40 ? "+" : "");
      if (progress < 1) window.requestAnimationFrame(step);
      else obj.textContent = end.toLocaleString() + (end > 14 ? "+" : "");
    };
    window.requestAnimationFrame(step);
  }

  const themeToggle = document.getElementById("themeToggle");
  const htmlEl = document.documentElement;

  function applyTheme(theme) {
    const next = theme === "light" ? "light" : "dark";
    htmlEl.setAttribute("data-theme", next);
    localStorage.setItem("qoc-theme", next);
  }

  const stored = localStorage.getItem("qoc-theme");
  if (stored === "light" || stored === "dark") {
    applyTheme(stored);
  } else {
    applyTheme(htmlEl.getAttribute("data-theme") || "dark");
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const current = htmlEl.getAttribute("data-theme") || "dark";
      applyTheme(current === "dark" ? "light" : "dark");
    });
  }

  const modal = document.getElementById("volunteer-modal");
  const openBtn = document.querySelector("[data-open-modal]");
  const closeEls = modal?.querySelectorAll("[data-close-modal], .modal-close") ?? [];
  const form = modal?.querySelector(".volunteer-form");

  const openModal = () => {
    if (!modal) return;
    modal.removeAttribute("hidden");
    document.body.classList.add("modal-open");
    modal.querySelector("input")?.focus();
  };

  const closeModal = () => {
    if (!modal) return;
    modal.setAttribute("hidden", "");
    document.body.classList.remove("modal-open");
  };

  openBtn?.addEventListener("click", openModal);
  closeEls.forEach((el) => el.addEventListener("click", closeModal));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal && !modal.hasAttribute("hidden")) closeModal();
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    form.innerHTML = '<p class="form-success">Thank you. We will reach out within 48 hours.</p>';
  });
});
