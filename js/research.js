/* ==========================================================================
   Ishan Purohit | Interactive Research Monograph Script
   Theme · Progress Bar · Spotlight Cards · Reasoning Lattice Canvas · Quotes
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  const THEME_KEY = "ishan-portfolio-theme";
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Theme Toggle (default: light archival paper) */
  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {
      /* ignore */
    }
    const toggleBtn = document.getElementById("theme-toggle");
    if (toggleBtn) {
      const next = theme === "dark" ? "light" : "dark";
      toggleBtn.setAttribute("aria-label", `Switch to ${next} mode`);
      toggleBtn.setAttribute("title", `Switch to ${next} mode`);
    }
  }

  try {
    const saved = localStorage.getItem(THEME_KEY);
    setTheme(saved === "dark" || saved === "light" ? saved : "light");
  } catch (_) {
    setTheme("light");
  }

  const themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      setTheme(current === "dark" ? "light" : "dark");
    });
  }

  /* 2. Reading Progress Bar & Sticky Header */
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".progress-bar");

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("scrolled", y > 8);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    }
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 3. Mobile Nav */
  const menuToggle = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", function () {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* 4. Active Section Highlight (in-page anchors only) */
  const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sectionMap = navAnchors
    .map(function (a) {
      const el = document.querySelector(a.getAttribute("href"));
      return el ? { link: a, section: el } : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sectionMap.length) {
    const obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            navAnchors.forEach(function (a) {
              a.classList.remove("active");
            });
            const found = sectionMap.find(function (m) {
              return m.section === entry.target;
            });
            if (found) found.link.classList.add("active");
          }
        });
      },
      { rootMargin: "-25% 0px -65% 0px", threshold: 0 }
    );
    sectionMap.forEach(function (m) {
      obs.observe(m.section);
    });
  }

  /* 5. Scroll Reveal */
  const revealEls = document.querySelectorAll(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) {
      el.classList.add("is-visible");
    });
  } else {
    const revObs = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.06 }
    );
    revealEls.forEach(function (el) {
      revObs.observe(el);
    });
  }

  /* 6. Cursor-reactive Spotlight Cards */
  if (!prefersReduced) {
    document.querySelectorAll(".spotlight-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - rect.left + "px");
        card.style.setProperty("--my", e.clientY - rect.top + "px");
      });
    });
  }

  /* 7. Publication Filters */
  const filterButtons = document.querySelectorAll(".filter-pill");
  const pubCards = document.querySelectorAll(".pub-card");
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.getAttribute("data-filter");
      filterButtons.forEach(function (b) {
        b.classList.toggle("active", b === btn);
        b.setAttribute("aria-pressed", String(b === btn));
      });
      pubCards.forEach(function (card) {
        const cats = (card.getAttribute("data-category") || "").split(/\s+/);
        card.classList.toggle("hidden", filter !== "all" && !cats.includes(filter));
      });
    });
  });

  /* 8. Expandable Abstract & BibTeX Panels */
  document.querySelectorAll("[data-toggle-panel]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const panel = document.getElementById(btn.getAttribute("data-toggle-panel"));
      if (!panel) return;
      const card = btn.closest(".pub-card");
      const open = panel.hasAttribute("hidden");

      if (card) {
        card.querySelectorAll(".pub-panel").forEach(function (p) {
          if (p !== panel) p.setAttribute("hidden", "");
        });
        card.querySelectorAll("[data-toggle-panel]").forEach(function (b) {
          if (b !== btn) b.setAttribute("aria-expanded", "false");
        });
      }

      if (open) {
        panel.removeAttribute("hidden");
        btn.setAttribute("aria-expanded", "true");
      } else {
        panel.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* 9. Copy Helpers */
  function copyText(text, btn, defaultLabel) {
    function done() {
      btn.textContent = "Copied";
      btn.classList.add("copied");
      setTimeout(function () {
        btn.textContent = defaultLabel;
        btn.classList.remove("copied");
      }, 1800);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallbackCopy(text, done);
      });
    } else {
      fallbackCopy(text, done);
    }
  }

  function fallbackCopy(text, cb) {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    try {
      document.execCommand("copy");
      cb();
    } catch (_) {
      /* ignore */
    }
    document.body.removeChild(el);
  }

  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    const label = btn.textContent;
    btn.addEventListener("click", function () {
      const target = document.getElementById(btn.getAttribute("data-copy-target"));
      if (target) copyText(target.textContent.trim(), btn, label);
    });
  });

  document.querySelectorAll("[data-copy-value]").forEach(function (btn) {
    const label = btn.textContent;
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy-value"), btn, label);
    });
  });

  /* 10. Interactive Reasoning & Planning Lattice Canvas (index.html hero) */
  const canvas = document.getElementById("reasoning-canvas");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    const pointer = { x: -999, y: -999, active: false };
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Structured layered reasoning / planning graph + gentle drift
    const nodes = [];
    const layers = [3, 4, 5, 4, 2];
    const layerNames = ["S₀", "S₁", "CoT", "Verify", "Goal"];

    function buildNodes() {
      nodes.length = 0;
      const padX = width * 0.12;
      const padY = height * 0.16;
      const spanX = width - padX * 2;
      const spanY = height - padY * 2;

      layers.forEach(function (count, li) {
        const baseX = padX + (spanX * li) / (layers.length - 1);
        for (let i = 0; i < count; i++) {
          const frac = count === 1 ? 0.5 : i / (count - 1);
          const baseY = padY + spanY * (0.08 + frac * 0.84);
          nodes.push({
            bx: baseX,
            by: baseY,
            x: baseX,
            y: baseY,
            layer: li,
            idx: i,
            phase: (li * 1.3 + i * 1.7) % (Math.PI * 2),
            isPrimary:
              (li === 0 && i === 1) ||
              (li === 1 && i === 1) ||
              (li === 2 && i === 2) ||
              (li === 3 && i === 1) ||
              (li === 4 && i === 0),
          });
        }
      });
    }

    function resize() {
      const rect = canvas.parentElement.getBoundingClientRect();
      width = Math.max(220, rect.width);
      height = Math.max(200, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNodes();
    }

    resize();
    window.addEventListener("resize", resize);

    canvas.addEventListener("pointermove", function (e) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });
    canvas.addEventListener("pointerleave", function () {
      pointer.active = false;
    });

    function draw(time) {
      const t = time * 0.001;
      const dark = root.getAttribute("data-theme") === "dark";
      ctx.clearRect(0, 0, width, height);

      const accent = dark ? "115, 201, 184" : "31, 78, 70";
      const brass = dark ? "224, 154, 116" : "163, 90, 56";
      const muted = dark ? "132, 146, 140" : "102, 99, 92";

      // Update gentle orbital drift
      nodes.forEach(function (n) {
        const amp = prefersReduced ? 0 : 4.2;
        n.x = n.bx + Math.cos(t * 0.8 + n.phase) * (amp * 0.55);
        n.y = n.by + Math.sin(t * 0.95 + n.phase) * amp;

        if (pointer.active) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 90 && dist > 1) {
            const pull = (1 - dist / 90) * 6;
            n.x -= (dx / dist) * pull;
            n.y -= (dy / dist) * pull;
          }
        }
      });

      // Layer subtle labels along bottom
      ctx.font = "500 10px 'JetBrains Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillStyle = `rgba(${muted}, 0.65)`;
      const padX = width * 0.12;
      const spanX = width - padX * 2;
      layerNames.forEach(function (name, li) {
        const lx = padX + (spanX * li) / (layerNames.length - 1);
        ctx.fillText(name, lx, height - 10);
      });

      // Draw edges between adjacent layers
      for (let i = 0; i < nodes.length; i++) {
        for (let j = 0; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          if (b.layer !== a.layer + 1) continue;
          const bothPrimary = a.isPrimary && b.isPrimary;
          const nearPointer =
            pointer.active &&
            (Math.hypot(pointer.x - a.x, pointer.y - a.y) < 75 ||
              Math.hypot(pointer.x - b.x, pointer.y - b.y) < 75);

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          const cx = (a.x + b.x) / 2;
          ctx.bezierCurveTo(cx, a.y, cx, b.y, b.x, b.y);

          if (bothPrimary) {
            ctx.strokeStyle = `rgba(${brass}, 0.72)`;
            ctx.lineWidth = 1.8;
          } else if (nearPointer) {
            ctx.strokeStyle = `rgba(${accent}, 0.48)`;
            ctx.lineWidth = 1.2;
          } else {
            ctx.strokeStyle = `rgba(${accent}, 0.14)`;
            ctx.lineWidth = 0.85;
          }
          ctx.stroke();

          // Travelling pulse dot along the primary reasoning path
          if (bothPrimary && !prefersReduced) {
            const p = (t * 0.42 - a.layer * 0.22 + 10) % 1;
            const inv = 1 - p;
            const px =
              inv * inv * inv * a.x +
              3 * inv * inv * p * cx +
              3 * inv * p * p * cx +
              p * p * p * b.x;
            const py =
              inv * inv * inv * a.y +
              3 * inv * inv * p * a.y +
              3 * inv * p * p * b.y +
              p * p * p * b.y;
            ctx.beginPath();
            ctx.arc(px, py, 2.6, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${brass}, 0.95)`;
            ctx.fill();
          }
        }
      }

      // Draw nodes
      nodes.forEach(function (n) {
        const hover =
          pointer.active && Math.hypot(pointer.x - n.x, pointer.y - n.y) < 42;
        const r = n.isPrimary ? 5.2 : hover ? 4.4 : 3.2;

        if (n.isPrimary || hover) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, r + 4.5, 0, Math.PI * 2);
          ctx.fillStyle = n.isPrimary
            ? `rgba(${brass}, 0.16)`
            : `rgba(${accent}, 0.16)`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = n.isPrimary
          ? `rgba(${brass}, 0.95)`
          : dark
          ? "#1c2635"
          : "#ffffff";
        ctx.fill();
        ctx.lineWidth = n.isPrimary ? 1.5 : 1.3;
        ctx.strokeStyle = n.isPrimary
          ? `rgba(${brass}, 1)`
          : `rgba(${accent}, 0.65)`;
        ctx.stroke();
      });

      if (!prefersReduced) {
        requestAnimationFrame(draw);
      }
    }

    if (prefersReduced) {
      draw(0);
    } else {
      requestAnimationFrame(draw);
    }
  }

  /* 11. Curated Philosophy Quote Switcher (interests.html) */
  const quoteTextEl = document.getElementById("quote-text");
  const quoteAuthorEl = document.getElementById("quote-author");
  const quoteNextBtn = document.getElementById("quote-next");

  if (quoteTextEl && quoteAuthorEl && quoteNextBtn) {
    const quotes = [
      {
        text: "“You have power over your mind, not outside events. Realize this, and you will find strength.”",
        author: "Marcus Aurelius · Stoicism",
      },
      {
        text: "“Knowing others is intelligence; knowing yourself is true wisdom.”",
        author: "Laozi · Tao Te Ching",
      },
      {
        text: "“We suffer more often in imagination than in reality.”",
        author: "Seneca · Letters from a Stoic",
      },
      {
        text: "“It is not things that upset us, but our judgments about things.”",
        author: "Epictetus · Enchiridion",
      },
      {
        text: "“When you are content to be simply yourself and don't compare or compete, everybody will respect you.”",
        author: "Laozi · East Asian Philosophy",
      },
    ];
    let idx = 0;

    quoteNextBtn.addEventListener("click", function () {
      idx = (idx + 1) % quotes.length;
      quoteTextEl.style.opacity = "0";
      setTimeout(function () {
        quoteTextEl.textContent = quotes[idx].text;
        quoteAuthorEl.textContent = quotes[idx].author;
        quoteTextEl.style.opacity = "1";
      }, 160);
    });
  }

  /* 12. Dynamic Copyright Year */
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
