/* ------------------------------------------------------------------
   All portfolio content lives here. Edit this file to update the site;
   you should never need to touch index.html, app.js or styles.css.
   ------------------------------------------------------------------ */

window.PORTFOLIO = {
  name: "Aryan Agarwal",
  role: "AI Engineer · Search, RAG & LLM Agents",
  status: "Open to AI engineering roles",           // set to "" to hide the pill
  headline: "Retrieval systems and LLM agents, measured before they ship.",
  intro:
    "Pre-final year at BITS Pilani and AI Engineer at GeM, where I built the search and recommendation engine behind the helpdesk assistant that call-centre agents use for English and Hinglish questions. I care about the evaluation as much as the model.",

  links: {
    email: "agarwalaryan0707@gmail.com",
    github: "https://github.com/f20231039-coder",
    linkedin: "https://www.linkedin.com/in/aryan-agarwal-ai/",
    resume: "assets/Aryan_Agarwal_Resume.pdf",
  },

  // Four headline numbers under the hero
  highlights: [
    { value: "95%", label: "Top-1 accuracy", note: "GeM helpdesk search, on 37,228 query variants" },
    { value: "81%", label: "CRM tickets solved in one step", note: "Real call-centre tickets at GeM" },
    { value: "2.4×", label: "nDCG@10 lift", note: "Hybrid search + LambdaRank, 0.188 → 0.458" },
    { value: "100%", label: "Correct tool calls", note: "Diabetes Risk Agent, 50-case hand-built eval" },
  ],

  // Featured projects. `flow` draws the architecture strip; `hot: true` marks the key step.
  projects: [
    {
      title: "AskGeM",
      kicker: "Production · GeM",
      summary:
        "The search and recommendation engine behind GeM's helpdesk assistant. Agents ask in English or Hinglish and get one checked answer, or up to three choices when the system is unsure. Answers come from 4,320 verified entries and 309 official documents, never written by an LLM.",
      flow: [
        { t: "Agent query", s: "English / Hinglish" },
        { t: "Normalise", s: "typos · short forms" },
        { t: "Hybrid search", s: "Granite + BM25 · Qdrant", hot: true },
        { t: "Learning-to-rank", s: "3,491 labelled tickets", hot: true },
        { t: "Calibrated decision", s: "1 answer or 3 choices", end: true },
      ],
      metrics: [
        { v: "95%", l: "Top-1 on 37,228 variants" },
        { v: "81%", l: "Tickets solved in one step" },
        { v: "437", l: "Automated tests" },
      ],
      bullets: [
        "Moved the LLM out of the live path: a local Qwen 9B processes new documents offline.",
        "FastAPI backend for follow-ups, document Q&A and Whisper voice input, plus a review console with two-person approval and audit logs.",
        "Runs offline on CPU on a single Windows PC.",
      ],
      stack: ["Python", "Qdrant", "IBM Granite", "BM25", "LTR", "Qwen 9B", "FastAPI", "Whisper"],
      links: [],
    },
    {
      title: "TimeAware RAG",
      kicker: "In progress · Regulatory copilot",
      summary:
        "A LangGraph agent that answers questions on RBI and NPCI regulations with citations. It chooses its own tools, grades its answers and retries when retrieval is weak. Date-aware retrieval over an amendment graph answers questions like \"what was the rule on this date?\"",
      flow: [
        { t: "Question + date", s: "RBI / NPCI" },
        { t: "LangGraph agent", s: "tool choice · memory" },
        { t: "Amendment graph", s: "rule as of date", hot: true },
        { t: "Self-grade", s: "retry if weak", hot: true },
        { t: "Cited answer", s: "Next.js UI", end: true },
      ],
      metrics: [
        { v: "RAGAS", l: "Retrieval & answer eval" },
        { v: "LLM judge", l: "Graded vs plain RAG" },
        { v: "Injection", l: "Prompt-attack test suite" },
      ],
      bullets: [],
      stack: ["LangGraph", "Qdrant", "Python", "Next.js", "RAGAS"],
      links: [],
    },
    {
      title: "Diabetes Risk Agent",
      kicker: "LLM agent · Tool calling",
      summary:
        "Chat in plain English or Hinglish; the agent pulls health values into a strict Pydantic schema, calls trained MLP and Naive Bayes models as validated tools, and keeps session memory for follow-ups. It never invents a value it wasn't given.",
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
      bullets: [
        "Zero invented values across the evaluation set.",
        "No-regression promotion rule for retrained models; Dockerized FastAPI with rate limiting, 50 unit tests and CI.",
      ],
      stack: ["Gemini", "Pydantic", "FastAPI", "scikit-learn", "Docker"],
      links: [
        { label: "GitHub", href: "https://github.com/f20231039-coder/diabetes-risk-agent" },
        { label: "Live demo", href: "https://diabetes-risk-agent.onrender.com" },
      ],
    },
    {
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
      bullets: [
        "Leakage-free evaluation with bootstrap confidence intervals.",
        "Re-indexing by patient ID added 472 new patients without duplicates. FastAPI + Docker, 36 tests and CI.",
      ],
      stack: ["Qdrant", "sentence-transformers", "LightGBM", "FastAPI", "Docker"],
      links: [
        { label: "GitHub", href: "https://github.com/f20231039-coder/patient-similarity-search" },
      ],
    },
  ],

  // Smaller builds, shown as rows. `tag` drives the filter chips.
  more: [
    {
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
    },
    {
      tag: "Payments",
      title: "Shopify × Razorpay integration",
      text:
        "Integrated Razorpay into a live Shopify store with webhooks, and moved the store onto Shopify and Amazon Seller Central with unified inventory.",
      stats: [
        { v: "98%", l: "Payment success" },
        { v: "+40%", l: "Sales in 7 weeks" },
        { v: "−30%", l: "Manual orders" },
      ],
      links: [],
    },
  ],

  about: [
    "I'm a pre-final year student at BITS Pilani, Hyderabad Campus, and an AI Engineer at GeM (Government e-Marketplace). Most of my work is about matching a messy question to the right answer: hybrid retrieval, re-ranking, and knowing when the system should ask instead of guess.",
    "I build conversational LLM agents with prompting, tool calling and structured outputs, and I treat evaluation as part of the build: hand-labelled test sets, held-out splits, confidence intervals and no-regression rules before anything is promoted.",
  ],
  aboutFacts: ["BITS Pilani · 2023 – 2027", "AI Engineer @ GeM", "English + Hinglish NLP"],

  experience: [
    {
      role: "AI Engineer",
      org: "GeM (Government e-Marketplace)",
      when: "Aug 2026 – Present",
      points: [
        "Built the search and recommendation system behind GeM's helpdesk assistant, matching English and Hinglish questions to the right answer and related videos among 4,320 verified answers and 309 official documents.",
        "Combined IBM Granite embeddings in Qdrant with BM25 and re-ranked with a learning-to-rank model trained on 3,491 hand-labelled CRM tickets; calibrated confidence decides when to clarify.",
        "Reached 95% top-1 accuracy on 37,228 query variants and resolved 81% of real CRM tickets in one step.",
        "Built the FastAPI backend (follow-ups, document Q&A, Whisper voice input) and a review console with audit logs, reliable offline on CPU with 437 automated tests.",
      ],
      stack: ["Python", "Qdrant", "Qwen 9B", "FastAPI"],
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
    "Backend & Tools": ["FastAPI", "Flask", "Next.js", "Docker", "PostgreSQL", "Git"],
    Languages: ["Python", "SQL", "C / C++", "JavaScript / TypeScript"],
  },
};
