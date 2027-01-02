// AJUA Careers AI V1.7 - Unified live jobs: Remotive + Arbeitnow + Jobicy.
// V1.5 expands related work beyond construction to all major job
// families (healthcare, driving, teaching, sales, software, admin,
// hospitality, security, cleaning, warehouse and more), so every kind
// of work gets exact matches first and related work below the divider.
// V1.3 adds an explicit Worldwide location choice and related-work
// expansion: exact keyword matches first, then related trades below a
// divider, so a thin exact search is never a dead end. V1.2 added Jobicy
// (keyless, CORS "*", attribution + original URL kept) and a
// scam-warning-signs detector (never a definitive "scam" label).
// V0.20 adds Companies-hiring-now aggregation over the same listings.
// Both APIs are keyless and send CORS "*", so the browser calls them
// directly (verified 2027-01-01 for Arbeitnow). No third-party proxy.
// Keyword relevance is enforced client-side: sources sometimes return
// unrelated listings for a search term, and we never show those as matches.
(function (global) {
  "use strict";

  var ARBEITNOW_URL = "https://www.arbeitnow.com/api/job-board-api";
  var STOPWORDS = { the: 1, and: 1, for: 1, with: 1, job: 1, jobs: 1, remote: 1,
    company: 1, companies: 1, hiring: 1, vacancy: 1, vacancies: 1 };
  // Generic words a user adds around the real keyword ("mep company").
  var GENERIC_QUERY_WORDS = { company: 1, companies: 1, job: 1, jobs: 1,
    hiring: 1, vacancy: 1, vacancies: 1 };

  function stripHtml(html) {
    if (typeof html !== "string") return "";
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<").replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
      .replace(/\s+/g, " ").trim();
  }
  function excerpt(text, max) {
    var t = typeof text === "string" ? text : "";
    var limit = max || 240;
    return t.length <= limit ? t : t.slice(0, limit).replace(/\s+\S*$/, "") + "…";
  }
  function safeUrl(url) {
    if (typeof url !== "string") return "";
    try {
      var p = new URL(url);
      return p.protocol === "https:" || p.protocol === "http:" ? url : "";
    } catch (e) { return ""; }
  }

  // --- Arbeitnow mapping (same shape as Remotive jobs) ---
  function mapArbeitnowJob(raw) {
    if (!raw || typeof raw !== "object") return null;
    var title = typeof raw.title === "string" ? raw.title.trim() : "";
    var url = safeUrl(raw.url);
    if (!title || !url) return null;
    var posted = "";
    if (typeof raw.created_at === "number" && raw.created_at > 0) {
      posted = new Date(raw.created_at * 1000).toISOString().slice(0, 10);
    } else if (typeof raw.created_at === "string") {
      var d = new Date(raw.created_at);
      if (!Number.isNaN(d.getTime())) posted = d.toISOString().slice(0, 10);
    }
    var types = Array.isArray(raw.job_types) ? raw.job_types.filter(Boolean) : [];
    var tags = Array.isArray(raw.tags) ? raw.tags.filter(function (t) { return typeof t === "string"; }) : [];
    var description = stripHtml(raw.description);
    return {
      id: "arbeitnow-" + String(raw.slug || url),
      title: title,
      company: typeof raw.company_name === "string" && raw.company_name.trim()
        ? raw.company_name.trim() : "Company not named",
      location: typeof raw.location === "string" && raw.location.trim()
        ? raw.location.trim() : (raw.remote ? "Remote" : "Location not stated"),
      type: types.length ? types.join(", ") : (raw.remote ? "Remote" : "Full Time"),
      category: tags.length ? tags[0] : "",
      tags: tags,
      salary: "",
      posted: posted,
      url: url,
      description: excerpt(description),
      searchText: description,
      remote: !!raw.remote,
      source: "Arbeitnow",
      live: true,
    };
  }
  function mapArbeitnowResponse(data) {
    var jobs = data && Array.isArray(data.data) ? data.data : [];
    return jobs.map(mapArbeitnowJob).filter(Boolean);
  }
  function fetchArbeitnow(options) {
    options = options || {};
    var fetchImpl = options.fetch || global.fetch;
    if (typeof fetchImpl !== "function") {
      return Promise.reject(new Error("Arbeitnow is not available in this browser."));
    }
    return fetchImpl(ARBEITNOW_URL, { method: "GET", headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("Arbeitnow job search failed (" + res.status + ").");
        return res.json();
      }).then(mapArbeitnowResponse);
  }


  // --- Jobicy mapping (V1.2; public API, no key, CORS "*") ---
  var JOBICY_URL = "https://jobicy.com/api/v2/remote-jobs";
  function mapJobicyJob(raw) {
    if (!raw || typeof raw !== "object") return null;
    var title = typeof raw.jobTitle === "string" ? raw.jobTitle.trim() : "";
    var url = safeUrl(raw.url);
    if (!title || !url) return null;
    var industries = Array.isArray(raw.jobIndustry) ? raw.jobIndustry.filter(Boolean) : [];
    var types = Array.isArray(raw.jobType) ? raw.jobType.filter(Boolean) : [];
    var description = stripHtml(raw.jobDescription || raw.jobExcerpt || "");
    var salary = "";
    if (raw.annualSalaryMin || raw.annualSalaryMax) {
      salary = (raw.salaryCurrency || "") + " " +
        [raw.annualSalaryMin, raw.annualSalaryMax].filter(Boolean).join("–") + " / year";
      salary = salary.trim();
    }
    var posted = "";
    if (raw.pubDate) {
      var d = new Date(raw.pubDate);
      if (!Number.isNaN(d.getTime())) posted = d.toISOString().slice(0, 10);
    }
    return {
      id: "jobicy-" + String(raw.id || url),
      title: title,
      company: typeof raw.companyName === "string" && raw.companyName.trim()
        ? raw.companyName.trim() : "Company not named",
      location: typeof raw.jobGeo === "string" && raw.jobGeo.trim()
        ? raw.jobGeo.trim() : "Remote",
      type: types.length ? types.join(", ") : "Remote",
      category: industries.length ? industries[0] : "",
      tags: industries,
      salary: salary,
      posted: posted,
      url: url,
      description: excerpt(stripHtml(raw.jobExcerpt || description)),
      searchText: description,
      remote: true,
      source: "Jobicy",
      live: true,
    };
  }
  function mapJobicyResponse(data) {
    var jobs = data && Array.isArray(data.jobs) ? data.jobs : [];
    return jobs.map(mapJobicyJob).filter(Boolean);
  }
  function fetchJobicy(keyword, options) {
    options = options || {};
    var fetchImpl = options.fetch || global.fetch;
    if (typeof fetchImpl !== "function") {
      return Promise.reject(new Error("Jobicy is not available in this browser."));
    }
    var tag = cleanCompanyQuery(keyword || options.location || "");
    var url = JOBICY_URL + "?count=50" +
      (tag.length >= 3 ? "&tag=" + encodeURIComponent(tag) : "");
    return fetchImpl(url, { method: "GET", headers: { Accept: "application/json" } })
      .then(function (res) {
        if (!res.ok) throw new Error("Jobicy job search failed (" + res.status + ").");
        return res.json();
      }).then(mapJobicyResponse);
  }

  // --- Scam warning signs (V1.2) ---
  // Honest detector: it flags warning SIGNS in the listing text and
  // explains them. It never proves a listing is a scam, so the UI says
  // "Check carefully" / "Warning signs found", never "Scam".
  var SCAM_SIGNALS = [
    { id: "payment", weight: 40,
      re: /\b(pay|payment|fee|deposit|charge)s?\b[^.]{0,60}\b(before|first|upfront|advance|to (apply|start|join|get)|for (the )?(job|training|registration|processing|uniform|equipment|visa|permit|medical))\b|\b(registration|processing|training|joining|security) (fee|deposit|charge)\b|\bpay (us|now|first|rs\.?|inr|aed|usd|\$)/i,
      reason: "Asks you to pay money (fee, deposit or charge) for the job" },
    { id: "visa-fee", weight: 40,
      re: /\b(visa|work permit|passport|medical test|emirates id)\b[^.]{0,50}\b(fee|cost|charge|pay|payment|deposit|aed|usd|\$|rs\.?)\b|\bpay\b[^.]{0,40}\b(visa|work permit|passport)\b/i,
      reason: "Asks you to pay for a visa, permit or passport" },
    { id: "gift-crypto", weight: 35,
      re: /\b(gift ?cards?|crypto(currency)?|bitcoin|usdt|western union|moneygram|wire transfer|bank transfer to (a )?personal)\b/i,
      reason: "Mentions gift cards, crypto or wire transfer" },
    { id: "documents", weight: 30,
      re: /\b(send|share|submit|upload|whatsapp)\b[^.]{0,60}\b(passport copy|passport|emirates id|aadhaar|bank (account|details|statement)|iban|otp|pin|cvv|password)\b[^.]{0,40}\b(before|now|first|today|immediately)?\b/i,
      reason: "Asks for passport, ID or bank details before a real offer" },
    { id: "chat-only", weight: 20,
      re: /\b(contact|apply|message|chat|reach)( us| me)?\b[^.]{0,30}\b(on|via|through|at)\s+(whatsapp|telegram)\b|\b(whatsapp|telegram)\s*(only|number|me|us|:|\+?\d)/i,
      reason: "Contact is only through WhatsApp or Telegram" },
    { id: "no-interview", weight: 20,
      re: /\b(no interview|without (an )?interview|direct (joining|selection|appointment)|immediate (joining|selection|offer)|offer letter (today|immediately|without)|guaranteed (job|visa|placement|selection))\b/i,
      reason: "Promises a job or offer with no interview" },
    { id: "personal-email", weight: 15,
      re: /[\w.+-]+@(gmail|yahoo|hotmail|outlook|rediffmail)\.(com|in|co\.in)\b/i,
      reason: "Contact email is a personal email address, not a company domain" },
    { id: "salary-hype", weight: 15,
      re: /\b(earn|salary|income)\b[^.]{0,40}\b(up to|easy|guaranteed|per day|daily|weekly)\b[^.]{0,30}(\$|aed|usd|rs\.?|inr|\d{3,})/i,
      reason: "Salary or earnings sound too good or too easy" },
    { id: "pressure", weight: 10,
      re: /\b(urgent(ly)? (hiring|required|needed)|apply (now|today|immediately)|limited (seats|slots|vacancies)|last chance|hurry|act fast|only \d+ (seats|slots) left)\b/i,
      reason: "Pressure to apply immediately" },
  ];
  function scamCheck(job) {
    job = job || {};
    var text = [job.title, job.company, job.location, job.category,
      (job.tags || []).join(" "), job.salary,
      job.searchText || job.description || ""].join("\n");
    var reasons = [], score = 0;
    SCAM_SIGNALS.forEach(function (signal) {
      if (signal.re.test(text)) {
        score += signal.weight;
        reasons.push({ id: signal.id, reason: signal.reason });
      }
    });
    var level = score >= 40 ? "high" : score >= 15 ? "caution" : "none";
    return { level: level, score: score, reasons: reasons };
  }

  // --- Relevance ---
  function tokens(keyword) {
    return String(keyword || "").toLowerCase().split(/[^a-z0-9+#]+/)
      .filter(function (t) { return t.length > 2 && !STOPWORDS[t]; });
  }
  // Loose token match: exact, substring, or shared 6-char stem
  // (engineer ~ engineering, draftsman ~ drafting share "draft" via stem 5).
  function tokenHit(token, haystack) {
    if (!haystack) return false;
    // Short tokens ("mep") must match as a whole word, otherwise they hit
    // inside unrelated words: gameplay, homepage, Waermepumpe.
    if (token.length <= 3) {
      return new RegExp("(^|[^a-z0-9])" + token + "([^a-z0-9]|$)").test(haystack);
    }
    if (haystack.indexOf(token) >= 0) return true;
    var stem = token.slice(0, Math.min(6, token.length - 1));
    return stem.length >= 5 && haystack.indexOf(stem) >= 0;
  }
  // Score: title 10, category/tags 6, company 4, description 1 per token.
  function relevance(job, keyword) {
    var toks = tokens(keyword);
    if (!toks.length) return 1; // no keyword: everything is a match
    var title = (job.title || "").toLowerCase();
    var cat = ((job.category || "") + " " + (job.tags || []).join(" ")).toLowerCase();
    var company = (job.company || "").toLowerCase();
    var location = (job.location || "").toLowerCase();
    var desc = ((job.searchText || job.description || "")).toLowerCase();
    var score = 0, matched = 0;
    toks.forEach(function (t) {
      var s = 0;
      if (tokenHit(t, title)) s += 10;
      if (tokenHit(t, cat)) s += 6;
      if (tokenHit(t, company)) s += 4;
      if (tokenHit(t, location)) s += 6; // city/country search, e.g. "Dubai"
      if (s === 0 && tokenHit(t, desc)) s += 1; // description-only match, lowest
      if (s > 0) matched++;
      score += s;
    });
    // Require at least half the keyword tokens to match somewhere.
    if (matched < Math.ceil(toks.length / 2)) return 0;
    return score;
  }
  function filterRelevant(jobs, keyword) {
    return (jobs || [])
      .map(function (j) { return { job: j, score: relevance(j, keyword) }; })
      .filter(function (x) { return x.score > 0; })
      .sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return String(b.job.posted || "").localeCompare(String(a.job.posted || ""));
      })
      .map(function (x) { return x.job; });
  }

  // --- Merge both sources, dedupe by normalized title+company ---
  function dedupeKey(job) {
    return (job.title + "|" + job.company).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  }
  function mergeJobs(lists, keyword, limit) {
    var seen = {}, out = [];
    (lists || []).forEach(function (list) {
      (list || []).forEach(function (job) {
        var key = dedupeKey(job);
        if (seen[key]) return;
        seen[key] = true;
        out.push(job);
      });
    });
    return filterRelevant(out, keyword).slice(0, limit || 60);
  }


  // --- Location grouping (V0.17) ---
  // Owner request: with a country/city, jobs in that place come first,
  // then related jobs from other countries / remote below a clear divider.
  // Nothing relevant is hidden; the two groups are simply separated.
  // No place requested: one ungrouped list, as before.
  var LOCATION_SYNONYMS = {
    dubai: ["dubai", "uae", "united arab emirates", "emirates"],
    uae: ["uae", "united arab emirates", "dubai", "abu dhabi", "sharjah", "emirates"],
    emirates: ["emirates", "uae", "united arab emirates", "dubai"],
    india: ["india", "bangalore", "bengaluru", "chennai", "mumbai", "delhi", "hyderabad", "pune"],
    srilanka: ["sri lanka", "colombo"],
    lanka: ["sri lanka", "colombo"],
    qatar: ["qatar", "doha"],
    doha: ["doha", "qatar"],
    saudi: ["saudi", "riyadh", "jeddah", "ksa"],
    riyadh: ["riyadh", "saudi"],
    germany: ["germany", "berlin", "munich", "hamburg", "deutschland"],
    berlin: ["berlin", "germany"],
    usa: ["usa", "united states", "america"],
    america: ["america", "usa", "united states"],
    uk: ["uk", "united kingdom", "london", "england"],
    london: ["london", "uk", "united kingdom"],
    singapore: ["singapore"],
    malaysia: ["malaysia", "kuala lumpur"],
  };
  function placeTerms(place) {
    var raw = String(place || "").toLowerCase().trim();
    if (!raw) return [];
    var terms = [raw];
    raw.split(/[^a-z]+/).forEach(function (word) {
      if (word.length > 2) terms.push(word);
      (LOCATION_SYNONYMS[word] || []).forEach(function (syn) { terms.push(syn); });
    });
    (LOCATION_SYNONYMS[raw.replace(/[^a-z]/g, "")] || []).forEach(function (syn) { terms.push(syn); });
    return terms.filter(function (t, i) { return t && terms.indexOf(t) === i; });
  }
  function isLocationMatch(job, place) {
    var terms = placeTerms(place);
    if (!terms.length) return false;
    var loc = String(job.location || "").toLowerCase();
    return terms.some(function (t) { return loc.indexOf(t) >= 0; });
  }
  // Split keyword-relevant jobs (already relevance/date sorted) into
  // jobs in the searched place vs related jobs elsewhere. Order inside
  // each group is preserved. Empty place: grouped=false, all in related
  // (rendered as the single list).
  function groupJobsByLocation(jobs, place) {
    var label = String(place || "").trim();
    var local = [], related = [];
    (jobs || []).forEach(function (job) {
      if (label && isLocationMatch(job, label)) local.push(job);
      else related.push(job);
    });
    return { grouped: !!label, place: label, local: local, related: related };
  }

  // --- Worldwide + location modes (V1.3) ---
  // Explicit location choice in Find jobs:
  //   worldwide - no location filter, all countries/sources
  //   place     - typed country/city first, other countries below divider
  //   exact     - only jobs in the typed country/city
  //   remote    - typed place first, then remote jobs only below divider
  var LOCATION_MODES = ["worldwide", "place", "exact", "remote"];
  function isWorldwidePlace(place) {
    var raw = String(place || "").toLowerCase().trim()
      .replace(/[^a-z ]+/g, " ").replace(/\s+/g, " ").trim();
    return ["worldwide", "world wide", "all countries", "anywhere",
      "global", "remote worldwide", "world"].indexOf(raw) >= 0;
  }
  function normalizeLocationMode(mode, place) {
    if (isWorldwidePlace(place)) return "worldwide";
    if (LOCATION_MODES.indexOf(mode) >= 0) {
      // A place mode with no typed place behaves as Worldwide.
      if (mode !== "worldwide" && !String(place || "").trim()) return "worldwide";
      return mode;
    }
    return String(place || "").trim() ? "place" : "worldwide";
  }
  function isRemoteJob(job) {
    if (job && job.remote === true) return true;
    return /\b(remote|worldwide|anywhere|work from home|wfh)\b/i
      .test(String((job && job.location) || ""));
  }
  // Apply a location mode to an already relevance-sorted list. Returns
  // grouped local/related sections; exact mode drops non-local jobs,
  // remote mode keeps local + remote only, worldwide keeps everything
  // as one ungrouped list.
  function filterByLocationMode(jobs, place, mode) {
    var label = String(place || "").trim();
    var m = normalizeLocationMode(mode, label);
    if (m === "worldwide") {
      return { mode: m, grouped: false, place: "", local: [],
        related: (jobs || []).slice() };
    }
    var groups = groupJobsByLocation(jobs, label);
    if (m === "exact") {
      return { mode: m, grouped: true, place: label,
        local: groups.local, related: [] };
    }
    if (m === "remote") {
      return { mode: m, grouped: true, place: label, local: groups.local,
        related: groups.related.filter(isRemoteJob) };
    }
    return { mode: m, grouped: true, place: label,
      local: groups.local, related: groups.related };
  }

  // --- Related trades (V1.3) ---
  // Owner request: "bring all related work too". Searching one trade
  // also searches its neighbouring trades; results are shown below the
  // exact matches, each card chipped with the related keyword that
  // found it. Related matching is deliberately stricter than exact
  // relevance (title/category/company word-start, or a specific skill
  // phrase in the description of a trade-context listing) so related
  // work does not flood with description-only noise (duct -> product).
  var RELATED_TRADES = {
    "mep": ["hvac", "electrical", "plumbing", "mechanical", "building services", "bim"],
    "draftsman": ["draughtsman", "cad", "autocad", "revit", "bim", "shop drawings"],
    "draughtsman": ["draftsman", "cad", "autocad", "revit", "bim", "shop drawings"],
    "civil": ["structural", "site engineer", "quantity surveyor", "construction", "bim"],
    "civil engineering": ["structural", "site engineer", "quantity surveyor", "construction"],
    "hvac": ["ac technician", "duct", "chiller", "air conditioning", "mechanical", "mep"],
    "electrical": ["electrician", "elv", "fire alarm", "mep", "power"],
    "electrician": ["electrical", "elv", "fire alarm", "mep"],
    "plumbing": ["pipe fitter", "drainage", "sanitary", "mep"],
    "plumber": ["plumbing", "pipe fitter", "drainage", "mep"],
    "construction": ["site engineer", "foreman", "supervisor", "hse", "safety", "qa qc"],
    "fit out": ["interior", "joinery", "carpenter", "fitout"],
    "fitout": ["interior", "joinery", "carpenter", "fit out"],
    "interior": ["fit out", "joinery", "architect", "designer"],
    "architecture": ["architect", "revit", "bim", "designer"],
    "architect": ["architecture", "revit", "bim", "designer"],
    "engineering": ["engineer", "mechanical", "electrical", "civil", "design"],
    "engineer": ["engineering", "mechanical", "electrical", "design"],
    "mechanical": ["hvac", "mep", "maintenance", "design engineer"],
    "building materials": ["procurement", "sales engineer", "construction materials", "building supplies"],
    "oil gas": ["petroleum", "offshore", "process engineer", "pipeline"],
    "oil and gas": ["petroleum", "offshore", "process engineer", "pipeline"],
    "marine": ["shipping", "maritime", "offshore", "naval"],
    "manufacturing": ["production", "industrial", "factory", "quality"],
    "software": ["developer", "programmer", "full stack", "backend", "frontend"],
    "healthcare": ["nurse", "doctor", "pharmacist", "caregiver", "clinic", "hospital"],
    "hotel": ["hospitality", "housekeeping", "front office", "chef", "concierge"],
    "hospitality": ["hotel", "housekeeping", "front office", "chef", "waiter"],
    "retail": ["sales", "merchandiser", "cashier", "store assistant", "customer service"],
    "logistics": ["warehouse", "supply chain", "freight", "driver", "forklift"],
    "education": ["teacher", "tutor", "instructor", "lecturer", "teaching assistant"],
    "finance": ["accountant", "banking", "audit", "accounts", "payroll"],
    "quantity surveyor": ["qs", "estimation", "cost engineer", "estimator", "tendering", "boq", "civil"],
    "site engineer": ["civil", "construction", "supervisor", "structural", "site supervisor"],
    "safety": ["hse", "safety officer", "hse officer", "construction"],
    "hse": ["safety", "safety officer", "hse officer", "construction"],
    "autocad": ["cad", "draftsman", "draughtsman", "revit"],
    "revit": ["bim", "autocad", "draftsman", "architect"],
    "bim": ["revit", "bim modeller", "bim modeler", "autocad", "draftsman", "mep"],
    // V1.7: construction roles the owner asked for (QS, QA/QC, HSE, site
    // engineer, foreman, BIM, land surveyor, estimator, procurement).
    // Terms stay specific job titles/phrases for strict related matching.
    "qs": ["quantity surveyor", "estimation", "cost engineer", "estimator"],
    "estimator": ["estimation", "quantity surveyor", "tendering", "cost engineer"],
    "estimation": ["estimator", "quantity surveyor", "cost engineer"],
    "tendering": ["estimator", "quantity surveyor", "procurement"],
    "qa qc": ["quality control", "quality assurance", "qc inspector", "qa engineer"],
    "quality control": ["qa qc", "qc inspector", "quality assurance"],
    "qc inspector": ["qa qc", "quality control", "quality assurance"],
    "safety officer": ["hse", "hse officer", "safety"],
    "foreman": ["supervisor", "site supervisor", "chargehand"],
    "supervisor": ["foreman", "site supervisor"],
    "bim modeller": ["bim", "revit", "draftsman"],
    "bim modeler": ["bim", "revit", "draftsman"],
    "land surveyor": ["site surveyor", "total station", "surveyor"],
    "site surveyor": ["land surveyor", "total station", "surveyor"],
    "procurement": ["purchase", "purchasing", "buyer", "supply chain", "materials"],
    "purchase": ["procurement", "purchasing", "buyer"],
    "buyer": ["procurement", "purchasing", "purchase"],
    // V1.5: all other job families. Terms stay specific (job titles or
    // clear phrases) because related matching is title/category/company
    // word-start only; generic words like "support" or "data" alone
    // would flood, so they appear only inside phrases.
    // Healthcare
    "nurse": ["caregiver", "nursing assistant", "patient care", "midwife", "paramedic", "clinical"],
    "nursing": ["nurse", "caregiver", "healthcare", "patient care"],
    "doctor": ["physician", "surgeon", "medical officer", "healthcare", "clinic"],
    "pharmacist": ["pharmacy", "pharmacy technician", "healthcare"],
    "pharmacy": ["pharmacist", "pharmacy technician", "healthcare"],
    "caregiver": ["care assistant", "home care", "healthcare assistant", "nurse", "support worker"],
    "care assistant": ["caregiver", "home care", "healthcare assistant", "support worker"],
    "lab technician": ["laboratory", "phlebotomist", "medical laboratory", "healthcare"],
    "laboratory": ["lab technician", "phlebotomist", "healthcare"],
    "physiotherapist": ["physical therapist", "rehabilitation", "healthcare"],
    "paramedic": ["ambulance", "emergency medical", "nurse", "healthcare"],
    "dentist": ["dental", "dental assistant", "healthcare"],
    "dental": ["dentist", "dental assistant", "healthcare"],
    // Driving, transport, warehouse
    "driver": ["delivery", "courier", "chauffeur", "logistics", "truck driver"],
    "delivery": ["courier", "driver", "delivery driver", "logistics", "warehouse"],
    "courier": ["delivery", "driver", "logistics"],
    "truck": ["truck driver", "hgv", "driver", "logistics"],
    "forklift": ["warehouse", "forklift operator", "logistics", "inventory"],
    "warehouse": ["logistics", "forklift", "inventory", "supply chain", "order picker"],
    "transport": ["driver", "logistics", "delivery", "warehouse"],
    // Education
    "teacher": ["tutor", "instructor", "teaching assistant", "lecturer", "trainer"],
    "tutor": ["teacher", "instructor", "teaching assistant", "education"],
    "instructor": ["teacher", "tutor", "trainer", "education"],
    "lecturer": ["teacher", "instructor", "education"],
    // Sales, retail, customer service, marketing
    "sales": ["business development", "retail", "merchandiser", "cashier", "customer service", "marketing"],
    "cashier": ["retail", "sales", "store assistant", "merchandiser"],
    "merchandiser": ["retail", "sales", "visual merchandising", "store assistant"],
    "customer service": ["customer support", "call center", "call centre", "customer care", "receptionist"],
    "customer support": ["customer service", "call center", "help desk", "customer care"],
    "call center": ["customer service", "customer support", "call centre"],
    "marketing": ["digital marketing", "social media", "content writer", "sales", "seo"],
    // Software / IT
    "developer": ["software", "programmer", "full stack", "backend", "frontend"],
    "programmer": ["developer", "software", "backend", "frontend"],
    "data": ["data analyst", "data scientist", "data entry", "analyst"],
    "data analyst": ["analyst", "data scientist", "business analyst", "data"],
    "it support": ["technical support", "help desk", "customer support", "support engineer"],
    "technical support": ["it support", "help desk", "support engineer", "customer support"],
    "designer": ["graphic designer", "ui designer", "ux designer", "web designer"],
    "graphic designer": ["designer", "ui designer", "web designer"],
    // Finance, admin, office
    "accountant": ["accounting", "finance", "bookkeeper", "audit", "payroll", "accounts"],
    "accounting": ["accountant", "finance", "bookkeeper", "accounts"],
    "admin": ["administrator", "office assistant", "receptionist", "data entry", "secretary"],
    "administrator": ["admin", "office assistant", "administrative assistant", "receptionist"],
    "receptionist": ["front desk", "admin", "customer service", "office assistant"],
    "hr": ["human resources", "recruiter", "recruitment", "talent acquisition"],
    "human resources": ["recruiter", "recruitment", "talent acquisition", "hr"],
    "recruiter": ["recruitment", "human resources", "talent acquisition"],
    "data entry": ["admin", "typist", "office assistant", "data"],
    "office": ["admin", "receptionist", "secretary", "office assistant"],
    "secretary": ["admin", "office assistant", "receptionist"],
    // Hospitality and food
    "chef": ["cook", "kitchen", "catering", "baker", "culinary", "hospitality"],
    "cook": ["chef", "kitchen", "catering", "baker"],
    "waiter": ["waitress", "hospitality", "restaurant", "barista"],
    "waitress": ["waiter", "hospitality", "restaurant", "barista"],
    "housekeeping": ["cleaner", "room attendant", "hospitality", "hotel", "laundry"],
    "barista": ["coffee", "cafe", "waiter", "restaurant"],
    "restaurant": ["chef", "waiter", "kitchen", "hospitality", "barista"],
    "catering": ["chef", "cook", "kitchen", "hospitality"],
    // Security, cleaning, facilities
    "security guard": ["security officer", "loss prevention", "door supervisor", "cctv", "watchman", "patrol"],
    "security": ["security guard", "security officer", "loss prevention", "door supervisor", "cctv", "watchman"],
    "guard": ["security guard", "security officer", "security"],
    "cleaner": ["cleaning", "housekeeping", "janitor", "cleaning operative"],
    "cleaning": ["cleaner", "housekeeping", "janitor"],
    "maintenance": ["technician", "maintenance technician", "facilities", "handyman"],
    "technician": ["maintenance", "service technician", "facilities"],
    "facilities": ["maintenance", "technician", "cleaner", "security"],
    // Beauty, agriculture, factory, legal, media
    "salon": ["hairdresser", "barber", "beautician", "nail technician", "spa"],
    "barber": ["hairdresser", "salon", "beautician"],
    "beautician": ["salon", "spa", "nail technician", "hairdresser"],
    "hairdresser": ["salon", "barber", "beautician"],
    "agriculture": ["farm", "farmer", "farm worker", "gardener", "horticulture"],
    "farm": ["agriculture", "farmer", "farm worker", "gardener"],
    "gardener": ["gardening", "landscaping", "agriculture", "farm"],
    "factory": ["production", "manufacturing", "machine operator", "assembly", "warehouse"],
    "production": ["manufacturing", "factory", "machine operator", "assembly"],
    "legal": ["lawyer", "paralegal", "legal assistant", "attorney"],
    "lawyer": ["legal", "paralegal", "attorney"],
    "media": ["journalist", "editor", "content writer", "photographer", "social media"],
    "journalist": ["editor", "media", "content writer", "reporter"],
    "photographer": ["videographer", "media", "editor"],
  };
  var RELATED_LIMIT = 8; // related terms fetched per search (polite cap)
  function normalizeQueryKey(query) {
    return cleanCompanyQuery(query).toLowerCase()
      .replace(/[^a-z0-9+# ]+/g, " ").replace(/\s+/g, " ").trim();
  }
  // Related terms for a user query. Matches a whole query ("mep") or a
  // trade phrase inside it ("hvac draftsman" combines both, capped).
  // The user's own words are never repeated as a related term.
  function relatedTermsFor(query, limit) {
    var key = normalizeQueryKey(query);
    if (!key) return [];
    var cap = limit || RELATED_LIMIT;
    var own = {};
    key.split(" ").forEach(function (w) { own[w] = true; });
    var groups = [];
    if (RELATED_TRADES[key]) groups.push(RELATED_TRADES[key]);
    // Phrase keys inside a longer query, in the order the user typed
    // them (longest first on a tie, e.g. "site engineer" over "site").
    Object.keys(RELATED_TRADES)
      .filter(function (k) { return k !== key && (" " + key + " ").indexOf(" " + k + " ") >= 0; })
      .sort(function (a, b) {
        var d = (" " + key + " ").indexOf(" " + a + " ") -
          (" " + key + " ").indexOf(" " + b + " ");
        return d !== 0 ? d : b.length - a.length;
      })
      .forEach(function (k) { groups.push(RELATED_TRADES[k]); });
    // Round-robin across matched trades so "hvac draftsman" keeps
    // related terms from both trades inside the polite fetch cap.
    var out = [], seen = {}, round = 0, added = true;
    while (out.length < cap && added) {
      added = false;
      groups.forEach(function (terms) {
        var term = terms[round];
        if (!term) return;
        added = true; // keep scanning later rounds past skipped terms
        if (out.length >= cap || seen[term] || term === key) return;
        if (term.indexOf(" ") < 0 && own[term]) return;
        seen[term] = true;
        out.push(term);
      });
      round++;
    }
    return out;
  }
  function escapeRegExp(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  function wordStartHit(token, haystack) {
    return new RegExp("(^|[^a-z0-9])" + escapeRegExp(token)).test(haystack);
  }
  function relatedTokens(term) {
    return String(term || "").toLowerCase().split(/[^a-z0-9+#]+/)
      .filter(function (t) { return t.length >= 2; });
  }
  // Specific skill phrases may match in the description when the listing
  // is clearly a trade/engineering role; generic words may not.
  var RELATED_SKILL_PHRASES = { "autocad": 1, "revit": 1, "bim": 1,
    "shop drawings": 1, "building services": 1, "air conditioning": 1,
    "draughtsman": 1, "chiller": 1, "duct": 1, "fire alarm": 1,
    "pipe fitter": 1 };
  var TRADE_CONTEXT = /\b(engineer|engineering|architect|construction|mechanical|electrical|design|draft|cad|bim|hvac|plumbing|technician|drafter|building|facility|facilities|maintenance|project)\b/;
  function relatedScore(job, term) {
    var toks = relatedTokens(term);
    if (!toks.length) return 0;
    var title = String(job.title || "").toLowerCase();
    var cat = ((job.category || "") + " " + (job.tags || []).join(" ")).toLowerCase();
    var company = String(job.company || "").toLowerCase();
    var score = 0, all = true;
    toks.forEach(function (t) {
      var s = 0;
      if (wordStartHit(t, title)) s += 10;
      if (wordStartHit(t, cat)) s += 6;
      if (wordStartHit(t, company)) s += 4;
      if (!s) all = false;
      score += s;
    });
    if (all) return score;
    var desc = String(job.searchText || job.description || "").toLowerCase();
    var phrase = new RegExp("(^|[^a-z0-9])" +
      escapeRegExp(String(term).toLowerCase()) + "([^a-z0-9]|$)");
    if (RELATED_SKILL_PHRASES[String(term).toLowerCase()] &&
        phrase.test(desc) && TRADE_CONTEXT.test(title + " " + cat + " " + company)) {
      return 3;
    }
    return 0;
  }
  // Related jobs from a pooled listing set: best related term per job,
  // exact matches excluded, strongest first. Each result is a copy of
  // the job with relatedTerm/relatedScore for the UI chip.
  function relatedJobs(pool, keyword, exactItems, limit) {
    var terms = relatedTermsFor(keyword);
    if (!terms.length) return [];
    var exactKeys = {};
    (exactItems || []).forEach(function (j) { exactKeys[dedupeKey(j)] = true; });
    var best = {}, order = [];
    terms.forEach(function (term) {
      (pool || []).forEach(function (job) {
        var key = dedupeKey(job);
        if (exactKeys[key]) return;
        var score = relatedScore(job, term);
        if (!score) return;
        if (!best[key]) { best[key] = { job: job, term: term, score: score }; order.push(best[key]); }
        else if (score > best[key].score) { best[key].term = term; best[key].score = score; }
      });
    });
    order.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return String(b.job.posted || "").localeCompare(String(a.job.posted || ""));
    });
    return order.slice(0, limit || 30).map(function (x) {
      var copy = {};
      Object.keys(x.job).forEach(function (k) { copy[k] = x.job[k]; });
      copy.relatedTerm = x.term;
      copy.relatedScore = x.score;
      return copy;
    });
  }
  function dedupeJobs(lists) {
    var seen = {}, out = [];
    (lists || []).forEach(function (list) {
      (list || []).forEach(function (job) {
        var key = dedupeKey(job);
        if (seen[key]) return;
        seen[key] = true;
        out.push(job);
      });
    });
    return out;
  }

  // --- Profile skill keyword match ---
  // Honest keyword overlap only - never a qualification score.
  function parseSkills(skills) {
    var list = Array.isArray(skills) ? skills : String(skills || "").split(/[,;\n/]+/);
    var seen = {}, out = [];
    list.forEach(function (raw) {
      var skill = String(raw || "").trim();
      var key = skill.toLowerCase();
      if (skill.length < 2 || seen[key]) return;
      seen[key] = true;
      out.push(skill);
    });
    return out.slice(0, 30);
  }
  function skillMatches(job, skills) {
    var hay = ((job.title || "") + " " + (job.category || "") + " " +
      (job.tags || []).join(" ") + " " +
      (job.searchText || job.description || "")).toLowerCase();
    return parseSkills(skills).filter(function (skill) {
      var needle = skill.toLowerCase();
      if (hay.indexOf(needle) >= 0) return true;
      var toks = tokens(skill);
      return toks.length > 1 && toks.every(function (t) { return tokenHit(t, hay); });
    });
  }


  // --- Companies hiring now (V0.20) ---
  // The Companies page aggregates the same live listings by employer.
  // Nothing is invented: a company appears only because a listing names it.
  // Strip generic words so "mep company" searches "mep", keeping the
  // user's own casing for the remaining words.
  function cleanCompanyQuery(query) {
    return String(query || "").split(/\s+/)
      .filter(function (w) {
        var key = w.toLowerCase().replace(/[^a-z0-9+#]/g, "");
        return key && !GENERIC_QUERY_WORDS[key];
      }).join(" ").trim();
  }
  // Token match for the local/manual directory: every meaningful token of
  // the cleaned query must appear in the text (word-boundary for short
  // tokens). Empty/generic-only query matches everything.
  function tokenMatchText(text, query) {
    var toks = tokens(cleanCompanyQuery(query));
    if (!toks.length) return true;
    var hay = String(text || "").toLowerCase();
    return toks.every(function (t) { return tokenHit(t, hay); });
  }
  function companyKey(name) {
    return String(name || "").toLowerCase().replace(/\s+/g, " ").trim()
      .replace(/[.,]+$/, "");
  }
  // Group listings by company (case-insensitive). Locations/titles capped
  // for display; count is the real number of matched listings found.
  function aggregateCompanies(jobs, limit) {
    var byKey = {}, order = [];
    (jobs || []).forEach(function (job) {
      var name = String(job.company || "").trim();
      var key = companyKey(name);
      if (!key || key === "company not named") return;
      var c = byKey[key];
      if (!c) {
        c = byKey[key] = { name: name, count: 0, locations: [], titles: [],
          sources: [], listings: [], latestPosted: "" };
        order.push(c);
      }
      c.count++;
      var loc = String(job.location || "").trim();
      if (loc && c.locations.indexOf(loc) < 0 && c.locations.length < 4) c.locations.push(loc);
      var title = String(job.title || "").trim();
      if (title && c.titles.indexOf(title) < 0 && c.titles.length < 3) c.titles.push(title);
      var source = String(job.source || "").trim();
      if (source && c.sources.indexOf(source) < 0) c.sources.push(source);
      if (job.url && c.listings.length < 3) {
        c.listings.push({ title: title, url: job.url, source: source, location: loc });
      }
      if (String(job.posted || "") > c.latestPosted) c.latestPosted = String(job.posted || "");
    });
    order.sort(function (a, b) {
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });
    return order.slice(0, limit || 60);
  }

  // Fetch all sources; one failing must not hide the others.
  // remotiveFetch(query) is injected (AjuaRemotiveJobs.fetchJobs).
  // options: {location, locationMode, worldwide, includeRelated, fetch}
  // V1.3: with includeRelated, each related trade term (capped) is also
  // fetched from Remotive + Jobicy in parallel; Arbeitnow's full feed is
  // fetched once and filtered locally for every term. Exact matches and
  // related work are returned separately (items = exact + related, so
  // save/track/explain lookups keep working on related cards).
  function searchAll(keyword, remotiveFetch, options) {
    options = options || {};
    var place = String(options.location || "").trim();
    var mode = normalizeLocationMode(
      options.worldwide ? "worldwide" : options.locationMode, place);
    if (mode === "worldwide") place = "";
    var relatedTerms = options.includeRelated ? relatedTermsFor(keyword) : [];
    var lists = [], notices = [], tasks = [], anySourceOk = false;
    function addTask(promise, failNotice) {
      tasks.push(promise.then(
        function (items) { anySourceOk = true; lists.push(items); },
        function () { if (failNotice) notices.push(failNotice); }
      ));
    }
    if (typeof remotiveFetch === "function") {
      addTask(remotiveFetch(keyword), "Remotive is unavailable right now.");
    }
    addTask(fetchJobicy(keyword, options), "Jobicy is unavailable right now.");
    addTask(fetchArbeitnow(options), "Arbeitnow is unavailable right now.");
    var relatedFailed = false;
    relatedTerms.forEach(function (term) {
      if (typeof remotiveFetch === "function") {
        tasks.push(remotiveFetch(term).then(
          function (items) { lists.push(items); },
          function () { relatedFailed = true; }));
      }
      tasks.push(fetchJobicy(term, options).then(
        function (items) { lists.push(items); },
        function () { relatedFailed = true; }));
    });
    return Promise.all(tasks).then(function () {
      if (!anySourceOk) {
        throw new Error("Live job sources are unavailable right now. Try again shortly.");
      }
      if (relatedFailed) {
        notices.push("Some related-work searches are unavailable right now.");
      }
      var pool = dedupeJobs(lists);
      // Widen the relevance cap when grouping so in-place jobs are not
      // crowded out, then cap the combined list with local jobs first.
      var exactAll = filterRelevant(pool, keyword);
      var exact = exactAll.slice(0, mode === "worldwide" ? 60 : 200);
      var exactGroups = filterByLocationMode(exact, place, mode);
      if (exactGroups.grouped) {
        exact = exactGroups.local.concat(exactGroups.related)
          .slice(0, Math.max(60, exactGroups.local.length));
        exactGroups = filterByLocationMode(exact, place, mode);
      }
      var related = relatedTerms.length
        ? relatedJobs(pool, keyword, exactAll, 30) : [];
      var relatedGroups = filterByLocationMode(related, place, mode);
      if (relatedGroups.grouped) {
        related = relatedGroups.local.concat(relatedGroups.related);
        relatedGroups = filterByLocationMode(related, place, mode);
      }
      return {
        items: exact.concat(related),
        exactItems: exact,
        relatedItems: related,
        relatedTerms: relatedTerms,
        groups: exactGroups,
        exactGroups: exactGroups,
        relatedGroups: relatedGroups,
        locationMode: mode,
        worldwide: mode === "worldwide",
        place: place,
        notices: notices,
      };
    });
  }

  var api = {
    ARBEITNOW_URL: ARBEITNOW_URL,
    mapArbeitnowJob: mapArbeitnowJob,
    mapArbeitnowResponse: mapArbeitnowResponse,
    fetchArbeitnow: fetchArbeitnow,
    JOBICY_URL: JOBICY_URL,
    mapJobicyJob: mapJobicyJob,
    mapJobicyResponse: mapJobicyResponse,
    fetchJobicy: fetchJobicy,
    scamCheck: scamCheck,
    tokens: tokens,
    relevance: relevance,
    filterRelevant: filterRelevant,
    mergeJobs: mergeJobs,
    placeTerms: placeTerms,
    isLocationMatch: isLocationMatch,
    groupJobsByLocation: groupJobsByLocation,
    LOCATION_MODES: LOCATION_MODES,
    isWorldwidePlace: isWorldwidePlace,
    normalizeLocationMode: normalizeLocationMode,
    isRemoteJob: isRemoteJob,
    filterByLocationMode: filterByLocationMode,
    RELATED_TRADES: RELATED_TRADES,
    relatedTermsFor: relatedTermsFor,
    relatedScore: relatedScore,
    relatedJobs: relatedJobs,
    dedupeJobs: dedupeJobs,
    parseSkills: parseSkills,
    skillMatches: skillMatches,
    cleanCompanyQuery: cleanCompanyQuery,
    tokenMatchText: tokenMatchText,
    aggregateCompanies: aggregateCompanies,
    searchAll: searchAll,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaLiveJobs = api;
})(typeof window !== "undefined" ? window : globalThis);
