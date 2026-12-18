const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- Mobile menu ----------
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");

const setMenu = (open) => {
  navLinks.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
  navToggle.innerHTML = open
    ? '<i class="fa-solid fa-xmark"></i>'
    : '<i class="fa-solid fa-bars"></i>';
};

navToggle.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

// ---------- Highlight the nav link of the section in view ----------
const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const link = navLinks.querySelector(`a[href="#${entry.target.id}"]`);
      if (!link) return;
      navLinks.querySelectorAll("a").forEach((a) => a.classList.remove("active"));
      link.classList.add("active");
    });
  },
  { rootMargin: "-45% 0px -50% 0px" }
);
document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));

// ---------- Reveal on scroll, staggered within each group ----------
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      el.classList.add("visible");
      revealObserver.unobserve(el);
      // drop the stagger delay afterwards so hover effects respond instantly
      setTimeout(() => (el.style.transitionDelay = ""), 1600);
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);

document.querySelectorAll(".reveal").forEach((el) => {
  const group = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
  el.style.transitionDelay = `${Math.min(group.indexOf(el), 4) * 110}ms`;
  revealObserver.observe(el);
});

// ---------- Giant background words slide as you scroll ----------
const bgWords = [...document.querySelectorAll(".bg-word[data-speed]")];

if (!reduceMotion && bgWords.length) {
  let ticking = false;
  const update = () => {
    const vh = window.innerHeight;
    bgWords.forEach((el) => {
      const r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const progress = r.top + r.height / 2 - vh / 2; // 0 when centred
      el.style.setProperty("--shift", `${progress * parseFloat(el.dataset.speed) * 2}px`);
    });
    ticking = false;
  };
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    },
    { passive: true }
  );
  update();
}

// ---------- Scroll progress thread + back-to-top button ----------
const progress = document.getElementById("progress");
const toTop = document.getElementById("toTop");

const onScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  toTop.classList.toggle("show", window.scrollY > 700);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Statement word rewrites itself ----------
const stWord = document.getElementById("stWord");
const words = ["Accurate", "Reliable", "Clear", "Insightful"];

if (stWord && !reduceMotion) {
  let wi = 0;
  let timer = null;
  const next = () => {
    wi = (wi + 1) % words.length;
    stWord.classList.remove("writing");
    void stWord.offsetWidth; // restart the animation
    stWord.textContent = words[wi];
    stWord.classList.add("writing");
  };
  // only cycle while the statement is on screen
  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !timer) {
      timer = setInterval(next, 2800);
    } else if (!entry.isIntersecting && timer) {
      clearInterval(timer);
      timer = null;
    }
  }).observe(stWord);
}

// ---------- Certificate viewer ----------
const certs = [...document.querySelectorAll(".cert")];
const lightbox = document.getElementById("lightbox");

if (lightbox && certs.length) {
  const paper = lightbox.querySelector(".lb-paper");
  const lbImg = document.getElementById("lbImg");
  const lbTitle = document.getElementById("lbTitle");
  const lbMeta = document.getElementById("lbMeta");
  const lbNote = document.getElementById("lbNote");
  const lbPdf = document.getElementById("lbPdf");
  const lbVerify = document.getElementById("lbVerify");
  const lbClose = document.getElementById("lbClose");
  let current = 0;
  let opener = null;

  const show = (i, dir = 0) => {
    current = (i + certs.length) % certs.length;
    const d = certs[current].dataset;
    lbImg.src = d.img;
    lbImg.alt = `${d.title} certificate`;
    lbTitle.textContent = d.title;
    lbMeta.textContent = d.meta || "";
    lbNote.textContent = d.note || "";
    lbNote.hidden = !d.note;
    lbPdf.href = d.pdf;
    lbVerify.hidden = !d.verify;
    if (d.verify) lbVerify.href = d.verify;
    if (dir) {
      paper.style.setProperty("--dir", `${dir * 40}px`);
      paper.classList.remove("swap");
      void paper.offsetWidth;
      paper.classList.add("swap");
    }
  };

  const open = (i) => {
    opener = document.activeElement;
    show(i);
    lightbox.hidden = false;
    document.body.classList.add("lb-open");
    lbClose.focus();
  };

  const close = () => {
    lightbox.hidden = true;
    document.body.classList.remove("lb-open");
    if (opener) opener.focus();
  };

  certs.forEach((c, i) => c.addEventListener("click", () => open(i)));
  lbClose.addEventListener("click", close);
  document.getElementById("lbPrev").addEventListener("click", () => show(current - 1, -1));
  document.getElementById("lbNext").addEventListener("click", () => show(current + 1, 1));
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) close();
  });

  document.addEventListener("keydown", (e) => {
    if (lightbox.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") show(current + 1, 1);
    if (e.key === "ArrowLeft") show(current - 1, -1);
    // keep keyboard focus inside the viewer
    if (e.key === "Tab") {
      const items = [...lightbox.querySelectorAll("button, a:not([hidden])")].filter((el) => !el.hidden);
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();
