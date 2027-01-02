// AJUA Careers AI V1.2 - Unified live jobs: Remotive + Arbeitnow + Jobicy.
// V1.2 adds Jobicy (keyless, CORS "*", attribution + original URL kept)
// and a scam-warning-signs detector (never a definitive "scam" label).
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

  // Fetch both sources; one failing must not hide the other.
  // remotiveFetch(query) is injected (AjuaRemotiveJobs.fetchJobs).
  function searchAll(keyword, remotiveFetch, options) {
    options = options || {};
    var jobs = [], notices = [];
    var tasks = [];
    if (typeof remotiveFetch === "function") {
      tasks.push(remotiveFetch(keyword).then(
        function (items) { jobs.push(items); },
        function () { notices.push("Remotive is unavailable right now."); }
      ));
    }
    tasks.push(fetchJobicy(keyword, options).then(
      function (items) { jobs.push(items); },
      function () { notices.push("Jobicy is unavailable right now."); }
    ));
    tasks.push(fetchArbeitnow(options).then(
      function (items) { jobs.push(items); },
      function () { notices.push("Arbeitnow is unavailable right now."); }
    ));
    return Promise.all(tasks).then(function () {
      if (!jobs.length) {
        throw new Error("Live job sources are unavailable right now. Try again shortly.");
      }
      var place = String(options.location || "").trim();
      // Widen the relevance cap when grouping so in-place jobs are not
      // crowded out, then cap the combined list with local jobs first.
      var merged = mergeJobs(jobs, keyword, place ? 200 : 60);
      var groups = groupJobsByLocation(merged, place);
      var items = groups.grouped
        ? groups.local.concat(groups.related).slice(0, Math.max(60, groups.local.length))
        : merged;
      if (groups.grouped) {
        groups = groupJobsByLocation(items, place);
      }
      return { items: items, groups: groups, notices: notices };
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
