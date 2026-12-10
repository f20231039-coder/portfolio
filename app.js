(function () {
  const P = window.PORTFOLIO;
  const $ = (s) => document.querySelector(s);
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "");

  /* ---------- hero ---------- */
  document.title = `${P.name} · AI Engineer`;
  $("#role").textContent = P.role;
  $("#name").textContent = P.name;
  $("#headline").textContent = P.headline;
  $("#intro").textContent = P.intro;
  if (P.status) $("#status").innerHTML = `<i></i>${esc(P.status)}`;
  else $("#status").remove();
  document.querySelectorAll('[data-link="resume"]').forEach((a) => (a.href = P.links.resume));

  $("#highlights").innerHTML = P.highlights
    .map(
      (h) => `<li class="hl reveal">
        <span class="hl__v">${esc(h.value)}</span>
        <span class="hl__l">${esc(h.label)}</span>
        <span class="hl__n">${esc(h.note)}</span>
      </li>`
    )
    .join("");

  /* ---------- projects ---------- */
  const flow = (steps) =>
    `<ol class="flow" aria-label="Pipeline">${steps
      .map(
        (s, i) =>
          `<li class="flow__node${s.hot ? " is-hot" : ""}${s.end ? " is-end" : ""}" style="--i:${i}">
            <b>${esc(s.t)}</b><small>${esc(s.s)}</small>
          </li>`
      )
      .join('<li class="flow__arrow" aria-hidden="true"></li>')}</ol>`;

  $("#project-list").innerHTML = P.projects
    .map(
      (p, idx) => `<article class="project reveal">
        <div class="project__top">
          <span class="project__idx">${String(idx + 1).padStart(2, "0")}</span>
          <span class="project__kicker">${esc(p.kicker)}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        <p class="project__sum">${esc(p.summary)}</p>
        <div class="flow-wrap">${flow(p.flow)}</div>
        <dl class="metrics">${p.metrics
          .map((m) => `<div><dt>${esc(m.l)}</dt><dd>${esc(m.v)}</dd></div>`)
          .join("")}</dl>
        ${
          p.bullets.length
            ? `<details class="project__more"><summary>How it's built</summary><ul>${p.bullets
                .map((b) => `<li>${esc(b)}</li>`)
                .join("")}</ul></details>`
            : ""
        }
        <div class="project__foot">
          <ul class="tags">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
          <div class="project__links">${p.links
            .map((l) => `<a href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)} <span aria-hidden="true">↗</span></a>`)
            .join("")}</div>
        </div>
      </article>`
    )
    .join("");

  /* ---------- more builds + filter ---------- */
  const tags = ["All", ...new Set(P.more.map((m) => m.tag))];
  if (tags.length < 3) $("#chips").hidden = true; // filters only make sense with 2+ categories
  $("#chips").innerHTML = tags
    .map((t, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${esc(t)}</button>`)
    .join("");
  $("#more-list").innerHTML = P.more
    .map(
      (m) => `<article class="row reveal" data-tag="${esc(m.tag)}">
        <div class="row__body">
          <span class="row__tag">${esc(m.tag)}</span>
          <h3>${esc(m.title)}</h3>
          <p>${esc(m.text)}</p>
          ${m.links.map((l) => `<a class="row__link" href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)} ↗</a>`).join("")}
        </div>
        <dl class="row__stats">${m.stats.map((s) => `<div><dd>${esc(s.v)}</dd><dt>${esc(s.l)}</dt></div>`).join("")}</dl>
      </article>`
    )
    .join("");
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
    const t = b.textContent;
    document.querySelectorAll(".row").forEach((r) => (r.hidden = !(t === "All" || r.dataset.tag === t)));
  });

  /* ---------- about ---------- */
  $("#about-text").innerHTML =
    P.about.map((p) => `<p>${esc(p)}</p>`).join("") +
    `<ul class="facts">${P.aboutFacts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`;
  $("#skills").innerHTML = Object.entries(P.skills)
    .map(([k, v]) => `<div class="skills__group"><h4>${esc(k)}</h4><ul class="tags">${v.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`)
    .join("");

  /* ---------- experience ---------- */
  $("#timeline").innerHTML = P.experience
    .map(
      (x) => `<li class="job reveal">
        <div class="job__when">${esc(x.when)}</div>
        <div class="job__body">
          <h3>${esc(x.role)} <span>· ${esc(x.org)}</span></h3>
          <ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          <ul class="tags">${x.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        </div>
      </li>`
    )
    .join("");
  const ed = P.education;
  $("#edu").innerHTML = `<span class="edu__label">Education</span><div><b>${esc(ed.school)}</b><span>${esc(ed.detail)}</span></div><span class="edu__when">${esc(ed.when)}</span>`;

  /* ---------- contact ---------- */
  const L = P.links;
  $("#contact-links").innerHTML = [
    `<a class="btn btn--solid" href="mailto:${esc(L.email)}">${esc(L.email)}</a>`,
    `<a class="btn btn--ghost" href="${esc(L.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`,
    `<a class="btn btn--ghost" href="${esc(L.github)}" target="_blank" rel="noopener">GitHub ↗</a>`,
    `<a class="btn btn--ghost" href="${esc(L.resume)}" target="_blank" rel="noopener">Resume ↗</a>`,
  ].join("");
  $("#foot-name").textContent = `© ${new Date().getFullYear()} ${P.name}`;

  /* ---------- theme ---------- */
  $("#theme").addEventListener("click", () => {
    const root = document.documentElement;
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
  });

  /* ---------- back to top ---------- */
  document.querySelectorAll('a[href="#top"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
      history.replaceState(null, "", location.pathname + location.search);
    })
  );

  /* ---------- nav state + reveal ---------- */
  const nav = $(".nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const links = [...document.querySelectorAll(".nav__links a")];
  const spy = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting)
          links.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + e.target.id));
      }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  document.querySelectorAll("main section[id]").forEach((s) => spy.observe(s));

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("can-reveal");
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            io.unobserve(e.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }
})();
