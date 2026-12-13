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
    "Pre-final year at BITS Pilani and AI Engineer at GeM, where I built the search and recommendation engine behind the helpdesk assistant that call-centre agents use for English and Hinglish questions. I care about the evaluation as much as the model.",
  now: {
    label: "Currently building",
    text: "TimeAware RAG: an agent that answers RBI and NPCI regulation questions “as of” any date.",
    slug: "timeaware-rag",
  },

  links: {
    email: "agarwalaryan0707@gmail.com",
    github: "https://github.com/f20231039-coder",
    linkedin: "https://www.linkedin.com/in/aryan-agarwal-ai/",
    resume: "assets/Aryan_Agarwal_Resume.pdf",
  },

  // Four headline numbers under the hero. `slug` makes the tile open that case study.
  highlights: [
    { value: "97%", label: "Top-1 accuracy", note: "GeM helpdesk search, on 37,228 query variants", slug: "askgem" },
    { value: "81%", label: "CRM tickets solved in one step", note: "Real call-centre tickets at GeM", slug: "askgem" },
    { value: "2.4×", label: "nDCG@10 lift", note: "Hybrid search + LambdaRank, 0.188 → 0.458", slug: "patient-similarity-search" },
    { value: "100%", label: "Correct tool calls", note: "Diabetes Risk Agent, 50-case hand-built eval", slug: "diabetes-risk-agent" },
  ],

  /* ================================================================ */
  projects: [
    /* ---------------------------------------------------------------- AskGeM */
    {
      slug: "askgem",
      title: "AskGeM",
      kicker: "Production · GeM",
      summary:
        "The search and recommendation engine behind GeM's helpdesk assistant. Agents ask in English or Hinglish and get one checked answer, or a few choices when the system is unsure. Answers come from 4,320 verified entries and 309 official documents, never written by an LLM.",
      flow: [
        { t: "Agent query", s: "English / Hinglish" },
        { t: "Normalise", s: "typos · short forms" },
        { t: "Hybrid search", s: "Granite + BM25 · Qdrant", hot: true },
        { t: "Learning-to-rank", s: "3,491 labelled tickets", hot: true },
        { t: "Calibrated decision", s: "1 answer or choices", end: true },
      ],
      metrics: [
        { v: "97%", l: "Top-1 on 37,228 variants" },
        { v: "81%", l: "Tickets solved in one step" },
        { v: "437", l: "Automated tests" },
      ],
      stack: ["Python", "Qdrant", "IBM Granite", "BM25", "LTR", "Qwen 9B", "FastAPI", "Next.js", "Whisper"],
      links: [],
      caseStudy: {
        status: "In production",
        role: "AI Engineer, sole developer of the search and ranking engine",
        timeline: "Aug 2026 – Present",
        problem:
          "GeM's call-centre agents had a helpdesk tool (QBuddy) with a fixed suggestion list. Hinglish questions got no useful answer, synonyms weren't understood, no documents or videos were shown, and resolution was slow enough that agents avoided the tool. Different agents gave different answers to the same caller question.",
        goal:
          "One checked answer for every agent, found from the agent's own words, with the source and a help video, fast enough to use while on a call, and with no risk of the system making something up.",
        metrics: [
          { v: "97%", l: "Right answer first", note: "on all 37,228 question wordings" },
          { v: "81%", l: "One-step resolution", note: "on real CRM tickets" },
          { v: "2.3%", l: "Wrong direct answers", note: "go-live target ≤ 5%" },
          { v: "3 / 3", l: "Go-live targets met", note: "on the held-out test sets" },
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
                { id: "rank", t: "Learning-to-rank", s: "3,491 labelled tickets", kind: "model", hot: true,
                  d: "A gradient-boosted ranker trained on hand-labelled CRM tickets re-orders the candidates. Similar past tickets also vote for the answers that solved them.",
                  why: "Retrieval finds the right answer somewhere in the top few; the ranker's job is to put it first. Learning that order from real tickets beat hand-tuned weights." },
                { id: "conf", t: "Calibrated confidence", s: "answer or choices", kind: "logic", hot: true,
                  d: "A confidence model estimates how sure the system is. Sure: one answer. Unsure: a short list of choices, labelled by what differs between them. The bar is stricter for risky answers and long free-text notes.",
                  why: "A confident wrong answer read out to a caller is worse than showing three options. This keeps wrong direct answers at 2.3%." },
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
                  d: "Agents' 'wrong answer' flags become review tasks. A reviewer corrects; a second person must approve. Changes can be undone, and every action is in an audit log." },
                { id: "kb", t: "Checked answers", s: "4,320 answers · Qdrant", kind: "store",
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
          caption: "Measured on held-out sets of 883 CRM tickets and 580 business questions, plus every known question wording.",
          columns: ["Test", "Measure", "Result"],
          rows: [
            ["All 37,228 question wordings", "Right answer first", "97%"],
            ["Real CRM tickets", "Solved in one step", "81%"],
            ["Answers given alone", "Wrong", "2.3%"],
            ["Go-live targets", "Met on test sets", "3 of 3"],
            ["Engine", "Automated tests", "437"],
          ],
          highlight: 0,
        },
        decisions: [
          { title: "No LLM in the live path",
            problem: "Generating answers with an LLM was slow on a CPU-only office PC and could invent policy details, which is unacceptable for a government helpdesk.",
            fix: "The live path only retrieves and ranks checked answers. A local Qwen 9B runs offline to draft updates for human review." },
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
          "The labelled ticket sets have been reused during tuning, so scores on them are optimistic. Fresh, never-used tickets are labelled every few months for an honest number.",
          "It can only return answers that exist in the library; real gaps are routed to reviewers rather than filled automatically.",
          "Built to run on one Windows PC; a shared office-server deployment is documented for GeM IT.",
        ],
      },
    },

    /* ---------------------------------------------------------- TimeAware RAG */
    {
      slug: "timeaware-rag",
      title: "TimeAware RAG",
      kicker: "In progress · Regulatory copilot",
      summary:
        "A LangGraph agent for RBI and NPCI payment regulations that knows when rules change. It tracks which circulars amended, replaced or withdrew which, answers “as of” any date, and cites the exact version it relied on.",
      flow: [
        { t: "Question + date", s: "RBI / NPCI" },
        { t: "LangGraph agent", s: "plan · retrieve · grade" },
        { t: "Amendment graph", s: "valid version as of date", hot: true },
        { t: "Grounding check", s: "retry or abstain", hot: true },
        { t: "Cited answer", s: "ref · date · para", end: true },
      ],
      metrics: [
        { v: "9,445", l: "Circulars RBI withdrew in one day" },
        { v: "3-way", l: "Naive vs hybrid vs full ablation" },
        { v: "RAGAS", l: "+ LLM judge + injection tests" },
      ],
      stack: ["LangGraph", "Qdrant", "BGE-M3", "FastAPI", "Next.js", "RAGAS", "MCP"],
      links: [],
      caseStudy: {
        status: "Design stage · architecture planned, build starting",
        role: "Solo project",
        timeline: "Nov 2026 – Present",
        problem:
          "Most RAG chatbots answer from whatever text matches best, even if that text was replaced years ago. Regulations change constantly: on 28 November 2025, RBI withdrew 9,445 circulars in one consolidation and replaced the unified KYC Master Direction with entity-specific ones. A naive system will confidently quote rules that no longer apply.",
        goal:
          "Answer “what was the rule on this date?”, show what changed over time, cite circular number, date and paragraph, and say “not sure” instead of guessing.",
        metrics: [
          { v: "9,445", l: "Circulars withdrawn", note: "RBI, 28 Nov 2025, one exercise" },
          { v: "150–200", l: "Golden questions", note: "planned, incl. real rule-change traps" },
          { v: "3", l: "Systems compared", note: "naive · hybrid · TimeAware" },
          { v: "Planned", l: "Results", note: "numbers will be added once measured" },
        ],
        architecture: {
          title: "Planned architecture",
          lanes: [
            {
              name: "Offline ingestion",
              nodes: [
                { id: "crawl", t: "Crawler", s: "official RBI + NPCI only", kind: "input",
                  d: "A polite crawler for RBI Master Directions, notifications, the circular index and withdrawal lists, and NPCI UPI operating circulars. Only official sources go into the corpus." },
                { id: "parse", t: "Parse + metadata", s: "Docling · ref no · date", kind: "logic",
                  d: "Docling parsing with an OCR fallback for scans, then regex extraction of reference numbers (RBI/YYYY-YY/NNN, NPCI/UPI/OC-NN), issue dates, subjects and document types." },
                { id: "graph", t: "Amendment graph", s: "amends · repeals · withdraws", kind: "store", hot: true,
                  d: "A graph of which document amended, repealed, withdrew or superseded which. Ground-truth edges come from official repeal appendices and withdrawal annexes; the rest from regex plus LLM extraction, spot-checked by hand.",
                  why: "This is what lets the system swap in the version that was valid on a given date, instead of the best-matching but outdated text." },
                { id: "index", t: "Hybrid index", s: "BGE-M3 dense + sparse · Qdrant", kind: "store",
                  d: "Paragraph-level chunks embedded with BGE-M3 (dense and sparse), stored in Qdrant with valid_from / valid_to payloads so retrieval can filter by date." },
              ],
            },
            {
              name: "Online · LangGraph agent",
              nodes: [
                { id: "analyze", t: "Analyse query", s: "intent · as-of date · filters", kind: "llm",
                  d: "A small model with structured output extracts the intent (factual, as-of, timeline, multi-hop, out of scope), the as-of date, and issuer/topic filters. Out-of-scope questions abstain straight away." },
                { id: "retrieve", t: "Retrieve + rerank", s: "validity filter · cross-encoder", kind: "model",
                  d: "Hybrid search filtered to documents valid on the as-of date, then a cross-encoder reranker keeps the top results." },
                { id: "resolve", t: "Resolve versions", s: "walk the graph", kind: "logic", hot: true,
                  d: "For each retrieved paragraph, follow amendment edges up to the as-of date and swap in the valid version, attaching its status (current, amended, superseded, withdrawn)." },
                { id: "grade", t: "Grade evidence", s: "rewrite & retry ≤ 2", kind: "llm",
                  d: "Is the evidence enough? If not, rewrite the query with domain terms (PPI ↔ prepaid wallet) and retrieve again, at most twice, then abstain.",
                  why: "Bounded retries keep the agent from looping, and abstaining is better than a plausible wrong rule." },
                { id: "answer", t: "Answer + grounding", s: "every sentence cited", kind: "llm",
                  d: "Answers only from evidence with inline citations, then checks every sentence is supported. High-stakes or low-confidence answers pause for human review." },
                { id: "out", t: "Cited answer", s: "UI · API · MCP tool", kind: "output",
                  d: "Served through FastAPI to a web UI with a date picker and timeline view, and as an MCP server so other assistants can use it as a tool." },
              ],
            },
          ],
          trace: [
            { node: "analyze", text: "A question like “What were the PPI KYC rules on 1 March 2024?” is parsed: intent = as-of, date = 1 March 2024, topic = PPI KYC." },
            { node: "retrieve", text: "Hybrid search looks only at paragraphs valid on that date, then a reranker keeps the strongest." },
            { node: "resolve", text: "The amendment graph is walked up to 1 March 2024, so any paragraph amended before then is swapped for its valid version." },
            { node: "grade", text: "If the evidence is thin, the query is rewritten and retrieved again, at most twice, before the agent abstains." },
            { node: "answer", text: "The answer is written only from evidence, every sentence is checked against its citation, and risky answers wait for review." },
            { node: "out", text: "The reply cites circular number, date and paragraph, with a “last changed on” note." },
          ],
        },
        results: {
          title: "Evaluation plan",
          caption: "These are the metrics the project will report. Results will be added once measured; nothing here is a claim yet.",
          columns: ["Metric", "Naive RAG", "Hybrid", "TimeAware"],
          rows: [
            ["Answer correctness", "—", "—", "—"],
            ["Outdated-rule error rate", "—", "—", "—"],
            ["Citation accuracy", "—", "—", "—"],
            ["Faithfulness (RAGAS)", "—", "—", "—"],
            ["Prompt-injection attacks blocked", "—", "—", "—"],
          ],
        },
        decisions: [
          { title: "Time as a first-class filter",
            problem: "Similarity search has no notion of “valid on this date”, so withdrawn rules rank as well as current ones.",
            fix: "valid_from / valid_to on every chunk, plus an amendment graph walked at answer time." },
          { title: "Measured, not assumed",
            problem: "Agentic RAG demos rarely show they beat a plain baseline.",
            fix: "A naive → hybrid → full ablation on a golden set with trap questions built from real rule changes, and an LLM-judge bias audit against human grades." },
        ],
        limits: [
          "Work in progress: the design and data sources are done; the build is starting.",
          "Not legal advice: it is a research demo on public documents.",
        ],
      },
    },

    /* ---------------------------------------------------- Diabetes Risk Agent */
    {
      slug: "diabetes-risk-agent",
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
      stack: ["Gemini", "Pydantic", "FastAPI", "scikit-learn", "Docker", "GitHub Actions"],
      links: [
        { label: "GitHub", href: "https://github.com/f20231039-coder/diabetes-risk-agent" },
        { label: "Live demo", href: "https://diabetes-risk-agent.onrender.com" },
      ],
      caseStudy: {
        status: "Live",
        role: "Solo project",
        timeline: "Oct 2025 · upgraded Nov 2026",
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
                  d: "Gemini fills a JSON schema with only the values the user stated, copied exactly with no unit conversion. Broken JSON gets one retry with the error shown." },
                { id: "validate", t: "Validation", s: "Pydantic ranges", kind: "logic", hot: true,
                  d: "Every value is checked against a valid range (age 1–120, glucose 40–400 mg/dL, BMI 10–80…). Out-of-range values like 'sugar 7.2' (wrong units) are never saved; the user is asked to re-check.",
                  why: "This is where unit mistakes get caught, instead of quietly turning into a wrong prediction." },
                { id: "agent", t: "Agent loop", s: "ask or call tool · ≤ 4 calls", kind: "llm",
                  d: "Gemini sees the known, missing and invalid values. Missing a required value: ask one short question. All present: propose a tool call. Hard cap of 4 LLM calls per message." },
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
          "Free hosting sleeps when idle; the first visit takes about a minute.",
          "Educational demo, not a medical tool. Every answer says so.",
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
        role: "Sole developer",
        timeline: "2026",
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
  ],

  about: [
    "I'm a pre-final year student at BITS Pilani, Hyderabad Campus, and an AI Engineer at GeM (Government e-Marketplace). Most of my work is about matching a messy question to the right answer: hybrid retrieval, re-ranking, and knowing when the system should ask instead of guess.",
    "I build conversational LLM agents with prompting, tool calling and structured outputs, and I treat evaluation as part of the build: hand-labelled test sets, held-out splits, confidence intervals and no-regression rules before anything is promoted.",
  ],
  aboutFacts: ["BITS Pilani · 2023 – 2027", "AI Engineer @ GeM", "English + Hinglish NLP"],

  // How I work: shown as principles in the About section
  principles: [
    { t: "Measure first", d: "Every project has a held-out test set and a baseline before the model gets clever." },
    { t: "LLMs on a short leash", d: "Use the LLM for language; validate its output in code; keep it out of paths where it can invent facts." },
    { t: "Say “not sure”", d: "Calibrated confidence, choices or abstention beat a confident wrong answer." },
  ],

  experience: [
    {
      role: "AI Engineer",
      org: "GeM (Government e-Marketplace)",
      when: "Aug 2026 – Present",
      points: [
        "Built the search and recommendation system behind GeM's helpdesk assistant, matching English and Hinglish questions to the right answer and related videos among 4,320 verified answers and 309 official documents.",
        "Combined IBM Granite embeddings in Qdrant with BM25 and re-ranked with a learning-to-rank model trained on 3,491 hand-labelled CRM tickets; calibrated confidence decides when to clarify.",
        "Reached 97% top-1 accuracy on 37,228 query variants and resolved 81% of real CRM tickets in one step.",
        "Built the FastAPI backend (follow-ups, document Q&A, Whisper voice input) and a review console with audit logs, reliable offline on CPU with 437 automated tests.",
      ],
      stack: ["Python", "Qdrant", "Qwen 9B", "FastAPI"],
      slug: "askgem",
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
