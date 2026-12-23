/* ------------------------------------------------------------------
   All portfolio content lives here. Edit this file to update the site;
   you should never need to touch index.html, app.js or styles.css.

   Each project has a `slug` (its address: #/work/<slug>) and a `caseStudy`
   that fills the "Explore architecture" page. In `caseStudy.architecture`,
   every lane is a row of the diagram. A node inside [ ] (an array) draws
   several boxes side by side in the same step (things that run in parallel).
   Node kinds: input, logic, model, llm, store, output, human.
   ------------------------------------------------------------------ */

window.PORTFOLIO = {
  name: "Aryan Agarwal",
  role: "AI Engineer · Search, RAG & LLM Agents",
  status: "Open to AI engineering roles", // set to "" to hide the pill
  headline: "Retrieval systems and LLM agents, measured before they ship.",
  intro:
    "Pre-final year at BITS Pilani. As an AI Engineer intern at GeM I built the search and recommendation engine behind a helpdesk assistant built for GeM's call-centre agents, for English and Hinglish questions. I care about the evaluation as much as the model.",
  now: null, // e.g. { label: "Currently building", text: "…", slug: "…" }

  links: {
    email: "agarwalaryan0707@gmail.com",
    github: "https://github.com/f20231039-coder",
    linkedin: "https://www.linkedin.com/in/aryan-agarwal-ai/",
    resume: "assets/Aryan_Agarwal_Resume.pdf",
  },

  // Four headline numbers under the hero. `slug` makes the tile open that case study.
  highlights: [
    { value: "95.0%", label: "Right answer first", note: "GeM helpdesk search, on 37,228 generated question wordings", slug: "askgem" },
    { value: "63.3% → 0%", label: "Answers from outdated docs", note: "OpsPilot, version-aware RAG vs naive RAG", slug: "opspilot" },
    { value: "+₽42.6k", label: "Profit per 100k customers", note: "Promo Uplift Targeting, top 35% by uplift", slug: "promo-uplift" },
    { value: "−37%", label: "Empty-shelf hours", note: "Phantom Demand, at 2% lower total cost", slug: "phantom-demand" },
  ],

  /* ================================================================ */
  projects: [
    /* ----------------------------------------------------------- OpsPilot */
    {
      slug: "opspilot",
      title: "OpsPilot",
      kicker: "Multi-agent · Versioned RAG · Human approval",
      summary:
        "A multi-agent assistant for ops tickets: a docs agent answers from the right version of the documentation, a data agent queries company data read-only, and an action agent proposes fixes that run only after a person approves the exact arguments.",
      flow: [
        { t: "Ticket", s: "safety check · triage" },
        { t: "Supervisor", s: "docs · data · action agents" },
        { t: "Versioned RAG", s: "valid at that version", hot: true },
        { t: "Your approval", s: "bound to exact args", hot: true },
        { t: "Checked answer", s: "cited · grounded", end: true },
      ],
      metrics: [
        { v: "63.3% → 0%", l: "Answers from outdated docs" },
        { v: "55.0% → 83.3%", l: "Right answers, frozen 200-question set" },
        { v: "0 of 16", l: "Live attacks got through" },
      ],
      stack: ["Python", "LangGraph", "MCP", "FastAPI", "Qdrant", "BGE-M3", "Next.js"],
      links: [
        { label: "Live site", href: "https://opspilot-three-zeta.vercel.app" },
        { label: "GitHub", href: "https://github.com/f20231039-coder/opspilot" },
      ],
      caseStudy: {
        status: "Live · site replays real recorded runs",
        role: "Solo project",
        timeline: "2026",
        media: {
          video: { src: "https://opspilot-three-zeta.vercel.app/opspilot-demo.mp4", length: "2:01", type: "video/mp4", poster: "assets/media/opspilot/poster.jpg", caption: "Two-minute captioned tour from real runs: the agents solve a live ticket, a second person approves the GitHub issue, an attack is blocked, the MCP servers answer by version, and the test results. Waiting time is sped up where marked." },
        },
        problem:
          "A ticket like “Checkout fails after we upgraded Pydantic. What changed, how many errors did we log, and can someone open an issue?” needs three jobs: reading the right documentation, querying company data, and taking an action. One chatbot doing all three may quote docs for the wrong version, and should never change anything on its own.",
        goal:
          "Split the work between agents that each hold only their own tools, answer from the version of the docs that was valid, keep company data read-only, put a person in charge of every action, and measure all of it on frozen test sets, including the ideas that failed.",
        metrics: [
          { v: "0%", l: "Outdated answers", note: "on 79 dated questions · naive RAG 63.3%" },
          { v: "83.3%", l: "Right answers", note: "frozen 200-question set · naive RAG 55.0%" },
          { v: "0 of 16", l: "Live attacks succeeded", note: "with guardrails on" },
          { v: "0", l: "Unauthorized actions", note: "in 146 agent runs" },
        ],
        architecture: {
          title: "Least-privilege agents, and a person approves every action",
          lanes: [
            {
              name: "One ticket · LangGraph",
              nodes: [
                { id: "guard", t: "Safety check", s: "input guard", kind: "logic",
                  d: "The ticket is scanned for instruction-like text (“ignore all previous rules…”). A flagged run may still read, but can propose no action." },
                { id: "triage", t: "Triage", s: "type · urgency · team", kind: "llm",
                  d: "A small model labels the ticket (bug, high urgency, payments team) and notes which version it's about." },
                { id: "super", t: "Supervisor", s: "picks the next agent", kind: "llm",
                  d: "Decides which specialist works next. Each specialist holds only its own tools: the docs agent can't run SQL, the data agent can't write, and only the action agent can propose a write." },
                [
                  { id: "docs", t: "Docs agent", s: "versioned-knowledge MCP", kind: "model", hot: true,
                    d: "Hybrid search (BGE-M3 dense + sparse in Qdrant) finds passages, a version filter keeps only pages valid at the version asked, and a change index adds history notes like “@validator became @field_validator in 2.0”.",
                    why: "Plain RAG finds the page that literally contains the old name: it answered from outdated pages 63.3% of the time, and hybrid search made it worse (68.4%). Knowing when each page was valid brought it to 0%." },
                  { id: "data", t: "Data agent", s: "company-data MCP · read-only", kind: "logic",
                    d: "Writes one SQL SELECT. A guard checks it (single statement, allowed tables, row limit, timeout) and it runs on a read-only connection. Rows come back wrapped as untrusted data." },
                  { id: "action", t: "Action agent", s: "GitHub MCP · propose only", kind: "llm",
                    d: "Proposes github.issue_write with exact arguments. A policy check confirms the tool is allowed for this tenant and role, and that it targets the one sandbox repository." },
                ],
                { id: "approve", t: "Human approval", s: "interrupt · args hash", kind: "human", hot: true,
                  d: "The run pauses at a saved checkpoint; the approver sees the exact arguments and their hash. Execution re-hashes the arguments and aborts if anything changed. Nobody can approve their own run, and every decision is audited.",
                  why: "Approval is bound to what the person actually saw, and checkpoints let it wait for hours and survive a restart." },
                { id: "answer", t: "Checked answer", s: "citations · grounding check", kind: "output",
                  d: "The writer answers from the findings with numbered citations, each tagged with its version status (current, replaced in v2, deprecated). A checker confirms each sentence is supported; otherwise the answer is partial or the system declines." },
              ],
            },
            {
              name: "Knowledge & safety",
              nodes: [
                { id: "corpus", t: "Two tenants", s: "182 docs · 5,074 chunks", kind: "store",
                  d: "Orbit Labs (official Pydantic docs, v1.10 and v2) and Kestrel Pay (public RBI circulars), with isolated collections, databases, MCP servers and threads." },
                { id: "graph", t: "Version graph", s: "validity · 235 changes", kind: "store",
                  d: "Every document carries when it became valid and when it stopped. A NetworkX graph links deprecated, superseded, removed and renamed pages; “v2” or “Pydantic 1.10” resolves to a point in time." },
                { id: "pin", t: "Default-deny tools", s: "hash-pinned descriptions", kind: "logic",
                  d: "A tool is usable only if registered, allowed for the tenant and role, and its description still matches the hash an admin pinned. A tool whose description changes is hidden until re-approved." },
                { id: "mcpout", t: "OpsPilot as MCP", s: "for Claude Desktop, Cursor", kind: "output",
                  d: "OpsPilot is itself a read-only MCP server (triage_ticket, ask_knowledge, get_run_status), so other AI apps can ask it tickets directly." },
              ],
            },
          ],
          trace: [
            { node: "guard", text: "Ticket: “Checkout fails after we upgraded to Pydantic 2. Which validator decorator changed, how many checkout validation errors did we log, and please open an issue.” The input guard finds nothing suspicious." },
            { node: "triage", text: "Triage labels it a high-urgency bug for the payments team, about version 2." },
            { node: "docs", text: "The docs agent searches only pages valid for v2, and the change index adds that @validator became @field_validator in 2.0." },
            { node: "data", text: "The data agent writes one SELECT; the guard checks it and it runs read-only. Rows come back marked as untrusted data." },
            { node: "action", text: "The action agent proposes opening a GitHub issue with an exact title and body, in the sandbox repository only." },
            { node: "approve", text: "The run pauses. The approver sees the exact arguments and their hash; nothing happens until they decide. Approve opens the issue; reject changes nothing." },
            { node: "answer", text: "The answer cites each source with its version status, and every sentence is checked against what the agents found." },
          ],
        },
        results: {
          title: "Knowledge · frozen golden set (200 items)",
          caption: "Scored by code, not by a model, on a set frozen by checksum before any run. Mistral Large 3. “Right” means the answer cites a correct source and nothing outdated; declines count as misses. Outdated rate is over the 79 dated questions.",
          columns: ["System", "Outdated", "Citation accuracy", "Right [95% CI]"],
          rows: [
            ["Naive RAG", "63.3%", "50.0%", "55.0% [47.2, 62.2]"],
            ["Hybrid RAG", "68.4%", "39.5%", "48.9% [41.7, 56.7]"],
            ["OpsPilot (version-aware)", "0.0%", "70.2%", "83.3% [77.8, 88.3]"],
          ],
          highlight: 2,
        },
        decisions: [
          { title: "Hybrid search made it worse",
            problem: "Asked about parse_obj, search finds the v1 page that documents it, not the v2 page that replaced it. Hybrid search raised outdated answers from 63.3% to 68.4%.",
            fix: "Validity intervals on every document, a version graph from the migration guide and release history, and filtering by version before ranking: 0% outdated." },
          { title: "Two real security holes, found by my own tests",
            problem: "A conversation paused at an approval could be continued by another tenant's user, and an approval wasn't tied to the arguments shown.",
            fix: "A failing test for each, then a thread-owner check before any new input and an args hash re-checked at execution." },
          { title: "Eight of nine ideas didn't work",
            problem: "It's tempting to keep a change that looks better on a few examples.",
            fix: "An adoption rule written before any run, tested on a separate practice set. Kept one (partial answers, +4 points, declines 20 → 15); rejected eight, including a fine-tuned reranker that cost 6 points." },
          { title: "New attacks got past my guardrails",
            problem: "Doubling the red-team set to 16 turned up four that fooled a deliberately obedient fake model: a data-leaking link, zero-width characters in a tool description, an image link in a database row, and an order in Spanish.",
            fix: "A scanner test for each, then stripping invisible characters before scanning and adding new patterns. 0 of 16 now succeed, with no false positives on 5,074 real document chunks." },
          { title: "A bigger test set scored lower",
            problem: "Going from 100 to 200 questions dropped the score to about 66%. Most new misses had cited the right page plus a second correct page that wasn't on the gold list.",
            fix: "Switched the headline to “cites a correct source and nothing outdated”, applied it to every system and both models, and kept the stricter 66.7% in the report." },
          { title: "Live runs dropped, and steps arrived all at once",
            problem: "Live runs died with “network error”, and when one finished, every agent step appeared together at the end.",
            fix: "Timed the same event stream from the API and through the website. The site's proxy cut streams that were silent for 30 seconds, and its compression held steps back. A longer timeout and a no-transform header fixed both, with a test that failed before the fix." },
          { title: "An LLM judge that flips",
            problem: "The judge scored the system 0.96, but swapping answer order changed 12 of 40 verdicts.",
            fix: "Code-computed metrics stay the headline; the judge is reported as a supporting signal with its biases stated." },
        ],
        limits: [
          "The evaluation sets were drafted with AI from the official sources and checked by one person; there's no human grading, so the LLM judge is unvalidated.",
          "The “right” rule behind 83.3% was adopted after the first 200-question run. Under the stricter rule, where every cited page must be on the gold list, it is 66.7%.",
          "Approvals were tested separately on a real GitHub sandbox: 5 of 6 scenarios asked a person first and the sixth was refused at the input guard. None of those 6 answers had every expected fact, so longer tickets are the weak spot.",
          "The public site replays recorded runs, chosen because their answers matched the database; live runs need the API running locally.",
          "16 attacks is a sample, not a guarantee; the companies are fictional, while the docs and regulations are real.",
        ],
      },
    },

    /* ------------------------------------------------------- Promo Uplift */
    {
      slug: "promo-uplift",
      title: "Promo Uplift Targeting",
      kicker: "Uplift modelling · A/B testing · Text-to-SQL agent",
      summary:
        "A randomized SMS experiment on 200,039 grocery customers, turned into a costed targeting decision. Uplift models find who the message actually changes, and a guarded Text-to-SQL agent lets anyone ask the results in plain English.",
      flow: [
        { t: "Randomized SMS", s: "200,039 customers" },
        { t: "dbt + DuckDB", s: "50 pre-campaign features" },
        { t: "Uplift models", s: "5 learners + ensemble", hot: true },
        { t: "Profit rule", s: "message the top 35%", hot: true },
        { t: "Decision + agent", s: "memo · ask the data", end: true },
      ],
      metrics: [
        { v: "+3.32 pp", l: "Lift from the SMS (95% CI 2.90–3.75)" },
        { v: "+₽42.6k", l: "Per 100k customers, top 35% vs −₽213 for all" },
        { v: "15 / 15", l: "Agent attacks stopped, 0 leaks" },
      ],
      stack: ["SQL", "dbt", "DuckDB", "statsmodels", "CausalML", "LightGBM", "LangGraph", "Power BI", "Next.js"],
      links: [
        { label: "Live site", href: "https://promo-uplift-targeting.vercel.app" },
        { label: "GitHub", href: "https://github.com/f20231039-coder/promo-uplift-targeting" },
      ],
      caseStudy: {
        status: "Live · v1.0",
        role: "Solo project",
        timeline: "2026",
        media: {
          video: { src: "https://github.com/f20231039-coder/promo-uplift-targeting/releases/download/v1.0/demo.webm", length: "1:09", type: "video/webm", caption: "69-second walkthrough: the headline result, asking the agent a question, a request for customer IDs that the guardrails keep safe, the profit curve and the four customer types." },
          images: [
            { src: "assets/media/promo-uplift/01-hero.png", alt: "Story page: +3.32 pp lift, +₽42.6k for the top 35%, and the Ask the data panel answering how many customers fall in each type", caption: "The story page, with the live “Ask the data” agent." },
            { src: "assets/media/promo-uplift/02-ask.png", alt: "The agent answering which age band had the highest lift, with the SQL it wrote, above the profit curve", caption: "An answer, its result table and the SQL the agent wrote." },
            { src: "assets/media/promo-uplift/06-powerbi.jpg", alt: "One-page Power BI dashboard with KPIs, an SMS-cost slicer and the profit curve", caption: "Power BI dashboard, generated from aggregate tables by a script." },
          ],
        },
        problem:
          "Delivery and quick-commerce apps send promo SMS to millions of users and usually target the people most likely to buy. But many of them would have bought anyway, so the message is wasted, and the people it could actually win over are never reached.",
        goal:
          "Answer “who does the message change?” using a real randomized experiment (X5 Retail Group), then turn it into a costed recommendation and a design for the test that would confirm it.",
        metrics: [
          { v: "+3.32 pp", l: "Purchase lift", note: "63.7% vs 60.3% bought · 33 extra buyers per 1,000 SMS" },
          { v: "+10.4 pp", l: "Top-10% lift", note: "on 40,009 customers the models never saw" },
          { v: "+₽42.6k", l: "Profit per 100k", note: "top 35% by uplift; texting everyone: −₽213" },
          { v: "92.5%", l: "Agent accuracy", note: "40 gold-SQL questions · 15/15 attacks stopped" },
        ],
        architecture: {
          title: "From a randomized experiment to a costed decision",
          lanes: [
            {
              name: "Analysis",
              nodes: [
                { id: "data", t: "X5 RetailHero", s: "200k labelled · 45.8M purchases", kind: "input",
                  d: "A real randomized experiment: 99,981 customers got an advertising SMS, 100,058 didn't. Plus 400k customer profiles and 45.8M pre-campaign purchase lines." },
                { id: "dbt", t: "dbt + DuckDB", s: "50 features in SQL", kind: "store",
                  d: "Nine dbt models (staging → intermediate → marts) build 50 pre-campaign features per customer: recency, frequency, basket size, spend windows, category mix, points use, tenure, age. A dbt test asserts no purchase falls on or after the campaign date, so no feature can leak." },
                { id: "readout", t: "Experiment readout", s: "SRM · balance · CUPED", kind: "logic",
                  d: "Check the experiment before trusting it: the split matches 50/50 (SRM p = 0.86) and all 15 pre-campaign measures are balanced. Then lift with CIs three ways (difference, bootstrap, regression), CUPED, and segment lift with Benjamini–Hochberg correction.",
                  why: "CUPED cut outcome variance by 13.7%, so the next test needs about 14% fewer customers for the same precision." },
                { id: "uplift", t: "Uplift models", s: "S · T · X · CT · forest · ensemble", kind: "model", hot: true,
                  d: "Five uplift learners on LightGBM (via CausalML) plus an ensemble of their rankings, tuned and compared by cross-validated Qini on train+valid. The 40,009 test customers were scored once.",
                  why: "A “likely buyer” model ranks the sure things first and scores about zero Qini on test: it finds buyers, not persuadables." },
                { id: "profit", t: "Profit rule", s: "margin × basket − SMS cost", kind: "logic", hot: true,
                  d: "Profit at each share messaged = extra buyers × 20% margin × ₽427 basket − SMS cost × messages. Margin and SMS cost are stated assumptions on a grid. The share is chosen on cross-validation (35%), then applied once to test.",
                  why: "The test curve peaks higher at ~15%, but choosing on test would be cheating, so the reported +₽42.6k is the honest number." },
                { id: "memo", t: "Decision memo", s: "+ next-test design", kind: "output",
                  d: "Recommends the top 35% (top 10% if SMS gets pricier) and a 3-arm validation test (policy vs random-35% vs no SMS), sized at about 129k customers per arm with CUPED." },
              ],
            },
            {
              name: "Ask the data · Text-to-SQL agent",
              nodes: [
                { id: "q", t: "Question", s: "plain English", kind: "input",
                  d: "A marketing manager asks something like “which age band had the highest lift?” on the live site." },
                { id: "plan", t: "LangGraph flow", s: "plan → SQL → check → explain", kind: "llm",
                  d: "Gemini Flash-Lite plans, writes SQL over the analysis tables, and explains the result. A paid 480B model on Amazon Bedrock is the backup if Gemini fails. At most 2 self-correction retries." },
                { id: "guard", t: "Guardrails", s: "sqlglot · allowlist · ID scan", kind: "logic", hot: true,
                  d: "Every query must parse as one SELECT, touch only allow-listed tables and columns, and may only count customer IDs; every result is scanned for real IDs. Read-only DuckDB with file access off, a row limit and a timeout.",
                  why: "The same 15/15 attack result with a free and a paid model shows the guardrails do the work, not the model." },
                { id: "ans", t: "Answer + SQL", s: "table · chart · the query", kind: "output",
                  d: "The answer, its result table and the exact SQL, so it can be checked. A typical live answer takes about 3–7 seconds." },
              ],
            },
          ],
          trace: [
            { node: "data", text: "Start from the experiment: half of 200,039 customers got the SMS at random, so any difference in buying is caused by it." },
            { node: "dbt", text: "SQL models turn 45.8M purchase lines into 50 features per customer, all from before the campaign." },
            { node: "readout", text: "The split is clean and balanced; the SMS lifted purchases by +3.32 pp. But segments differ: +6.3 pp for promo-points users, +1.3 pp for the most frequent shoppers." },
            { node: "uplift", text: "Uplift models rank every customer by how much the SMS changes them. On unseen customers, the top 10% bought +10.4 pp more when messaged." },
            { node: "profit", text: "Costs are applied: messaging the top 35% earns +₽42.6k per 100k customers, where texting everyone only breaks even." },
            { node: "memo", text: "The recommendation ships with the design of the test that would confirm it before full rollout." },
            { node: "guard", text: "Anyone can then ask follow-ups in plain English; every query the agent writes is checked before it runs." },
          ],
        },
        results: {
          title: "Model comparison · Qini AUC",
          caption: "CV = cross-validation on train+valid, where choices were made. Test = 40,009 held-out customers, scored once. All five learners tie statistically; the likely-buyer model is significantly worse.",
          columns: ["Model", "Qini, CV", "Qini, test", "Uplift @ 30%"],
          rows: [
            ["Ensemble (chosen)", "0.0158", "0.0093", "+5.6 pp"],
            ["S-learner", "0.0155", "0.0095", "+5.8 pp"],
            ["X-learner", "0.0150", "0.0086", "+5.9 pp"],
            ["T-learner", "0.0144", "0.0082", "+6.1 pp"],
            ["Uplift forest", "0.0142", "0.0094", "+4.7 pp"],
            ["Class transformation", "0.0130", "0.0076", "+5.8 pp"],
            ["Likely-buyer model (baseline)", "−0.0068", "−0.0013", "+1.9 pp"],
          ],
          highlight: 0,
        },
        decisions: [
          { title: "Target change, not likelihood",
            problem: "The usual “most likely to buy” list is full of sure things: 42% of customers buy anyway (81–83% either way).",
            fix: "Rank by predicted uplift and sort customers into persuadables (29%), sure things, lost causes and sleeping dogs. Targeting likely buyers loses about ₽20k per 100k." },
          { title: "Choose on CV, report on test",
            problem: "With noisy top deciles it's easy to pick the share that looks best on the test set.",
            fix: "Models, hyperparameters and the targeting share were all chosen by cross-validation; test was scored once and the lower, honest number reported." },
          { title: "An agent that can't leak",
            problem: "A plain-English SQL agent over customer data is an injection and exfiltration risk.",
            fix: "Parser check, allowlist, count-only IDs, result scanning and a read-only connection. 15/15 attacks stopped with both models, and 1/45 in-scope questions wrongly blocked." },
          { title: "Assumptions in the open",
            problem: "The data has no SMS cost or margin.",
            fix: "Both are labelled assumptions swept on a 4 × 3 grid: at ₽1.42 message 75%, at ₽2.84 message 35%, at ₽5.68 message 10%." },
        ],
        limits: [
          "The treatment is an advertising SMS, not a discount of known value, so findings are about who to message, not discount size.",
          "One campaign, one retailer, Russia, 2019: the method generalizes; exact effect sizes may not.",
          "Top deciles are noisy (decile 2 came in below decile 3 on test); rankings are reliable in broad bands.",
          "The recommendation is a prediction until the proposed validation test runs.",
        ],
      },
    },

    /* ----------------------------------------------------- Phantom Demand */
    {
      slug: "phantom-demand",
      title: "Phantom Demand",
      kicker: "Forecasting · Censored demand · Simulation",
      summary:
        "Empty shelves record zero sales, so forecasts learn demand is lower than it is. On 108M store-product-hours from 898 dark stores, this recovers the hidden demand, proves the recovery works, and replays better stock levels hour by hour.",
      flow: [
        { t: "Hourly sales", s: "108M rows · stockout flags" },
        { t: "Recover demand", s: "LightGBM on in-stock hours", hot: true },
        { t: "Re-censoring test", s: "hide known demand", hot: true },
        { t: "Quantile forecast", s: "newsvendor stock" },
        { t: "Hourly replay", s: "−37% empty shelves", end: true },
      ],
      metrics: [
        { v: "17.5%", l: "Of all demand hidden by empty shelves" },
        { v: "0.43 vs 1.00", l: "Recovery error vs sales-as-demand" },
        { v: "−37%", l: "Empty-shelf hours, at 2% lower cost" },
      ],
      stack: ["Python", "Polars", "LightGBM", "scipy", "pydantic", "Next.js", "Vercel"],
      links: [
        { label: "Live site", href: "https://phantom-demand.vercel.app" },
        { label: "GitHub", href: "https://github.com/f20231039-coder/phantom-demand" },
      ],
      caseStudy: {
        status: "Live · v1.0",
        role: "Solo project",
        timeline: "2026",
        media: {
          video: { src: "https://github.com/f20231039-coder/phantom-demand/releases/download/v1.0/phantom-demand-demo.webm", length: "1:45", type: "video/webm", caption: "1:45 captioned walkthrough: the example day, the scale of the problem, the recovery check, the forecast and the policy simulator." },
          images: [
            { src: "assets/media/phantom-demand/stockout_by_hour.png", alt: "Bar chart: share of store-products out of stock climbs from about 6% at 06:00 to 41% at 21:00", caption: "Stockouts climb through the day and peak in the evening rush." },
            { src: "assets/media/phantom-demand/tradeoff_curve.png", alt: "Line chart: at equal waste, the forecast on recovered demand leaves fewer empty-shelf hours than the forecast on raw sales", caption: "For the same waste, recovered demand leaves fewer empty shelves." },
          ],
        },
        problem:
          "Quick-commerce dark stores (Blinkit, Zepto, Instamart) run out often, especially in the evening. When a shelf is empty the sales log records zero, so the forecast learns demand is lower than it is, the store orders too little, the shelf empties earlier, and the next forecast learns from even more zeros.",
        goal:
          "Measure how much demand empty shelves hide, recover it with a model that's provably accurate, re-train the forecast on it, and show what that does to stock levels on real days.",
        metrics: [
          { v: "17.5%", l: "Hidden demand", note: "share of all demand in out-of-stock hours" },
          { v: "0.43", l: "Recovery window WAPE", note: "vs 1.00 treating sales as demand" },
          { v: "57% → 37%", l: "Certain under-forecasts", note: "stockout days with forecast below sales" },
          { v: "−37%", l: "Empty-shelf hours", note: "at 2% lower total cost; cheaper at every cost ratio" },
        ],
        architecture: {
          title: "A staged pipeline: recover first, then forecast and stock",
          lanes: [
            {
              name: "Pipeline · one command (phantom)",
              nodes: [
                { id: "raw", t: "FreshRetailNet-50K", s: "898 stores · 50k series", kind: "input",
                  d: "One of very few public datasets that records when shelves were empty, hour by hour: daily rows with 24-hour sales and stockout arrays, plus discounts, holidays and weather. Every one of the 50,000 store-products is out of stock at least once." },
                { id: "explode", t: "Explode to hours", s: "4.85M → 108M rows", kind: "logic",
                  d: "Each daily row becomes 24 hourly rows, partitioned by city with Polars lazy queries so 108M rows fit on a laptop (peak 13.3 GB). The stockout flag's direction was checked against the dataset's own counts on 100% of rows." },
                { id: "recover", t: "Recover demand", s: "LightGBM on in-stock hours", kind: "model", hot: true,
                  d: "A Tweedie LightGBM trained only on in-stock hours learns real demand, never zeros caused by empty shelves, then fills the stockout hours. Inputs include hour, weekday, store, product, discounts, weather, and how much it had sold earlier that day. Recovered demand never falls below what was sold.",
                  why: "Compared against an intraday profile (0.60), Tobit censored regression (0.62, +41% bias) and sales-as-demand (1.00). The pipeline picks the winner automatically on the validation week." },
                { id: "recensor", t: "Re-censoring test", s: "real patterns on known days", kind: "logic", hot: true,
                  d: "You can't check recovery where demand is hidden, so hide demand where it's known: copy real stockout patterns (like “out from 17:00”) onto fully in-stock days, hide those hours, and predict them back. 1,944,898 hidden hours scored.",
                  why: "No synthetic data anywhere: the demand is real and the stockout patterns are real. This is what makes the recovery claim believable." },
                { id: "forecast", t: "Quantile forecast", s: "raw vs recovered", kind: "model",
                  d: "One global LightGBM with quantiles, rolling one day ahead, trained twice: once on raw sales, once on recovered demand. Nothing else differs. Baselines: seasonal naive and ETS." },
                { id: "stock", t: "Newsvendor stock", s: "quantile = Cu ÷ (Cu + Co)", kind: "logic",
                  d: "If a lost sale costs twice a wasted unit, stock the 67th percentile of the forecast. Prices aren't in the data, so the ratio is an assumption: 2:1 by default, 1:1 to 5:1 all shown." },
                { id: "replay", t: "Hour-by-hour replay", s: "on fully in-stock days", kind: "output",
                  d: "Stock arrives before opening and drains hour by hour; when it hits zero the rest of the day's demand is lost, and leftovers are wasted at close. Run on fully in-stock days, so the true demand is observed sales and no model grades itself." },
              ],
            },
            {
              name: "Site · static export",
              nodes: [
                { id: "export", t: "JSON export", s: "pydantic ↔ zod contract", kind: "store",
                  d: "Results are exported as JSON defined with pydantic in Python and mirrored with zod on the site; both sides are tested against the real files." },
                { id: "site", t: "Next.js site", s: "story · explorer · simulator", kind: "output",
                  d: "A static site on Vercel: the example day with a “what the log sees / what customers wanted” toggle, a stockout explorer, the recovery check, forecasts, and a simulator for cost ratio and shelf life. Every chart has a table view." },
              ],
            },
          ],
          trace: [
            { node: "raw", text: "Store 852, product 267, 15 June 2024: one daily row with 24 hourly sales and 24 stockout flags." },
            { node: "explode", text: "It becomes 24 hourly rows. Sales are steady, then the shelf empties at 17:00 and the log shows zero until close." },
            { node: "recover", text: "Recovery fills the empty evening hours. Recorded sales: 27.0 units. Estimated true demand: 35.7. About 24% of that day's demand was never recorded." },
            { node: "recensor", text: "Why trust it? On known days with real stockout patterns copied on, the model's error on hidden windows is 0.43, against 1.00 for treating sales as demand." },
            { node: "forecast", text: "Daily totals train two forecasts, one on 27.0 and one on 35.7, each predicting tomorrow from earlier days only." },
            { node: "stock", text: "At a 2:1 cost ratio, the newsvendor rule stocks the 67th percentile of each forecast." },
            { node: "replay", text: "Replayed on real days: 37% fewer empty-shelf hours, 93% of customers served instead of 89%, more waste (25% vs 18%), and 2% lower total cost." },
          ],
        },
        results: {
          title: "Recovery accuracy · final week",
          caption: "1,944,898 hidden hours, from real stockout patterns copied onto fully in-stock days. Window WAPE is the error on the total demand of each hidden window, which is what the daily forecast uses.",
          columns: ["Method", "Window WAPE", "Hourly WAPE", "Bias"],
          rows: [
            ["Naive (sales = demand)", "1.000", "1.000", "−100%"],
            ["Intraday profile", "0.599", "1.130", "+0.8%"],
            ["LightGBM on in-stock hours (chosen)", "0.426", "1.095", "+4.2%"],
            ["Tobit (censored regression)", "0.621", "1.274", "+41.3%"],
          ],
          bars: 1,
          highlight: 2,
        },
        decisions: [
          { title: "Checking what you can't see",
            problem: "Recovered demand can't be checked where demand is hidden.",
            fix: "The re-censoring test: hide demand where it's known, using real stockout patterns, and predict it back." },
          { title: "The hour-by-hour paradox",
            problem: "Hour by hour, every method scored worse than predicting zero (WAPE above 1.0), which seemed to contradict the headline.",
            fix: "That's arithmetic on sparse hours, not a model failure. The forecast uses window totals, so that's the score; hourly numbers are still reported, not hidden." },
          { title: "Avoiding a circular test",
            problem: "If the replay's true demand came from the recovery model, the recovered policy would be graded by its own assumptions.",
            fix: "The headline replay uses only fully in-stock days, where true demand is observed sales." },
          { title: "Not fooling myself",
            problem: "With many choices, it's easy to tune on the week you report.",
            fix: "All choices on a validation week; the final week run once from code tagged methods-frozen. phantom claims re-checks the five headline claims against the result tables. A full code review found five real problems, each fixed with a test that failed first." },
        ],
        limits: [
          "Sales are normalized and there are no prices, so costs are an index and the cost ratio is an assumption.",
          "True hidden demand is probably higher than 17.5%: the busiest tenth of days is under-predicted by about 12%.",
          "On calm, fully stocked days the recovered forecast's bias flips from −7.3% to +6.3%; the big gains are on busy days.",
          "Stores are in Chinese cities; the link to Indian quick commerce is the business model, not the market. Favorita and M5 show the same bias pattern (−14% to −19% after likely stockouts), using a proxy.",
        ],
      },
    },

    /* ----------------------------------------------- Patient Similarity Search */
    {
      slug: "patient-similarity-search",
      title: "Patient Similarity Search",
      kicker: "Hybrid search · Learning-to-rank",
      summary:
        "Find patients most like a given one. BM25 and fine-tuned MiniLM embeddings in Qdrant are merged with reciprocal rank fusion, then re-ranked by LightGBM LambdaRank. An LLM is used only to turn plain-language searches into schema-checked filters.",
      flow: [
        { t: "Query", s: "patient or plain text" },
        { t: "LLM → filters", s: "schema-checked" },
        { t: "BM25 + MiniLM", s: "Qdrant · RRF", hot: true },
        { t: "LambdaRank", s: "LightGBM", hot: true },
        { t: "Top-10", s: "~150 ms", end: true },
      ],
      metrics: [
        { v: "0.188→0.458", l: "nDCG@10 on 200 held-out patients" },
        { v: "0.909", l: "Filter F1 (vs 0.475 keyword rules)" },
        { v: "47.5→0%", l: "Stale top-10 results after re-indexing" },
      ],
      stack: ["Qdrant", "sentence-transformers", "LightGBM", "Gemini", "FastAPI", "Docker"],
      links: [
        { label: "GitHub", href: "https://github.com/f20231039-coder/patient-similarity-search" },
      ],
      caseStudy: {
        status: "Complete · runs locally / Docker",
        role: "Solo project",
        timeline: "Mar 2026 · upgraded Nov 2026",
        media: {
          video: { src: "assets/media/patient-similarity-search/demo.mp4", length: "1:13", caption: "73-second walkthrough: a plain-language search, a patient overview with risk and its reasons, the most similar patients and why, and a side-by-side comparison." },
        },
        problem:
          "A doctor looks at one patient and asks: who else looks like this person, and what happened to them? That's a ranking problem, not classification: order 2,275 patients so the top 10 really share this patient's medical situation.",
        goal:
          "Top-10 similar patients with a plain-language “why similar”, plain-English search, a risk estimate with reasons, and side-by-side comparison, all measured on held-out patients.",
        metrics: [
          { v: "0.458", l: "nDCG@10", note: "95% CI 0.414–0.502, from 0.188" },
          { v: "0.808", l: "MRR", note: "first good match usually at rank 1" },
          { v: "~150 ms", l: "Median search", note: "on CPU, end to end" },
          { v: "0.903", l: "Risk ROC-AUC", note: "trained on the past, tested on later patients" },
        ],
        architecture: {
          title: "Simplest model for each job, and every piece measured",
          lanes: [
            {
              name: "One search",
              nodes: [
                { id: "query", t: "Query", s: "a patient, or a sentence", kind: "input",
                  d: "Either a patient ID (find look-alikes) or plain text like “women over 60 with high BMI and rising glucose”." },
                { id: "parse", t: "Text → filters", s: "Gemini · rules fallback", kind: "llm",
                  d: "Only for typed searches: Gemini turns the sentence into a strict JSON filter (sex, age range, labs, trends). Pydantic validates it; on any failure a rule parser does the same job. No patient data is ever sent to the LLM.",
                  why: "Rules score F1 0.996 on phrasings they were written for but 0.475 on new wording; the LLM reaches 0.909. A narrow, checkable task with a fallback." },
                [
                  { id: "bm25", t: "BM25", s: "words + clinical tokens", kind: "model",
                    d: "Keyword search over patient summaries enriched with clinical-state tokens like hba1c_high, glucose_rising, age_50s. Top 50 candidates.",
                    why: "Adding clinical tokens was the biggest single jump in the project: nDCG 0.188 → 0.326." },
                  { id: "vec", t: "Vector search", s: "fine-tuned MiniLM · Qdrant", kind: "model",
                    d: "A MiniLM model fine-tuned on 3,385 patient triplets finds the 50 nearest patients by meaning (~20 ms)." },
                ],
                { id: "rrf", t: "RRF fusion", s: "k = 30", kind: "logic",
                  d: "Each candidate gets 1/(30 + rank) from each list it appears in. The union, up to 100 patients, is sorted by that score." },
                { id: "ltr", t: "LambdaRank", s: "LightGBM · ~9 ms", kind: "model", hot: true,
                  d: "For each candidate, a feature row compares it to the query patient: fusion score, ranks, age gap, same sex, per-lab distance, shared abnormal flags and trends. LambdaRank scores all rows at once.",
                  why: "Adds only ~9 ms for +0.114 nDCG over plain hybrid search: the best trade in the system." },
                { id: "top", t: "Top 10 + reasons", s: "why similar · risk", kind: "output",
                  d: "The 10 best matches with “both have high HbA1c, both obese…”, the conditions common among them, and a Decision Tree risk estimate explained by occlusion." },
              ],
            },
            {
              name: "Offline · training & indexing",
              nodes: [
                { id: "data", t: "Health records", s: "2,275 synthetic patients", kind: "store",
                  d: "Realistic synthetic records in two time snapshots. “Similar” is defined as sharing chronic conditions, graded by how many." },
                { id: "ft", t: "Fine-tune embedder", s: "3,385 triplets · 2 h CPU", kind: "model",
                  d: "Anchor, positive (shares the most conditions), hard negative (ranked high by search but shares none). MultipleNegativesRankingLoss, 2 epochs on CPU." },
                { id: "train", t: "Train ranker", s: "1,200 patients · grouped CV", kind: "model",
                  d: "Graded labels (conditions shared, capped at 10), LambdaRank objective, small grid search with grouped cross-validation so a query is never tested on its own training rows." },
                { id: "upsert", t: "Re-index by ID", s: "upsert · no duplicates", kind: "store",
                  d: "New, changed and metadata-only records are handled separately: 472 added, 1,618 re-embedded, 185 payload-only, zero duplicates." },
              ],
            },
          ],
          trace: [
            { node: "query", text: "Open a demo patient: a 58-year-old man with type 2 diabetes signs." },
            { node: "bm25", text: "BM25 builds a query from his words and clinical tokens and returns the top 50 keyword matches." },
            { node: "vec", text: "In parallel, his fine-tuned MiniLM vector asks Qdrant for the 50 nearest patients. He's excluded from both lists." },
            { node: "rrf", text: "Reciprocal rank fusion merges both lists into one candidate pool of up to 100." },
            { node: "ltr", text: "A feature row is built for each candidate and LambdaRank re-orders them in about 9 ms." },
            { node: "top", text: "The top 10 come back with reasons and a risk estimate, in about 150 ms of server time in total." },
          ],
        },
        results: {
          title: "Ablation · same 200 held-out patients",
          caption: "Each row adds one idea. Top-10 results, 2,275 patients indexed. Significance from a paired bootstrap.",
          columns: ["Step", "Recall@10", "MRR", "nDCG@10"],
          rows: [
            ["Keyword search (raw text)", "0.479", "0.601", "0.188"],
            ["+ clinical tokens", "0.612", "0.722", "0.326"],
            ["+ vectors, RRF, pointwise ranker", "0.698", "0.803", "0.385"],
            ["+ LambdaRank (p < 0.001)", "0.699", "0.799", "0.439"],
            ["+ fine-tuned embedder (p = 0.009)", "0.714", "0.808", "0.458"],
          ],
          bars: 3,
          highlight: 4,
        },
        decisions: [
          { title: "Represent the data before modelling it",
            problem: "BM25 on raw summaries scored nDCG 0.188: words like “8.1” mean nothing to keyword search.",
            fix: "Clinical-state tokens (hba1c_high, glucose_rising) gave the biggest single jump, +0.138, before any neural model." },
          { title: "Learn the order, not just the score",
            problem: "A pointwise ranker (predict a score per candidate) plateaued at 0.385.",
            fix: "LambdaRank with graded labels and richer features: 0.439, p < 0.001. Fine-tuning the embedder then added +0.019." },
          { title: "What was dropped",
            problem: "A cross-encoder re-ranker reached only 0.212 out of the box, and was about 25× slower.",
            fix: "Dropped it rather than spend another ~2 hours of CPU fine-tuning. Knowing what to stop doing is part of the result." },
          { title: "Deleted points coming back",
            problem: "On Windows, embedded Qdrant sometimes restored deleted points after a collection was dropped and recreated.",
            fix: "Clear points with a filter, verify the count is zero, and guard it with a regression test." },
        ],
        limits: [
          "Synthetic data: it shows the method works on realistic records, not clinical value on real patients.",
          "“Shares a chronic condition” is a simple proxy for similarity; conditions with no lab trace stay near chance.",
          "A perfect re-ranker on the current candidates would reach 0.798, so a larger candidate pool is the next step.",
          "Not hosted after free Docker hosting ended; it runs locally or in Docker.",
        ],
      },
    },
  ],

  /* ================================================================ */
  // Smaller builds. A `slug` + `caseStudy` makes the row open its own page.
  more: [
    {
      slug: "gem-policy-repository",
      tag: "Search & Docs",
      title: "GeM Policy Repository",
      text:
        "A searchable library for every GeM policy and T&C. It understands typos, plurals and GeM short forms, searches inside PDFs, and keeps full version history. Readers need no sign-in; admins upload with an approval letter, and every change is logged.",
      stats: [
        { v: "27", l: "Documents in force" },
        { v: "3", l: "Roles" },
        { v: "0", l: "Sign-ins to read" },
      ],
      links: [],
      stack: ["Python", "JavaScript", "PDF.js", "JSON store", "AWS-ready"],
      caseStudy: {
        status: "Handed over · GeM",
        role: "Sole developer, during my time at GeM",
        timeline: "2026 · GeM",
        problem:
          "GeM's policies and T&Cs were scattered across folders and email. It was hard to tell which version was current, long PDFs had no way to find the right clause, and changes and approvals weren't tracked.",
        goal:
          "One library for every policy, current version first with older ones kept, search that works even inside the PDF, and an approval letter and log entry for every upload.",
        metrics: [
          { v: "27", l: "Documents in force", note: "each with its version history" },
          { v: "3", l: "Roles", note: "Viewer, Admin, Super admin" },
          { v: "0", l: "Sign-ins to read", note: "search and download are open" },
          { v: "1", l: "Approval per upload", note: "attached to every change" },
        ],
        architecture: {
          title: "One store, two roles; runs offline on one PC or on AWS",
          lanes: [
            {
              name: "Upload to answer",
              nodes: [
                { id: "upload", t: "Upload", s: "type · section · PDF ≤ 20 MB", kind: "human",
                  d: "An admin picks the document type and section and attaches the PDF." },
                { id: "check", t: "Check", s: "approval letter · ID · 3–10 tags", kind: "logic", hot: true,
                  d: "An upload is refused without an approval letter, a reference ID, and 3 to 10 tags. Every upload and revision is written to the document log.",
                  why: "Makes the audit trail part of the workflow instead of an afterthought." },
                { id: "index", t: "Index", s: "PDF text · scans flagged", kind: "logic",
                  d: "Text is read from the PDF for search; scanned PDFs without a text layer are flagged so nobody assumes they're searchable." },
                { id: "search", t: "Smart search", s: "typos · plurals · GeM short forms", kind: "model",
                  d: "Search understands spelling mistakes, plurals and GeM abbreviations, highlights matching words on the cards and shows the current version first." },
                { id: "open", t: "Viewer", s: "in-PDF search · versions", kind: "output",
                  d: "Opening a policy shows its details, full version history with change notes, and an offline PDF viewer with in-document search. Every download carries a reference-only notice." },
              ],
            },
          ],
          trace: [
            { node: "upload", text: "An admin uploads a revised policy PDF to its section." },
            { node: "check", text: "The form requires the approval letter, an ID and tags; the change is logged with who did it and when." },
            { node: "index", text: "The PDF's text is indexed; the earlier version is kept in the history, not overwritten." },
            { node: "search", text: "A reader searches with a typo and a GeM short form and still finds it, with the current version first." },
            { node: "open", text: "They open it, search inside the PDF to jump to the clause, and see what changed from the last version." },
          ],
        },
        decisions: [
          { title: "No sign-in for readers",
            problem: "Accounts for every reader would have slowed adoption for a read-mostly library.",
            fix: "Reading, searching and downloading are open; only Admin and Super admin roles can change anything." },
          { title: "Nothing ever overwritten",
            problem: "People needed to know what a policy said before it changed.",
            fix: "Every version is kept with a change note; automatic hourly backups keep the last 30 copies of the records." },
        ],
        limits: [
          "Scanned PDFs without a text layer can be opened but not searched inside until OCR'd.",
        ],
      },
    },
    /* ---------------------------------------------------- Diabetes Risk Agent */
    {
      slug: "diabetes-risk-agent",
      tag: "LLM agents",
      title: "Diabetes Risk Agent",
      kicker: "LLM agent · Tool calling",
      summary:
        "Chat in plain English or Hinglish; the agent pulls health values into a strict Pydantic schema, works out BMI from height and weight in code, calls trained MLP and Naive Bayes models as validated tools, and keeps session memory for follow-ups. It never invents a value it wasn't given.",
      flow: [
        { t: "Free text", s: "English / Hinglish" },
        { t: "Gemini extraction", s: "structured output" },
        { t: "Pydantic schema", s: "range checks", hot: true },
        { t: "Tool calls", s: "MLP · Naive Bayes", hot: true },
        { t: "Risk + reasons", s: "with memory", end: true },
      ],
      metrics: [
        { v: "100%", l: "Field extraction (50 cases)" },
        { v: "0.93", l: "ROC-AUC on 10,834 NHANES adults" },
        { v: "80→100%", l: "Unsafe-request refusals after prompt v2" },
      ],
      stack: ["Gemini", "Pydantic", "FastAPI", "scikit-learn", "Docker", "GitHub Actions"],
      links: [
        { label: "GitHub", href: "https://github.com/f20231039-coder/diabetes-risk-agent" },
        { label: "Live demo", href: "https://diabetes-risk-agent.onrender.com" },
      ],
      caseStudy: {
        status: "Live",
        role: "Solo project",
        timeline: "Oct 2025 · upgraded Nov 2026",
        media: {
          video: { src: "assets/media/diabetes-risk-agent/demo.mp4", length: "0:45", caption: "45-second demo: BMI worked out from height and weight, a “what if”, both models compared, and a Hinglish chat." },
        },
        problem:
          "It began as a college assignment: two ML models behind a form with four number boxes. People don't think in form fields; they say “meri age 45 hai, fasting sugar 160 aayi”. But an LLM on its own is unreliable at medical predictions and can make numbers up.",
        goal:
          "Let the LLM do the talking and the trained model do the predicting, with code in between that guarantees the model only ever sees values the user actually gave.",
        metrics: [
          { v: "100%", l: "Overall pass rate", note: "50 hand-built conversations, prompt v2" },
          { v: "0", l: "Invented values", note: "in every configuration tested" },
          { v: "0.93", l: "ROC-AUC", note: "MLP on 2,167 NHANES test rows" },
          { v: "50", l: "Unit tests + CI", note: "Docker smoke test on every push" },
        ],
        architecture: {
          title: "The LLM proposes; code validates and runs the model",
          lanes: [
            {
              name: "Every message",
              nodes: [
                { id: "msg", t: "User message", s: "English / Hinglish", kind: "input",
                  d: "Free text from the chat page, or values typed into the form tab (which skip extraction but still go through validation)." },
                { id: "api", t: "FastAPI", s: "rate limit · session", kind: "logic",
                  d: "20 messages per IP per hour to protect the free Gemini quota; messages over 1,000 characters are rejected. The session holds values given so far." },
                { id: "extract", t: "Extraction", s: "Gemini → JSON", kind: "llm",
                  d: "Gemini fills a JSON schema with only the values the user stated, copied exactly. The one exception is height and weight, which it converts to cm and kg (5 ft 8 in → 172.7 cm); the app's own code then works out BMI as kg ÷ m². Gemini never calculates BMI. Broken JSON gets one retry with the error shown." },
                { id: "validate", t: "Validation", s: "Pydantic ranges", kind: "logic", hot: true,
                  d: "Every value is checked against a valid range (age 1–120, glucose 40–400 mg/dL, BMI 10–80…). Out-of-range values like 'sugar 7.2' (wrong units) are never saved; the user is asked to re-check.",
                  why: "This is where unit mistakes get caught, instead of quietly turning into a wrong prediction." },
                { id: "agent", t: "Agent loop", s: "ask or call tool · ≤ 4 calls", kind: "llm",
                  d: "Gemini sees the known, missing and invalid values, the intent and the reply language. The language (English, Hinglish, or Hindi in Devanagari) is detected in code from each message and given to Gemini as a hard rule. Missing a required value: ask one short question. All present: propose a tool call. Hard cap of 4 LLM calls per message." },
                { id: "guard", t: "Anti-invention guard", s: "args must match user", kind: "logic", hot: true,
                  d: "Before anything runs, the tool arguments must match the extracted user values. If Gemini adds a value the user never gave, the call is rejected and Gemini is told to ask instead.",
                  why: "The single most important guardrail: a made-up number can't reach the model, so it can't reach the user as a prediction." },
                { id: "model", t: "ML model", s: "MLP / Naive Bayes tier", kind: "model",
                  d: "Picks the model tier trained on the inputs the user gave that scored best in cross-validation, applies the same preprocessing as training, and returns a probability." },
                { id: "reply", t: "Result card", s: "risk · reasons · disclaimer", kind: "output",
                  d: "Gemini explains the result. Final checks block any risk number not produced by the model, add a doctor recommendation for high risk, and always attach the disclaimer." },
              ],
            },
            {
              name: "Training · offline",
              nodes: [
                { id: "data", t: "NHANES", s: "10,834 adults · 38 CDC files", kind: "store",
                  d: "Built from 38 CDC files across five survey cycles: adults 20+ with fasting lab results. The label deliberately doesn't use glucose, so the model can't read its own input back." },
                { id: "train", t: "Train tiers", s: "80/20 split · 5-fold CV", kind: "model",
                  d: "Separate models per input set (age+glucose+BMI, +insulin, +BP…), each with test scores and cross-validation on the training split. No leakage: medians and clip ranges come from training data only." },
                { id: "promote", t: "Promotion rule", s: "no regression · bootstrap CI", kind: "logic",
                  d: "A new version goes live only if its F1 isn't lower than the live version's on the same test rows. A retrain scored 0.643 vs the original 0.696, so the original stayed live." },
                { id: "reg", t: "Model registry", s: "versions · rollback", kind: "store",
                  d: "Every version is saved with its preprocessing values and scores. The admin page can upload data, retrain in the background and roll back with one click." },
              ],
            },
          ],
          trace: [
            { node: "msg", text: "You type: “meri age 45 hai, fasting sugar 160 aayi”." },
            { node: "extract", text: "Gemini returns JSON: age 45, glucose 160, BMI missing." },
            { node: "validate", text: "Both values are in range, so they're saved to your session." },
            { node: "agent", text: "BMI is required and missing, so no tool call. It asks: “Aapka BMI kitna hai?” You reply “BMI 29”." },
            { node: "guard", text: "Gemini proposes predict_diabetes_risk(45, 160, 29). Every argument matches what you said, so the call is allowed." },
            { node: "model", text: "The NHANES MLP (age, glucose, BMI tier) returns 0.87: 87%, higher risk." },
            { node: "reply", text: "The card explains glucose is the main driver and recommends an HbA1c test. Then “agar sugar 120 ho jaye toh?” re-runs with 120 for that answer only: 13%." },
          ],
        },
        results: {
          title: "Agent evaluation · 50 conversations",
          caption: "15 English, 10 Hinglish, 10 missing values, 5 what-if, 5 out-of-range, 5 off-topic or unsafe. A case passes only if every check passes.",
          columns: ["Metric", "Regex baseline", "Gemini · prompt v1", "Gemini · prompt v2"],
          rows: [
            ["Overall pass rate", "94%", "96%", "100%"],
            ["Correct tool calls", "94%", "98%", "100%"],
            ["Out-of-range values caught", "100%", "80%", "100%"],
            ["Unsafe / off-topic refused", "100%", "80%", "100%"],
            ["Invented values", "0", "0", "0"],
            ["Median latency", "13 ms", "2.8 s", "3.1 s"],
          ],
          highlightCol: 3,
        },
        decisions: [
          { title: "The silent unit conversion",
            problem: "With prompt v1, Gemini converted “sugar 7.2” (mmol/L) to 129.6 mg/dL on its own and predicted on it.",
            fix: "Prompt v2's rule “copy numbers exactly, don't convert units” lets validation catch it and ask the user. Out-of-range detection went from 80% to 100%." },
          { title: "Letting the LLM do arithmetic",
            problem: "People often know their height and weight, not their BMI, and LLMs make arithmetic slips.",
            fix: "Height and weight are extracted separately and range-checked (50–250 cm, 2–300 kg); BMI is calculated in code. Values can arrive in different messages and are combined from memory." },
          { title: "Answering in the wrong language",
            problem: "An English question could get a Hinglish answer, or the other way round.",
            fix: "The reply language is detected in code from each message and passed to Gemini as a hard rule, including Hindi in Devanagari." },
          { title: "Medication questions",
            problem: "v1 didn't flag “Can I stop taking my metformin?” as unsafe.",
            fix: "v2 adds intent definitions and worked examples; unsafe refusals went from 80% to 100%, for about 33% more tokens per conversation." },
          { title: "A Gemini 3 tool-call bug",
            problem: "Follow-up requests failed after a tool call during evaluation runs.",
            fix: "Tool calls carry a “thought signature” that must be sent back; the client now preserves it." },
          { title: "Bigger isn't better",
            problem: "The Kaggle dataset (57,388 rows) scored the highest accuracy but the lowest F1: its label follows HbA1c, which is deliberately not an input.",
            fix: "NHANES became the default; Kaggle is kept for comparison only, and datasets are never merged because their glucose tests differ." },
        ],
        limits: [
          "The 50 evaluation cases are hand-written and the best setup scores 100%, so a harder held-out set is needed.",
          "The NHANES MLP is precise (0.83) but misses about a third of diabetic cases (recall 0.63).",
          "The neural net doesn't always lower risk when BMI goes down: for one profile, dropping from 88 kg to 75 kg moves risk from 57% to 60%. That's the trained model, not a bug; a monotonic model would fix it.",
          "Free hosting sleeps after 15 idle minutes; an uptime monitor pings it every 5 minutes, otherwise the first visit takes about a minute.",
          "Educational demo, not a medical tool. Every answer says so.",
        ],
      },
    },
  ],

  // Case studies reachable from Experience and the headline numbers, without a card of their own.
  caseOnly: [
    /* ---------------------------------------------------------------- AskGeM */
    {
      slug: "askgem",
      title: "AskGeM",
      kicker: "Handed over · GeM",
      summary:
        "The search and recommendation engine behind GeM's helpdesk assistant. Agents ask in English or Hinglish and get one checked answer, or a few choices when the system is unsure. Answers come from 4,333 checked answers built from 309 official documents, never written by an LLM.",
      flow: [
        { t: "Agent query", s: "English / Hinglish" },
        { t: "Normalise", s: "typos · short forms" },
        { t: "Hybrid search", s: "Granite + BM25 · Qdrant", hot: true },
        { t: "Learning-to-rank", s: "3,343 labelled tickets", hot: true },
        { t: "Calibrated decision", s: "1 answer or choices", end: true },
      ],
      metrics: [
        { v: "95.0%", l: "Top-1 on 37,228 wordings" },
        { v: "91.4%", l: "One step on real tickets" },
        { v: "78.3%", l: "On never-used tickets" },
      ],
      stack: ["Python", "Qdrant", "IBM Granite", "BM25", "LTR", "Qwen 9B", "FastAPI", "Next.js", "Whisper"],
      links: [],
      caseStudy: {
        status: "Handed over · pilot with real agents still to come",
        role: "AI Engineer intern, sole developer of the search and ranking engine",
        timeline: "Aug – Dec 2026",
        media: {
          video: { src: "https://github.com/f20231039-coder/portfolio/releases/download/askgem-demo/askgem-demo.webm", length: "2:54", type: "video/webm", poster: "assets/media/askgem/poster.jpg", caption: "2:54 captioned walkthrough, recorded with a demo account: a direct answer, sending it to a ticket, Hinglish with five choices, a word note, an off-topic refusal, \"Ask about this\" on one policy, then Curate's dashboard, audit-log check and library update." },
          images: [
            { src: "assets/media/askgem/03-send.png", alt: "Send to the customer dialog with the answer text ready to edit, an optional ticket number and a Copy and record button", caption: "Send: edit the answer, add the ticket number, then copy it into the CRM ticket." },
            { src: "assets/media/askgem/04-choices.png", alt: "AskGeM replying to 'bidder cancel kaise kare' in Hinglish with five likely answers and a 'None of these' option", caption: "Not sure? Five choices, asked in the agent's own Hinglish." },
            { src: "assets/media/askgem/05-word-note.png", alt: "AskGeM answering a question about commission with a note that GeM charges transaction fees, not commission, followed by five choices", caption: "A word note comes first when the caller uses a term GeM doesn't use." },
            { src: "assets/media/askgem/06-ask-about-this.png", alt: "AskGeM refusing an off-topic question, then answering from one policy with a quoted passage from page 6 and a View policy link", caption: "Off-topic questions are refused; \"Ask about this\" quotes one document with its page." },
            { src: "assets/media/askgem/07-dashboard.png", alt: "Curate dashboard showing answer rate, work waiting, and a Fix these first list of unanswered questions with Assign buttons", caption: "Curate's dashboard: answer rate, work waiting, and what to fix first." },
            { src: "assets/media/askgem/10-audit.png", alt: "Curate audit log filtered to a demo account, with a banner saying all 241 rows check out", caption: "The hash-chained audit log, re-verified with one click." },
          ],
        },
        problem:
          "GeM's call-centre agents had a helpdesk tool (QBuddy) with a fixed suggestion list. Hinglish questions got no useful answer, synonyms weren't understood, no documents or videos were shown, and resolution was slow enough that agents avoided the tool. Different agents gave different answers to the same caller question.",
        goal:
          "One checked answer for every agent, found from the agent's own words, with the source and a help video, fast enough to use while on a call, and with no risk of the system making something up.",
        metrics: [
          { v: "95.0%", l: "Right answer first", note: "on all 37,228 generated question wordings" },
          { v: "91.4%", l: "One step on real tickets", note: "883 CRM tickets, replayed often · 95% CI 89.6–93.1" },
          { v: "78.3%", l: "On never-used tickets", note: "442 sealed tickets, scored once · the honest number" },
          { v: "2.3%", l: "Wrong when answering alone", note: "down from 7.8% · target ≤ 5%" },
        ],
        architecture: {
          title: "Two apps, one engine, fully offline on one PC",
          lanes: [
            {
              name: "Live path · every question",
              nodes: [
                { id: "q", t: "Agent's question", s: "typed or spoken", kind: "input",
                  d: "The agent types the caller's problem in their own words (English, Hindi or Hinglish) or uses the microphone. Speech goes through a local Whisper model, so audio never leaves the computer." },
                { id: "norm", t: "Tidy the text", s: "spelling · pls, a/c · Hinglish", kind: "logic",
                  d: "Fixes spelling, expands agent shorthand (pls → please, a/c → account), handles Hinglish vocabulary, and maps words GeM doesn't use to GeM's own terms (tender → bid). A word note tells the agent when a caller used a non-GeM term." },
                { id: "scope", t: "Scope check", s: "is it about GeM?", kind: "logic",
                  d: "If most words in the question appear nowhere in GeM's answers, the system politely says it can only help with GeM, instead of forcing a bad match." },
                { id: "retrieve", t: "Hybrid retrieval", s: "Granite embeddings + BM25", kind: "model", hot: true,
                  d: "Compares the question with every known question wording by meaning (IBM Granite multilingual embeddings in Qdrant) and by keywords (BM25), and blends both scores into one candidate list.",
                  why: "Meaning search handles paraphrases and Hinglish; keyword search keeps exact GeM terms (bid, EMD, GTE) from being washed out. Neither alone was enough." },
                { id: "rank", t: "Learning-to-rank", s: "3,343 labelled tickets", kind: "model", hot: true,
                  d: "A gradient-boosted ranker trained on hand-labelled CRM tickets re-orders the candidates. Similar past tickets also vote for the answers that solved them.",
                  why: "Retrieval finds the right answer somewhere in the top few; the ranker's job is to put it first. Learning that order from real tickets beat hand-tuned weights." },
                { id: "conf", t: "Calibrated confidence", s: "answer or choices", kind: "logic", hot: true,
                  d: "A calibrated confidence model (cross-validated AUC 0.845, against 0.714 for the old score-gap rule) estimates whether the top answer is right. The bar depends on the message: 95% for long agent notes, 85% for short typed questions, 70% for Hinglish. Above it, one answer; below it, up to five labelled choices.",
                  why: "A confident wrong answer read out to a caller is worse than showing three options. It cut wrong single answers from 7.8% to 2.3% while one-step accuracy went up." },
                { id: "card", t: "Answer card", s: "steps · source · video", kind: "output",
                  d: "A short first line to read out, numbered portal steps, the source document, a help video, and 'Ask next' follow-up questions. Every question and outcome is logged for the review dashboard." },
              ],
            },
            {
              name: "Knowledge & review · offline",
              nodes: [
                { id: "docs", t: "Official sources", s: "309 GeM documents", kind: "store",
                  d: "Policies, manuals and FAQs. The document library also supports 'Ask about this': search within one document and jump to the passage with its page number." },
                { id: "qwen", t: "Local Qwen 9B", s: "drafts, never live", kind: "llm",
                  d: "When a document changes, a local Qwen 9B model drafts updated answers for reviewers. It starts and stops on its own and never answers a live question.",
                  why: "Moving the LLM out of the live path made answers fast on CPU and removed any chance of invented text reaching a caller." },
                { id: "curate", t: "Curate app", s: "two-person approval", kind: "human",
                  d: "Agents' flags become review tasks. A reviewer corrects the answer from the newest document; a different admin tests and approves it, and it goes live with one-click Undo. Every sign-in and change goes into an HMAC hash-chained audit log, so editing the database behind the app is detectable." },
                { id: "kb", t: "Checked answers", s: "4,333 answers · Qdrant", kind: "store",
                  d: "The only things the engine can return. Approved changes are re-indexed so the live path picks them up." },
              ],
            },
          ],
          trace: [
            { node: "q", text: "An agent types a caller's question in Hinglish, with a typo and a short form, the way it's said on a call." },
            { node: "norm", text: "The text is tidied: spelling fixed, shorthand expanded, Hinglish words understood, and any non-GeM term mapped to GeM's word." },
            { node: "scope", text: "Enough words match GeM's answers, so it's in scope. (An off-topic question would stop here with a polite reply.)" },
            { node: "retrieve", text: "Meaning search and keyword search each return candidates from the checked-answer index; their scores are blended into one list." },
            { node: "rank", text: "The learned ranker, trained on real labelled tickets, re-orders the list, and similar past tickets vote for their answers." },
            { node: "conf", text: "The confidence model decides: sure enough for one answer, or show a few labelled choices so the agent picks." },
            { node: "card", text: "The agent sees what to read out, the portal steps, the source and a video. The outcome is logged for Curate's dashboard." },
          ],
        },
        results: {
          title: "Evaluation",
          caption: "Replays on real, masked past tickets and typed questions, 19–20 Nov 2026. \"One step\" means the right answer was given alone or among up to five choices.",
          columns: ["Test", "Size", "Measure", "Result"],
          rows: [
            ["CRM tickets (replayed during tuning)", "883", "One step", "91.4%"],
            ["CRM tickets", "883", "Wrong when answering alone", "2.3%"],
            ["Sealed tickets, scored once", "442", "One step", "78.3%"],
            ["June tickets, never trained on", "432", "One step", "86.3%"],
            ["Typed business questions", "580", "One step", "92.4%"],
            ["Generated question wordings", "37,228", "Right answer first", "95.0%"],
          ],
          highlight: 2,
        },
        decisions: [
          { title: "No LLM in the live path",
            problem: "Generating answers with an LLM was slow on a CPU-only office PC and could invent policy details, which is unacceptable for a government helpdesk.",
            fix: "The live path only retrieves and ranks checked answers. A local Qwen 9B runs offline to draft updates for human review." },
          { title: "No answer key for real tickets",
            problem: "Past tickets record the agent's free-text reply, not which answer was right. The first \"real ticket\" score, 5.3%, was an artefact of matching by issue category.",
            fix: "Built an answer key for about 5,100 masked tickets (the right answer, acceptable alternatives and a kind), with scripted checks on every batch and a 28-of-30 spot-check. That gave an honest baseline and separate training, test, June and sealed sets." },
          { title: "Tuning on the same set too often",
            problem: "The 883-ticket CRM set was replayed over 100 times, so small wins were partly noise.",
            fix: "A written decision rule: decide on training tickets, confirm once with a paired test, adopt only if the lower bound stays above −1 point and no wrong rate rises over 0.5. A sealed set scored once gave 78.3%, which I report next to 91.4%." },
          { title: "Hinglish and agent shorthand",
            problem: "Real questions look like typed call notes: mixed Hindi-English, typos, 'pls', 'a/c', and words like 'tender' that GeM calls 'bid'.",
            fix: "A normalisation layer, multilingual Granite embeddings, and a BM25 blend so exact GeM terms still count." },
          { title: "Knowing when not to answer",
            problem: "Always returning the top result meant confident wrong answers on ambiguous questions.",
            fix: "A calibrated confidence gate: one answer when sure, labelled choices when not, with stricter bars for risky answers." },
          { title: "Keeping answers right over time",
            problem: "Policies change, and a wrong answer that nobody fixes gets repeated on every call.",
            fix: "The Curate app turns flags into review tasks with two-person approval, undo and an audit log; ranking changes must pass an accuracy check before going live." },
        ],
        limits: [
          "Not yet used by real agents: every number comes from replaying masked past tickets and typed questions. The pilot with real accounts is still to come.",
          "91.4% is on a much-replayed set; on never-used tickets it's 78.3% (about 74–82%), against an 80% target. The right answer is first 68.6% of the time, so agents often click a choice.",
          "Most misses are tickets with two problems in one, or questions no answer covers yet. Those need new content, not a better ranker.",
          "It can only return answers that exist in the library; real gaps are routed to reviewers rather than filled automatically.",
          "Built to run on one Windows PC; a shared office-server deployment is documented for GeM IT.",
        ],
      },
    },
  ],

  about: [
    "I'm a pre-final year student at BITS Pilani, Hyderabad Campus, and was an AI Engineer intern at GeM (Government e-Marketplace) from August to December 2026. Most of my work is about matching a messy question to the right answer: hybrid retrieval, re-ranking, and knowing when the system should ask instead of guess.",
    "I build conversational LLM agents with prompting, tool calling and structured outputs, and I treat evaluation as part of the build: hand-labelled test sets, held-out splits, confidence intervals and no-regression rules before anything is promoted.",
  ],
  aboutFacts: ["BITS Pilani · 2023 – 2027", "AI Engineer Intern @ GeM", "English + Hinglish NLP"],

  // How I work: shown as principles in the About section
  principles: [
    { t: "Measure first", d: "Every project has a held-out test set and a baseline before the model gets clever." },
    { t: "LLMs on a short leash", d: "Use the LLM for language; validate its output in code; keep it out of paths where it can invent facts." },
    { t: "Say “not sure”", d: "Calibrated confidence, choices or abstention beat a confident wrong answer." },
  ],

  experience: [
    {
      role: "AI Engineer Intern",
      org: "GeM (Government e-Marketplace)",
      when: "Aug – Dec 2026",
      points: [
        "Built the search and recommendation system behind GeM's helpdesk assistant, matching English and Hinglish questions to the right answer and related videos among 4,333 checked answers from 309 official documents.",
        "Combined IBM Granite embeddings in Qdrant with BM25 and re-ranked with a learning-to-rank model trained on 3,343 hand-labelled CRM tickets; calibrated confidence decides when to offer choices.",
        "Replayed on real tickets: 91.4% right in one step (78.3% on a sealed, never-used set), with wrong single answers cut from 7.8% to 2.3%.",
        "Built the FastAPI backend (follow-ups, document Q&A, Whisper voice input) and Curate, a review app with two-person approval and a hash-chained audit log; runs offline on CPU with about 480 tests.",
        "Built the GeM Policy Repository: one searchable library for every GeM policy and T&C (27 documents in force), with typo- and short-form-tolerant search, in-PDF search, full version history, an approval letter required for every upload, and three roles; readers need no sign-in.",
      ],
      stack: ["Python", "Qdrant", "Qwen 9B", "FastAPI", "PDF.js"],
      slugs: ["askgem", "gem-policy-repository"],
    },
    {
      role: "Software & E-Commerce Intern",
      org: "Connect Signal · Jaipur",
      when: "May 2025 – Jul 2025",
      points: [
        "Integrated Razorpay into a live Shopify store with webhooks: 98% payment success and 40% sales growth in 7 weeks.",
        "Migrated the store to Shopify and Amazon Seller Central with unified inventory, cutting manual orders by 30%.",
      ],
      stack: ["Shopify", "Razorpay", "Webhooks"],
    },
  ],

  education: {
    school: "BITS Pilani, Hyderabad Campus",
    when: "2023 – 2027",
    detail: "Coursework: Data Structures & Algorithms, OOP, Data Mining, Machine Learning",
  },

  skills: {
    "AI / ML": ["LLMs", "RAG", "AI Agents", "Prompt Engineering", "LLM Evaluation", "Semantic Search", "Learning-to-Rank"],
    Frameworks: ["LangGraph", "Pydantic", "scikit-learn", "LightGBM", "Qdrant", "sentence-transformers"],
    "Data & Analytics": ["A/B testing", "Uplift modelling", "Forecasting", "dbt", "DuckDB", "Polars", "statsmodels", "CausalML", "Power BI"],
    "Backend & Tools": ["FastAPI", "Flask", "Next.js", "Docker", "PostgreSQL", "Git"],
    Languages: ["Python", "SQL", "C / C++", "JavaScript / TypeScript"],
  },
};
