// AJUA Careers AI V0.16 - Live remote jobs via the Remotive public API.
// Browser-safe: no API key. Remotive sends CORS "*", so this works from
// GitHub Pages. Listings belong to Remotive; always link back to the source
// and show the "Jobs via Remotive" attribution in the UI.
(function (global) {
  "use strict";

  var API_BASE = "https://remotive.com/api/remote-jobs";
  var DEFAULT_LIMIT = 20;
  var MAX_LIMIT = 50;

  function buildUrl(query, limit) {
    var q = typeof query === "string" ? query.trim() : "";
    var n = Number(limit);
    if (!Number.isFinite(n) || n < 1) n = DEFAULT_LIMIT;
    n = Math.min(Math.floor(n), MAX_LIMIT);
    var url = API_BASE + "?limit=" + n;
    if (q) url += "&search=" + encodeURIComponent(q);
    return url;
  }

  // Remotive descriptions are HTML. We only ever show a short plain-text
  // excerpt, so strip tags and decode the common entities. The result is
  // still escaped again by the UI before insertion.
  function stripHtml(html) {
    if (typeof html !== "string") return "";
    return html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/&nbsp;/gi, " ")
      .replace(/&amp;/gi, "&")
      .replace(/&lt;/gi, "<")
      .replace(/&gt;/gi, ">")
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function excerpt(text, max) {
    var t = typeof text === "string" ? text : "";
    var limit = max || 240;
    if (t.length <= limit) return t;
    return t.slice(0, limit).replace(/\s+\S*$/, "") + "…";
  }

  function safeUrl(url) {
    if (typeof url !== "string") return "";
    try {
      var parsed = new URL(url);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? url : "";
    } catch (e) {
      return "";
    }
  }

  function formatType(jobType) {
    if (typeof jobType !== "string" || !jobType) return "Remote";
    return jobType
      .split("_")
      .map(function (part) {
        return part ? part.charAt(0).toUpperCase() + part.slice(1) : part;
      })
      .join(" ");
  }

  // Map one Remotive job record to the shape the Jobs page renders.
  // Returns null for records without a usable title or apply link.
  function mapJob(raw) {
    if (!raw || typeof raw !== "object") return null;
    var title = typeof raw.title === "string" ? raw.title.trim() : "";
    var url = safeUrl(raw.url);
    if (!title || !url) return null;
    var posted = "";
    if (typeof raw.publication_date === "string") {
      var date = new Date(raw.publication_date);
      if (!Number.isNaN(date.getTime())) posted = date.toISOString().slice(0, 10);
    }
    return {
      id: "remotive-" + String(raw.id != null ? raw.id : url),
      title: title,
      company: typeof raw.company_name === "string" && raw.company_name.trim()
        ? raw.company_name.trim()
        : "Company not named",
      location: typeof raw.candidate_required_location === "string" && raw.candidate_required_location.trim()
        ? raw.candidate_required_location.trim()
        : "Remote",
      type: formatType(raw.job_type),
      category: typeof raw.category === "string" ? raw.category : "",
      tags: Array.isArray(raw.tags) ? raw.tags.filter(function (t) { return typeof t === "string"; }) : [],
      salary: typeof raw.salary === "string" ? raw.salary.trim() : "",
      posted: posted,
      url: url,
      description: excerpt(stripHtml(raw.description)),
      searchText: stripHtml(raw.description),
      remote: true,
      source: "Remotive",
      live: true,
    };
  }

  function mapResponse(data) {
    var jobs = data && Array.isArray(data.jobs) ? data.jobs : [];
    return jobs.map(mapJob).filter(Boolean);
  }

  // fetchImpl is injectable so unit tests never touch the network.
  function fetchJobs(query, options) {
    options = options || {};
    var fetchImpl = options.fetch || global.fetch;
    if (typeof fetchImpl !== "function") {
      return Promise.reject(new Error("Live job search is not available in this browser."));
    }
    return fetchImpl(buildUrl(query, options.limit), {
      method: "GET",
      headers: { Accept: "application/json" },
    }).then(function (res) {
      if (!res.ok) {
        throw new Error("Remotive job search failed (" + res.status + "). Try again shortly.");
      }
      return res.json();
    }).then(mapResponse);
  }

  var api = {
    API_BASE: API_BASE,
    buildUrl: buildUrl,
    stripHtml: stripHtml,
    excerpt: excerpt,
    mapJob: mapJob,
    mapResponse: mapResponse,
    fetchJobs: fetchJobs,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaRemotiveJobs = api;
})(typeof window !== "undefined" ? window : globalThis);
