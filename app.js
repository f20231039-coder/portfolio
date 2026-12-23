(function () {
  const P = window.PORTFOLIO;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ext = (href) => (/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : "");
  const reduceMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tags = (list) => `<ul class="tags">${(list || []).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>`;
  const linkList = (links) =>
    (links || []).map((l) => `<a href="${esc(l.href)}"${ext(l.href)}>${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join("");

  // Everything that has a case study, in display order (used for prev/next and the palette)
  const caseItems = [...P.projects, ...P.more, ...(P.caseOnly || [])].filter((x) => x.slug && x.caseStudy);
  const bySlug = Object.fromEntries(caseItems.map((x) => [x.slug, x]));
  const caseHref = (slug) => `#/work/${slug}`;
  const demoHref = (slug) => `#/work/${slug}/demo`; // opens the case study at its video

  // "Watch demo" link, shown wherever a project with a video appears
  const demoOf = (item) => item?.caseStudy?.media?.video;
  const PLAY = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M3 1.6v8.8a.6.6 0 0 0 .9.5l7-4.4a.6.6 0 0 0 0-1l-7-4.4a.6.6 0 0 0-.9.5Z"/></svg>`;
  const demoLink = (item, text = "Watch demo", cls = "") => {
    const v = demoOf(item);
    if (!v) return "";
    return `<a class="demo ${cls}" href="${demoHref(item.slug)}" aria-label="${esc(text)}${text.includes(item.title) ? "" : `: ${esc(item.title)}`}${v.length ? `, ${esc(v.length)}` : ""}">${PLAY}<span>${esc(text)}</span>${v.length ? `<small>${esc(v.length)}</small>` : ""}</a>`;
  };

  /* =================================================================
     HOME
     ================================================================= */
  document.title = `${P.name} · AI Engineer`;
  $("#role").textContent = P.role;
  $("#name").textContent = P.name;
  $("#headline").textContent = P.headline;
  $("#intro").textContent = P.intro;
  if (P.status) $("#status").innerHTML = `<i></i>${esc(P.status)}`;
  else $("#status").remove();
  $$('[data-link="resume"]').forEach((a) => (a.href = P.links.resume));
  $("#hero-demo").outerHTML = demoLink(P.projects.find(demoOf), "Watch a demo", "demo--lg");

  if (P.now && P.now.text) {
    const now = $("#now");
    now.hidden = false;
    now.href = P.now.slug ? caseHref(P.now.slug) : "#projects";
    now.innerHTML = `<span class="now__label">${esc(P.now.label)}</span><span class="now__text">${esc(P.now.text)}</span><span class="now__go" aria-hidden="true">→</span>`;
  }

  $("#highlights").innerHTML = P.highlights
    .map((h) => {
      const inner = `<span class="hl__v">${esc(h.value)}</span>
        <span class="hl__l">${esc(h.label)}</span>
        <span class="hl__n">${esc(h.note)}</span>`;
      return h.slug && bySlug[h.slug]
        ? `<li class="reveal"><a class="hl hl--link" href="${caseHref(h.slug)}">${inner}<span class="hl__go" aria-hidden="true">↗</span></a></li>`
        : `<li class="reveal"><div class="hl">${inner}</div></li>`;
    })
    .join("");

  const miniFlow = (steps) =>
    `<ol class="flow" aria-label="Pipeline">${steps
      .map(
        (s) =>
          `<li class="flow__node${s.hot ? " is-hot" : ""}${s.end ? " is-end" : ""}"><b>${esc(s.t)}</b><small>${esc(s.s)}</small></li>`
      )
      .join('<li class="flow__arrow" aria-hidden="true"></li>')}</ol>`;

  $("#project-list").innerHTML = P.projects
    .map(
      (p, idx) => `<article class="project reveal">
        <div class="project__top">
          <span class="project__idx">${String(idx + 1).padStart(2, "0")}</span>
          <span class="project__kicker">${esc(p.kicker)}</span>
        </div>
        <h3><a class="stretch" href="${caseHref(p.slug)}">${esc(p.title)}</a></h3>
        <p class="project__sum">${esc(p.summary)}</p>
        <div class="flow-wrap">${miniFlow(p.flow)}</div>
        <dl class="metrics">${p.metrics.map((m) => `<div><dt>${esc(m.l)}</dt><dd>${esc(m.v)}</dd></div>`).join("")}</dl>
        <div class="project__foot">
          ${tags(p.stack)}
          <div class="project__links">${linkList(p.links)}</div>
        </div>
        <div class="project__actions">
          <span class="project__cta">Explore architecture <span aria-hidden="true">→</span></span>
          ${demoLink(p)}
        </div>
      </article>`
    )
    .join("");

  /* more builds + filter */
  const moreTags = ["All", ...new Set(P.more.map((m) => m.tag))];
  if (moreTags.length < 3) $("#chips").hidden = true; // filters only make sense with 2+ categories
  $("#chips").innerHTML = moreTags
    .map((t, i) => `<button type="button" class="chip" aria-pressed="${i === 0}">${esc(t)}</button>`)
    .join("");
  $("#more-list").innerHTML = P.more
    .map((m) => {
      const open = m.slug && m.caseStudy;
      return `<article class="row reveal${open ? " row--link" : ""}" data-tag="${esc(m.tag)}">
        <div class="row__body">
          <span class="row__tag">${esc(m.tag)}</span>
          <h3>${open ? `<a class="stretch" href="${caseHref(m.slug)}">${esc(m.title)}</a>` : esc(m.title)}</h3>
          <p>${esc(m.text || m.summary)}</p>
          ${open ? `<div class="row__actions"><span class="row__cta">Explore architecture <span aria-hidden="true">→</span></span>${demoLink(m)}</div>` : ""}
          <div class="project__links">${linkList(m.links)}</div>
        </div>
        <dl class="row__stats">${(m.stats || m.metrics || []).map((s) => `<div><dd>${esc(s.v)}</dd><dt>${esc(s.l)}</dt></div>`).join("")}</dl>
      </article>`;
    })
    .join("");
  $("#chips").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$(".chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
    const t = b.textContent;
    $$(".row").forEach((r) => (r.hidden = !(t === "All" || r.dataset.tag === t)));
  });

  /* about */
  $("#about-text").innerHTML =
    P.about.map((p) => `<p>${esc(p)}</p>`).join("") +
    `<ul class="facts">${P.aboutFacts.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`;
  $("#skills").innerHTML = Object.entries(P.skills)
    .map(([k, v]) => `<div class="skills__group"><h4>${esc(k)}</h4>${tags(v)}</div>`)
    .join("");
  $("#principles").innerHTML = (P.principles || [])
    .map((x, i) => `<li class="reveal"><span>${String(i + 1).padStart(2, "0")}</span><b>${esc(x.t)}</b><p>${esc(x.d)}</p></li>`)
    .join("");

  /* experience */
  $("#timeline").innerHTML = P.experience
    .map(
      (x) => `<li class="job reveal">
        <div class="job__when">${esc(x.when)}</div>
        <div class="job__body">
          <h3>${esc(x.role)} <span>· ${esc(x.org)}</span></h3>
          <ul>${x.points.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
          ${tags(x.stack)}
          ${(() => {
            const ids = (x.slugs || (x.slug ? [x.slug] : [])).filter((id) => bySlug[id]);
            return ids.length
              ? `<div class="job__cases">${ids.map((id) => `<a class="job__case" href="${caseHref(id)}">${esc(bySlug[id].title)} case study →</a>${demoLink(bySlug[id], `${bySlug[id].title} demo`)}`).join("")}</div>`
              : "";
          })()}
        </div>
      </li>`
    )
    .join("");
  const ed = P.education;
  $("#edu").innerHTML = `<span class="edu__label">Education</span><div><b>${esc(ed.school)}</b><span>${esc(ed.detail)}</span></div><span class="edu__when">${esc(ed.when)}</span>`;

  /* contact */
  const L = P.links;
  $("#contact-links").innerHTML = [
    `<a class="btn btn--solid" href="mailto:${esc(L.email)}">${esc(L.email)}</a>`,
    `<button class="btn btn--ghost" type="button" data-copy-email>Copy email</button>`,
    `<a class="btn btn--ghost" href="${esc(L.linkedin)}" target="_blank" rel="noopener">LinkedIn ↗</a>`,
    `<a class="btn btn--ghost" href="${esc(L.github)}" target="_blank" rel="noopener">GitHub ↗</a>`,
    `<a class="btn btn--ghost" href="${esc(L.resume)}" target="_blank" rel="noopener">Resume ↗</a>`,
  ].join("");
  $("#foot-name").textContent = `© ${new Date().getFullYear()} ${P.name}`;

  /* =================================================================
     TOAST + COPY EMAIL
     ================================================================= */
  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 2200);
  }
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(L.email);
      toast(`Copied ${L.email}`);
    } catch {
      toast(L.email);
    }
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-copy-email]")) copyEmail();
  });

  /* =================================================================
     CASE STUDY
     ================================================================= */
  const KIND = {
    input: "Input",
    logic: "Code / rules",
    model: "Trained model",
    llm: "LLM",
    store: "Data / index",
    human: "People",
    output: "Output",
  };

  function nodeBtn(n) {
    return `<button type="button" class="node node--${esc(n.kind)}${n.hot ? " is-hot" : ""}" data-node="${esc(n.id)}" aria-pressed="false">
      <b>${esc(n.t)}</b><small>${esc(n.s)}</small></button>`;
  }

  function diagram(arch) {
    const lanes = arch.lanes
      .map((lane) => {
        const items = lane.nodes
          .map((item) =>
            Array.isArray(item)
              ? `<li class="lane__group" aria-label="In parallel">${item.map(nodeBtn).join("")}</li>`
              : `<li>${nodeBtn(item)}</li>`
          )
          .join('<li class="lane__arrow" aria-hidden="true"></li>');
        return `<div class="lane"><span class="lane__name">${esc(lane.name)}</span><ol class="lane__flow">${items}</ol></div>`;
      })
      .join("");
    const kinds = [...new Set(arch.lanes.flatMap((l) => l.nodes.flat().map((n) => n.kind)))];
    const legend = kinds.map((k) => `<li><i class="sw sw--${esc(k)}"></i>${esc(KIND[k] || k)}</li>`).join("");
    return `<section class="arch" aria-labelledby="arch-h">
      <div class="arch__head">
        <div>
          <span class="case__label">System architecture</span>
          <h2 id="arch-h">${esc(arch.title)}</h2>
        </div>
        ${arch.trace && arch.trace.length ? `<button type="button" class="btn btn--solid btn--sm" data-trace="start">▶ Walk through a request</button>` : ""}
      </div>
      <ul class="legend">${legend}<li><i class="sw sw--hot"></i>Key idea</li></ul>
      <div class="arch__canvas">${lanes}</div>
      <div class="arch__panel" id="arch-panel" aria-live="polite"></div>
    </section>`;
  }

  function resultsTable(r) {
    if (!r) return "";
    const barCol = r.bars;
    let max = 0;
    if (barCol != null) max = Math.max(...r.rows.map((row) => parseFloat(row[barCol]) || 0));
    const head = r.columns.map((c, i) => `<th scope="col"${i === r.highlightCol ? ' class="is-col"' : ""}>${esc(c)}</th>`).join("");
    const body = r.rows
      .map((row, ri) => {
        const cells = row
          .map((cell, ci) => {
            const cls = [ci === r.highlightCol ? "is-col" : "", ci > 0 ? "num" : ""].filter(Boolean).join(" ");
            const tag = ci === 0 ? "th" : "td";
            const scope = ci === 0 ? ' scope="row"' : "";
            const bar =
              ci === barCol && max
                ? `<span class="bar" style="--w:${((parseFloat(cell) || 0) / max) * 100}%"></span>`
                : "";
            return `<${tag}${scope}${cls ? ` class="${cls}"` : ""}><span>${esc(cell)}</span>${bar}</${tag}>`;
          })
          .join("");
        return `<tr${ri === r.highlight ? ' class="is-row"' : ""}>${cells}</tr>`;
      })
      .join("");
    return `<section class="case__sec" aria-labelledby="res-h">
      <span class="case__label">Results</span>
      <h2 id="res-h">${esc(r.title)}</h2>
      ${r.caption ? `<p class="case__caption">${esc(r.caption)}</p>` : ""}
      <div class="table-wrap"><table class="results"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>
    </section>`;
  }

  function mediaBlock(m) {
    if (!m || (!m.video && !(m.images && m.images.length))) return "";
    const v = m.video
      ? `<figure class="media__video">
          <video controls preload="metadata" playsinline${m.video.poster ? ` poster="${esc(m.video.poster)}"` : ""}>
            <source src="${esc(m.video.src)}" type="${esc(m.video.type || "video/mp4")}" />
            <a href="${esc(m.video.src)}">Download the demo video</a>
          </video>
          ${m.video.caption ? `<figcaption>${esc(m.video.caption)}</figcaption>` : ""}
        </figure>`
      : "";
    const imgs = (m.images || [])
      .map(
        (im) => `<figure class="media__img">
          <button type="button" class="media__zoom" data-zoom="${esc(im.src)}" data-alt="${esc(im.alt)}" aria-label="Enlarge: ${esc(im.alt)}">
            <img src="${esc(im.src)}" alt="${esc(im.alt)}" loading="lazy" decoding="async" />
          </button>
          ${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ""}
        </figure>`
      )
      .join("");
    return `<section class="case__sec media" id="demo" aria-labelledby="media-h">
      <span class="case__label">Demo</span>
      <h2 id="media-h">See it running</h2>
      ${v}
      ${imgs ? `<div class="media__grid">${imgs}</div>` : ""}
    </section>`;
  }

  function renderCase(item) {
    const c = item.caseStudy;
    const idx = caseItems.indexOf(item);
    const prev = caseItems[(idx - 1 + caseItems.length) % caseItems.length];
    const next = caseItems[(idx + 1) % caseItems.length];

    const html = `<div class="wrap case__wrap">
      <div class="case__bar">
        <a class="case__back" href="#/">← All projects</a>
        <div class="project__links">${linkList(item.links)}</div>
      </div>

      <header class="case__head">
        <span class="case__status">${esc(c.status)}</span>
        <h1 id="case-title" tabindex="-1">${esc(item.title)}</h1>
        <p class="case__lede">${esc(item.summary || item.text)}</p>
        ${demoLink(item, "Watch demo", "demo--lg case__demo")}
        <dl class="case__meta">
          <div><dt>Role</dt><dd>${esc(c.role)}</dd></div>
          <div><dt>Timeline</dt><dd>${esc(c.timeline)}</dd></div>
          <div class="case__meta-stack"><dt>Stack</dt><dd>${tags(item.stack)}</dd></div>
        </dl>
      </header>

      <section class="case__why">
        <div><span class="case__label">The problem</span><p>${esc(c.problem)}</p></div>
        <div><span class="case__label">The goal</span><p>${esc(c.goal)}</p></div>
      </section>

      <ul class="case__metrics">${c.metrics
        .map((m) => `<li><span class="hl__v">${esc(m.v)}</span><span class="hl__l">${esc(m.l)}</span><span class="hl__n">${esc(m.note)}</span></li>`)
        .join("")}</ul>

      ${mediaBlock(c.media)}

      ${diagram(c.architecture)}

      ${resultsTable(c.results)}

      ${
        c.decisions && c.decisions.length
          ? `<section class="case__sec" aria-labelledby="dec-h">
              <span class="case__label">Engineering notes</span>
              <h2 id="dec-h">Problems I hit, and the fix</h2>
              <ol class="decisions">${c.decisions
                .map(
                  (d, i) => `<li>
                    <span class="decisions__n">${String(i + 1).padStart(2, "0")}</span>
                    <h3>${esc(d.title)}</h3>
                    <p class="decisions__p"><b>Problem</b>${esc(d.problem)}</p>
                    <p class="decisions__f"><b>Fix</b>${esc(d.fix)}</p>
                  </li>`
                )
                .join("")}</ol>
            </section>`
          : ""
      }

      ${
        c.limits && c.limits.length
          ? `<section class="case__sec case__limits" aria-labelledby="lim-h">
              <span class="case__label">Honest limits</span>
              <h2 id="lim-h">What it doesn't do (yet)</h2>
              <ul>${c.limits.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>
            </section>`
          : ""
      }

      <nav class="case__pager" aria-label="More case studies">
        <a href="${caseHref(prev.slug)}"><small>← Previous</small><b>${esc(prev.title)}</b></a>
        <a href="${caseHref(next.slug)}" class="is-next"><small>Next →</small><b>${esc(next.title)}</b></a>
      </nav>
    </div>`;

    const el = $("#case");
    el.innerHTML = html;
    wireDiagram(el, c.architecture);
  }

  /* ---- diagram interaction: click a node, or walk through a request ---- */
  function wireDiagram(root, arch) {
    const nodes = Object.fromEntries(arch.lanes.flatMap((l) => l.nodes.flat()).map((n) => [n.id, n]));
    const panel = $("#arch-panel", root);
    const steps = arch.trace || [];
    let step = -1;
    let timer = null;

    const hint = () => {
      panel.innerHTML = `<p class="arch__hint">Click any box to see what it does and why, or press <b>Walk through a request</b> to follow one request from start to finish.</p>`;
    };

    function mark(id, visited = []) {
      $$(".node", root).forEach((b) => {
        const on = b.dataset.node === id;
        b.classList.toggle("is-current", on);
        b.setAttribute("aria-pressed", on);
        b.classList.toggle("is-visited", visited.includes(b.dataset.node));
      });
      $(".arch__canvas", root).classList.toggle("is-focusing", !!id);
    }

    function detail(n) {
      return `<div class="arch__detail">
        <span class="kind kind--${esc(n.kind)}">${esc(KIND[n.kind] || n.kind)}</span>
        <h3>${esc(n.t)} <small>${esc(n.s)}</small></h3>
        <p>${esc(n.d)}</p>
        ${n.why ? `<p class="arch__why"><b>Why it matters</b>${esc(n.why)}</p>` : ""}
      </div>`;
    }

    function stopPlay() {
      clearInterval(timer);
      timer = null;
      const pb = $("[data-trace='play']", root);
      if (pb) pb.textContent = "▶ Play";
    }

    function showStep(i) {
      step = Math.max(0, Math.min(steps.length - 1, i));
      const s = steps[step];
      const n = nodes[s.node];
      mark(s.node, steps.slice(0, step).map((x) => x.node));
      panel.innerHTML = `<div class="trace">
        <div class="trace__top">
          <span class="trace__count">Step ${step + 1} of ${steps.length}</span>
          <ol class="trace__dots" aria-hidden="true">${steps.map((_, j) => `<li class="${j < step ? "done" : j === step ? "on" : ""}"></li>`).join("")}</ol>
        </div>
        <p class="trace__text"><b>${esc(n ? n.t : "")}</b>${esc(s.text)}</p>
        <div class="trace__ctrl">
          <button type="button" class="btn btn--ghost btn--sm" data-trace="prev" ${step === 0 ? "disabled" : ""}>← Back</button>
          <button type="button" class="btn btn--ghost btn--sm" data-trace="play">${timer ? "❚❚ Pause" : "▶ Play"}</button>
          <button type="button" class="btn btn--solid btn--sm" data-trace="${step === steps.length - 1 ? "exit" : "next"}">${step === steps.length - 1 ? "Done ✓" : "Next →"}</button>
          <button type="button" class="trace__exit" data-trace="exit">Exit walkthrough</button>
        </div>
      </div>`;
      const cur = $(`.node[data-node="${CSS.escape(s.node)}"]`, root);
      if (cur) cur.scrollIntoView({ block: "nearest", inline: "center", behavior: reduceMotion() ? "auto" : "smooth" });
    }

    function exitTrace() {
      stopPlay();
      step = -1;
      mark(null);
      hint();
    }

    root.onclick = (e) => {
      const nb = e.target.closest(".node");
      if (nb && root.contains(nb)) {
        stopPlay();
        step = -1;
        const n = nodes[nb.dataset.node];
        if (nb.classList.contains("is-current")) return exitTrace();
        mark(n.id);
        panel.innerHTML = detail(n);
        return;
      }
      const t = e.target.closest("[data-trace]");
      if (!t) return;
      const a = t.dataset.trace;
      if (a === "start") {
        showStep(0);
        panel.scrollIntoView({ block: "nearest", behavior: reduceMotion() ? "auto" : "smooth" });
      } else if (a === "next") { stopPlay(); showStep(step + 1); }
      else if (a === "prev") { stopPlay(); showStep(step - 1); }
      else if (a === "exit") exitTrace();
      else if (a === "play") {
        if (timer) return stopPlay();
        if (step >= steps.length - 1) showStep(0);
        timer = setInterval(() => {
          if (step >= steps.length - 1) return stopPlay(), showStep(step);
          showStep(step + 1);
        }, 3200);
        showStep(step);
      }
    };

    root.onkeydown = (e) => {
      if (step < 0 || (e.target instanceof Element && e.target.matches("input, textarea"))) return;
      if (e.key === "ArrowRight") { stopPlay(); showStep(step + 1); }
      if (e.key === "ArrowLeft") { stopPlay(); showStep(step - 1); }
      if (e.key === "Escape") exitTrace();
    };

    hint();
  }

  /* image lightbox */
  const lightbox = document.createElement("dialog");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `<button type="button" class="lightbox__close" aria-label="Close">✕</button>`;
  document.body.appendChild(lightbox);
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox || e.target.closest(".lightbox__close")) lightbox.close(); });
  document.addEventListener("click", (e) => {
    const z = e.target.closest("[data-zoom]");
    if (!z) return;
    const img = lightbox.querySelector("img") || lightbox.appendChild(document.createElement("img"));
    img.alt = z.dataset.alt || "";
    img.src = z.dataset.zoom;
    lightbox.showModal();
  });

  /* =================================================================
     ROUTER  (#/work/<slug> opens a case study; anything else is home)
     ================================================================= */
  const home = $("#main");
  const caseEl = $("#case");
  let caseOpen = false;
  let caseSlug = null;
  let homeScroll = 0;

  function openCase(item) {
    if (!caseOpen) homeScroll = scrollY;
    caseOpen = true;
    caseSlug = item.slug;
    renderCase(item);
    home.hidden = true;
    caseEl.hidden = false;
    document.body.classList.add("is-case");
    document.title = `${item.title} · ${P.name}`;
    scrollTo({ top: 0, behavior: "instant" });
    $("#case-title").focus({ preventScroll: true });
    revealAll(caseEl);
    setActiveNav(null);
  }

  function showDemo() {
    const v = $("#demo video", caseEl);
    if (!v) return;
    const top = $("#demo", caseEl).getBoundingClientRect().top + scrollY - 76;
    scrollTo({ top, behavior: "instant" });
    v.focus({ preventScroll: true });
    // plays after a click on the site; a shared link opened cold just waits at the video
    if (navigator.userActivation?.hasBeenActive && !reduceMotion()) v.play().catch(() => {});
  }

  function closeCase() {
    $$("video", caseEl).forEach((v) => v.pause());
    caseOpen = false;
    caseEl.hidden = true;
    caseEl.innerHTML = "";
    home.hidden = false;
    document.body.classList.remove("is-case");
    document.title = `${P.name} · AI Engineer`;
  }

  function route() {
    const h = location.hash;
    const m = h.match(/^#\/work\/([\w-]+)(\/demo)?/);
    if (m) {
      const item = bySlug[m[1]];
      if (item) {
        if (!(m[2] && caseOpen && caseSlug === item.slug)) openCase(item);
        if (m[2]) showDemo();
        return;
      }
      location.replace("#projects");
      return;
    }
    const wasCase = caseOpen;
    if (caseOpen) closeCase();
    if (h === "#/" || h === "") {
      if (wasCase) scrollTo({ top: homeScroll, behavior: "instant" });
      if (h === "#/") history.replaceState(null, "", location.pathname + location.search);
    } else if (wasCase) {
      const target = document.getElementById(h.slice(1));
      if (target) scrollTo({ top: target.getBoundingClientRect().top + scrollY - 76, behavior: "instant" });
    }
  }
  addEventListener("hashchange", route);
  document.addEventListener("click", (e) => {
    const d = e.target.closest("a.demo");
    if (d && d.getAttribute("href") === location.hash) { e.preventDefault(); showDemo(); } // already at this address
  });

  /* back to top (in a case study, the brand goes home) */
  $$('a[href="#top"]').forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (caseOpen && a.classList.contains("brand")) {
        homeScroll = 0;
        location.hash = "#/";
        return;
      }
      scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
      if (!caseOpen) history.replaceState(null, "", location.pathname + location.search);
    })
  );

  /* =================================================================
     COMMAND PALETTE  (Ctrl/Cmd+K or "/")
     ================================================================= */
  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $("#kbd-hint").textContent = isMac ? "⌘K" : "Ctrl K";
  const pal = $("#palette");
  const q = $("#palette-q");
  const list = $("#palette-list");
  const go = (hash) => () => (location.hash = hash);
  const commands = [
    ...caseItems.map((x) => ({ group: "Case studies", label: x.title, hint: x.kicker || x.tag, run: go(caseHref(x.slug)), keys: (x.stack || []).join(" ") })),
    ...caseItems.filter(demoOf).map((x) => ({ group: "Demo videos", label: `${x.title} demo`, hint: `▶ ${demoOf(x).length || "Video"}`, run: go(demoHref(x.slug)), keys: "watch video play" })),
    ...[
      ["Projects", "projects"],
      ["Experience", "experience"],
      ["More builds", "more"],
      ["About & skills", "about"],
      ["Contact", "contact"],
    ].map(([label, id]) => ({ group: "Go to", label, hint: "Section", run: go("#" + id) })),
    { group: "Actions", label: "Copy email address", hint: L.email, run: copyEmail },
    { group: "Actions", label: "Download resume", hint: "PDF", run: () => open(L.resume, "_blank", "noopener") },
    { group: "Actions", label: "Open GitHub", hint: "github.com", run: () => open(L.github, "_blank", "noopener") },
    { group: "Actions", label: "Open LinkedIn", hint: "linkedin.com", run: () => open(L.linkedin, "_blank", "noopener") },
    { group: "Actions", label: "Toggle dark mode", hint: "Theme", run: () => toggleTheme() },
  ];
  let shown = [];
  let active = 0;

  function score(c, term) {
    if (!term) return 1;
    const hay = `${c.label} ${c.hint || ""} ${c.group} ${c.keys || ""}`.toLowerCase();
    return term
      .toLowerCase()
      .split(/\s+/)
      .every((w) => hay.includes(w))
      ? 1 + (c.label.toLowerCase().startsWith(term.toLowerCase()) ? 1 : 0)
      : 0;
  }

  function renderPalette() {
    const term = q.value.trim();
    shown = commands.map((c) => [c, score(c, term)]).filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1]).map(([c]) => c);
    if (term === "") shown = commands;
    active = Math.min(active, Math.max(0, shown.length - 1));
    let lastGroup = "";
    list.innerHTML = shown.length
      ? shown
          .map((c, i) => {
            const head = c.group !== lastGroup && !term ? `<li class="palette__group" role="presentation">${esc(c.group)}</li>` : "";
            lastGroup = c.group;
            return `${head}<li role="option" id="pal-${i}" data-i="${i}" aria-selected="${i === active}" class="palette__item">
              <span>${esc(c.label)}</span><small>${esc(c.hint || "")}</small></li>`;
          })
          .join("")
      : `<li class="palette__empty">No matches. Try “RAG”, “Qdrant” or “contact”.</li>`;
    q.setAttribute("aria-activedescendant", shown.length ? `pal-${active}` : "");
    const a = $(`#pal-${active}`, list);
    if (a) a.scrollIntoView({ block: "nearest" });
  }

  function openPalette() {
    if (pal.open) return;
    q.value = "";
    active = 0;
    renderPalette();
    pal.showModal();
    q.focus();
  }
  function runActive(i = active) {
    const c = shown[i];
    if (!c) return;
    pal.close();
    c.run();
  }
  $("#open-palette").addEventListener("click", openPalette);
  q.addEventListener("input", () => { active = 0; renderPalette(); });
  q.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); active = (active + 1) % Math.max(1, shown.length); renderPalette(); }
    if (e.key === "ArrowUp") { e.preventDefault(); active = (active - 1 + shown.length) % Math.max(1, shown.length); renderPalette(); }
    if (e.key === "Enter") { e.preventDefault(); runActive(); }
  });
  list.addEventListener("click", (e) => {
    const li = e.target.closest("[data-i]");
    if (li) runActive(+li.dataset.i);
  });
  pal.addEventListener("click", (e) => { if (e.target === pal) pal.close(); }); // click on backdrop
  document.addEventListener("keydown", (e) => {
    const typing = e.target instanceof Element && e.target.matches("input, textarea, [contenteditable]");
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); openPalette(); }
    else if (e.key === "/" && !typing && !pal.open) { e.preventDefault(); openPalette(); }
  });

  /* =================================================================
     THEME, NAV, PROGRESS, REVEAL
     ================================================================= */
  function toggleTheme() {
    const root = document.documentElement;
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    localStorage.setItem("theme", root.dataset.theme);
  }
  $("#theme").addEventListener("click", toggleTheme);

  const nav = $(".nav");
  const bar = $("#progress");
  const onScroll = () => {
    nav.classList.toggle("is-scrolled", scrollY > 8);
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const navLinks = $$(".nav__links a");
  const setActiveNav = (id) => navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === "#" + id));
  const spy = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting && !caseOpen) setActiveNav(e.target.id); }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  $$("main section[id]").forEach((s) => spy.observe(s));

  let io = null;
  if ("IntersectionObserver" in window && !reduceMotion()) {
    document.documentElement.classList.add("can-reveal");
    io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }),
      { rootMargin: "0px 0px -8% 0px" }
    );
    $$(".reveal").forEach((el) => io.observe(el));
  }
  function revealAll(scope) {
    $$(".reveal", scope).forEach((el) => el.classList.add("is-in"));
  }

  route();
})();
