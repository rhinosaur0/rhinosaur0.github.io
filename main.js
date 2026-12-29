/* ============================================================
   Blog posts: add entries here, newest first.
   { date: "2026-12-01", title: "…", summary: "…", url: "posts/my-post.html" }
   ============================================================ */
const POSTS = [
  {
    title: "User-friendly and Risk-Aware: Building Auto Permission Mode for Snowflake CoCo",
    summary: "An intent-aware LLM classifier that cuts permission prompts below 1% while still blocking risky agent actions.",
    url: "https://www.snowflake.com/en/blog/engineering/building-auto-permission-mode-snowflake-coco/",
    external: true,
  },
  {
    title: "Building a Snowflake-Native SQL Autocomplete Model",
    summary: "Specializing a small 4B model for SQL autocomplete with context grounding and GRPO, raising precision from 23% to 40%.",
    url: "https://www.snowflake.com/en/blog/engineering/specializing-small-model-sql-autocomplete/",
    external: true,
  },
  {
    title: "Measuring Ambiguity for LLMs",
    summary: "An entropy-based metric for how vague a text-to-SQL question is, isolated to the SQL snippets the wording actually affects.",
    url: "posts/measuring-ambiguity/",
  },
];

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const links = [...document.querySelectorAll(".sidenav a[data-target]")];
  const sections = links.map((a) => document.getElementById(a.dataset.target));

  /* ---------------- Active link ---------------- */
  function setActive(id) {
    links.forEach((a) => {
      const on = a.dataset.target === id;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  // whichever section crosses the middle of the viewport is current
  const sectionObserver = new IntersectionObserver(
    (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
    { rootMargin: "-50% 0px -50% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  // the last section is short, so it never reaches mid-screen: light it up at the bottom
  addEventListener("scroll", () => {
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4)
      setActive(sections[sections.length - 1].id);
  }, { passive: true });

  /* ---------------- Smooth scrolling ---------------- */
  let anim = null;
  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  function goTo(id) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = window.scrollY;
    const end = el.getBoundingClientRect().top + start;
    const dist = end - start;
    if (Math.abs(dist) < 2) return;
    history.replaceState(null, "", "#" + id);
    if (reduceMotion) return window.scrollTo(0, end);

    cancelAnimationFrame(anim);
    const duration = Math.min(1200, 600 + Math.abs(dist) * 0.15);
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, start + dist * easeInOut(p));
      if (p < 1) anim = requestAnimationFrame(step);
    };
    anim = requestAnimationFrame(step);
  }

  // stop the animation if the user scrolls themselves
  ["wheel", "touchstart"].forEach((ev) =>
    window.addEventListener(ev, () => cancelAnimationFrame(anim), { passive: true })
  );

  links.forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      goTo(a.dataset.target);
    })
  );

  /* ---------------- Blog ---------------- */
  (function renderPosts() {
    const wrap = document.getElementById("posts");
    if (!POSTS.length) {
      wrap.innerHTML = `
        <div class="posts-empty reveal">
          <h3>No posts yet.</h3>
          <p>Writing on reinforcement learning, robotics, math, and music is on the way.</p>
        </div>`;
      return;
    }
    const fmt = (d) => new Date(d + "T00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
    wrap.innerHTML = POSTS.map(
      (p) => `
      <a class="post reveal" href="${p.url}"${p.external ? ' target="_blank" rel="noopener"' : ""}>
        ${p.date ? `<time datetime="${p.date}">${fmt(p.date)}</time>` : ""}
        <div><h3>${p.title}</h3><p>${p.summary}</p></div>
        <span class="post__arrow">${p.external ? "↗" : "→"}</span>
      </a>`
    ).join("");
  })();

  /* ---------------- Fade in on scroll ---------------- */
  sections.forEach((s) => s.querySelectorAll(".reveal").forEach((el, i) => el.style.setProperty("--d", Math.min(i, 6))));
  const revealObserver = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("is-in");
          revealObserver.unobserve(e.target);
        }
      }),
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );
  document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));


  const initial = location.hash.slice(1);
  setActive(initial && document.getElementById(initial) ? initial : "intro");
})();
