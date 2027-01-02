// AJUA Careers AI V1.5 - Guided company directory search.
// V1.5 adds a curated "Worldwide — other sectors" careers directory
// (healthcare, logistics, retail, hospitality, IT, food service) so
// the curated links are not construction-only.
// Source: OpenStreetMap via the Overpass API (free, no key).
// Owner flow: 1) What type of company? (construction-related first)
//             2) Which country? (typed name, or Worldwide)
//             3) Search -> companies with every published way to reach
//                them: HR/recruitment email first, then company email,
//                website only when no email is published, plus phone,
//                address and map link when present.
// Contacts are NEVER invented or guessed: only tags actually published
// in OpenStreetMap are shown. Coverage varies by country/category and
// many companies publish no email, so website-only is expected often.
// Attribution: (c) OpenStreetMap contributors, ODbL.
(function (global) {
  "use strict";

  var OVERPASS_URL = "https://overpass-api.de/api/interpreter";
  var RESULT_LIMIT = 100;   // elements requested from Overpass
  var DISPLAY_LIMIT = 60;   // cards shown after dedupe/sort

  // Category definitions. Selectors are Overpass tag filters; a selector
  // is {tag, value} (exact), {tag, valueRegex} or {nameRegex, requireTag}.
  // Construction-related categories come first (owner priority).
  var CATEGORIES = [
    { id: "construction", label: "Construction (general)", group: "Construction-related",
      keyword: "construction",
      selectors: [
        { tag: "office", value: "construction_company" },
        { tag: "craft", value: "builder" },
        { nameRegex: "construction|contracting", requireTag: "office" },
      ] },
    { id: "mep", label: "MEP (Mechanical, Electrical, Plumbing)", group: "Construction-related",
      keyword: "mep",
      selectors: [
        { nameRegex: "MEP|electromechanical|mechanical (and|&) electrical", requireTag: "office" },
        { tag: "craft", value: "hvac" },
      ] },
    { id: "civil", label: "Civil", group: "Construction-related",
      keyword: "civil engineering",
      selectors: [
        { nameRegex: "civil", requireTag: "office", officeIn: "company|construction_company|engineer" },
        { tag: "office", value: "construction_company" },
        { tag: "craft", value: "builder" },
      ] },
    { id: "hvac", label: "HVAC / Air conditioning", group: "Construction-related",
      keyword: "hvac",
      selectors: [
        { tag: "craft", value: "hvac" },
        { nameRegex: "HVAC|air conditioning", requireTag: "office" },
      ] },
    { id: "electrical", label: "Electrical", group: "Construction-related",
      keyword: "electrical",
      selectors: [
        { tag: "craft", value: "electrician" },
        { nameRegex: "electrical", requireTag: "office" },
      ] },
    { id: "plumbing", label: "Plumbing", group: "Construction-related",
      keyword: "plumbing",
      selectors: [
        { tag: "craft", value: "plumber" },
        { nameRegex: "plumbing|sanitary", requireTag: "office" },
      ] },
    { id: "fitout", label: "Fit-out / Interior", group: "Construction-related",
      keyword: "fit out interior",
      selectors: [
        { nameRegex: "fit.?out|interiors|interior design|interior decor", requireTag: "office" },
        { tag: "shop", value: "interior_decoration" },
        { tag: "craft", value: "interior_decorator" },
      ] },
    { id: "architecture", label: "Architecture", group: "Construction-related",
      keyword: "architecture",
      selectors: [{ tag: "office", value: "architect" }] },
    { id: "engineering", label: "Engineering consultancy", group: "Construction-related",
      keyword: "engineering",
      selectors: [
        { tag: "office", value: "engineer" },
        { nameRegex: "engineering consult|consulting engineer", requireTag: "office" },
      ] },
    { id: "materials", label: "Building materials", group: "Construction-related",
      keyword: "building materials",
      selectors: [
        { tag: "shop", value: "building_materials" },
        { tag: "trade", value: "building_materials" },
        { nameRegex: "building materials", requireTag: "office" },
        { nameRegex: "building materials", requireTag: "shop" },
      ] },
    { id: "oilgas", label: "Oil & Gas", group: "Other industries",
      keyword: "oil gas",
      selectors: [
        { nameRegex: "petroleum|oil and gas|oil & gas", requireTag: "office" },
        { tag: "office", value: "oil" },
      ] },
    { id: "marine", label: "Marine / Shipping", group: "Other industries",
      keyword: "marine shipping",
      selectors: [
        { nameRegex: "marine|shipping|maritime", requireTag: "office" },
        { tag: "office", value: "shipping" },
      ] },
    { id: "manufacturing", label: "Manufacturing / Industrial", group: "Other industries",
      keyword: "manufacturing",
      selectors: [
        { tag: "office", value: "industrial" },
        { nameRegex: "manufacturing|industries|factory", requireTag: "office" },
      ] },
    { id: "it", label: "IT / Software", group: "Other industries",
      keyword: "software",
      selectors: [
        { tag: "office", value: "it" },
        { nameRegex: "software|information technology", requireTag: "office" },
      ] },
    { id: "healthcare", label: "Healthcare", group: "Other industries",
      keyword: "healthcare",
      selectors: [
        { tag: "amenity", valueRegex: "hospital|clinic" },
        { tag: "healthcare", valueRegex: "hospital|clinic|centre" },
        { tag: "office", value: "healthcare" },
      ] },
    { id: "hospitality", label: "Hospitality / Hotels", group: "Other industries",
      keyword: "hotel hospitality",
      selectors: [
        { tag: "tourism", value: "hotel" },
        { nameRegex: "hospitality|hotel group", requireTag: "office" },
      ] },
    { id: "retail", label: "Retail / Trading", group: "Other industries",
      keyword: "retail trading",
      selectors: [
        { nameRegex: "trading|retail", requireTag: "office" },
        { tag: "shop", value: "mall" },
      ] },
    { id: "logistics", label: "Logistics / Transport", group: "Other industries",
      keyword: "logistics",
      selectors: [
        { nameRegex: "logistics|freight|transport", requireTag: "office" },
        { tag: "office", value: "logistics" },
      ] },
    { id: "education", label: "Education", group: "Other industries",
      keyword: "education",
      selectors: [
        { tag: "amenity", valueRegex: "school|college|university" },
        { tag: "office", value: "educational_institution" },
      ] },
    { id: "finance", label: "Finance / Banking", group: "Other industries",
      keyword: "finance bank",
      selectors: [
        { tag: "office", valueRegex: "financial|bank|insurance" },
        { tag: "amenity", value: "bank" },
      ] },
    { id: "security", label: "Security", group: "Other industries",
      keyword: "security guard",
      selectors: [
        { nameRegex: "security", requireTag: "office" },
      ] },
    { id: "cleaning", label: "Cleaning / Facilities", group: "Other industries",
      keyword: "cleaner",
      selectors: [
        { nameRegex: "cleaning|facility management|facilities management", requireTag: "office" },
        { tag: "shop", value: "laundry" },
      ] },
    { id: "beauty", label: "Beauty / Salon", group: "Other industries",
      keyword: "salon",
      selectors: [
        { tag: "shop", valueRegex: "hairdresser|beauty" },
        { nameRegex: "salon|beauty", requireTag: "office" },
      ] },
    { id: "other", label: "Other (type a keyword)", group: "Other industries",
      keyword: "",
      selectors: [{ customKeyword: true }] },
  ];

  function categoryById(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i];
    }
    return CATEGORIES[1]; // MEP default
  }

  // Countries offered in the datalist, with ISO 3166-1 alpha-2 codes so
  // the Overpass area lookup uses the fast ISO tag instead of name search.
  var COUNTRIES = [
    ["United Arab Emirates", "AE"], ["Saudi Arabia", "SA"], ["Qatar", "QA"],
    ["Oman", "OM"], ["Kuwait", "KW"], ["Bahrain", "BH"], ["India", "IN"],
    ["Sri Lanka", "LK"], ["Pakistan", "PK"], ["Bangladesh", "BD"],
    ["Nepal", "NP"], ["Philippines", "PH"], ["Singapore", "SG"],
    ["Malaysia", "MY"], ["Indonesia", "ID"], ["Thailand", "TH"],
    ["Vietnam", "VN"], ["China", "CN"], ["Japan", "JP"],
    ["South Korea", "KR"], ["Australia", "AU"], ["New Zealand", "NZ"],
    ["United Kingdom", "GB"], ["Ireland", "IE"], ["Germany", "DE"],
    ["France", "FR"], ["Netherlands", "NL"], ["Spain", "ES"],
    ["Italy", "IT"], ["Poland", "PL"], ["Romania", "RO"],
    ["Turkey", "TR"], ["Egypt", "EG"], ["Nigeria", "NG"],
    ["Kenya", "KE"], ["South Africa", "ZA"], ["Canada", "CA"],
    ["United States", "US"], ["Mexico", "MX"], ["Brazil", "BR"],
  ];
  var COUNTRY_ALIASES = {
    "uae": "United Arab Emirates", "u.a.e": "United Arab Emirates",
    "emirates": "United Arab Emirates", "dubai": "United Arab Emirates",
    "abu dhabi": "United Arab Emirates", "sharjah": "United Arab Emirates",
    "ksa": "Saudi Arabia", "saudi": "Saudi Arabia",
    "uk": "United Kingdom", "u.k": "United Kingdom",
    "england": "United Kingdom", "britain": "United Kingdom",
    "great britain": "United Kingdom", "scotland": "United Kingdom",
    "wales": "United Kingdom",
    "usa": "United States", "u.s.a": "United States", "us": "United States",
    "america": "United States", "united states of america": "United States",
    "korea": "South Korea", "holland": "Netherlands",
    "turkiye": "Turkey", "türkiye": "Turkey",
  };

  function normalizeText(s) {
    return String(s || "").normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  }
  // Resolve a typed country to {name, iso|null}. Unknown names keep the
  // typed name (iso null) and the query falls back to an OSM name area.
  function resolveCountry(input) {
    var raw = String(input || "").trim();
    if (!raw) raw = "United Arab Emirates";
    var key = normalizeText(raw);
    var canonical = COUNTRY_ALIASES[key] || raw;
    for (var i = 0; i < COUNTRIES.length; i++) {
      if (normalizeText(COUNTRIES[i][0]) === normalizeText(canonical)) {
        return { name: COUNTRIES[i][0], iso: COUNTRIES[i][1] };
      }
    }
    return { name: raw, iso: null };
  }

  // Escape a value for an Overpass QL double-quoted string.
  function escapeQL(value) {
    return String(value || "").replace(/\\/g, "\\\\").replace(/"/g, '\\"')
      .replace(/[\r\n]+/g, " ");
  }
  // Escape user text so it is a literal inside an Overpass regex.
  function escapeRegex(value) {
    return String(value || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function selectorQL(sel, areaRef, keyword) {
    var filters = "";
    if (sel.customKeyword) {
      // Other: company-like places whose name contains the keyword.
      filters = '["office"]["name"~"' + escapeQL(escapeRegex(keyword)) + '",i]';
    } else if (sel.nameRegex) {
      if (sel.officeIn) filters += '["office"~"^(' + sel.officeIn + ')$"]';
      else filters += '["' + sel.requireTag + '"]';
      filters += '["name"~"' + escapeQL(sel.nameRegex) + '",i]';
    } else if (sel.valueRegex) {
      filters = '["' + sel.tag + '"~"^(' + sel.valueRegex + ')$"]';
    } else {
      filters = '["' + sel.tag + '"="' + escapeQL(sel.value) + '"]';
    }
    if (keyword && !sel.customKeyword) {
      filters += '["name"~"' + escapeQL(escapeRegex(keyword)) + '",i]';
    }
    filters += '["name"]';
    return "nwr" + areaRef + filters + ";";
  }

  // Build the Overpass QL for one search. options:
  // {categoryId, country (typed), worldwide, keyword}
  function buildQuery(options) {
    options = options || {};
    var cat = categoryById(options.categoryId);
    var keyword = String(options.keyword || "").trim().slice(0, 80);
    var head = "[out:json][timeout:50];";
    var areaRef = "";
    if (!options.worldwide) {
      var country = resolveCountry(options.country);
      if (country.iso) {
        head += 'area["ISO3166-1"="' + country.iso + '"]["admin_level"="2"]->.a;';
      } else {
        head += 'area["name:en"="' + escapeQL(country.name) + '"]["admin_level"="2"]->.a;';
      }
      areaRef = "(area.a)";
    }
    var body = cat.selectors.map(function (sel) {
      return selectorQL(sel, areaRef, keyword);
    }).join("");
    return head + "(" + body + ");out center tags " + RESULT_LIMIT + ";";
  }

  // --- Email classification: HR/recruitment only when the published
  // address itself says so. Never guess an address. ---
  var HR_LOCAL = /(^|[._-])(hr|recruit\w*|careers?|jobs?|hiring|talent|vacanc\w*)([._-]|$)/i;
  function classifyEmail(email) {
    var local = String(email || "").split("@")[0] || "";
    return HR_LOCAL.test(local) ? "hr" : "company";
  }
  function validEmail(s) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(s || "").trim());
  }
  function splitValues(v) {
    return String(v || "").split(/[;,]/).map(function (x) { return x.trim(); })
      .filter(Boolean);
  }
  function normalizeWebsite(v) {
    var raw = splitValues(v)[0] || "";
    if (!raw) return "";
    if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
    try {
      var u = new URL(raw);
      if (u.protocol !== "http:" && u.protocol !== "https:") return "";
      if (!u.hostname.includes(".")) return "";
      return u.href;
    } catch (e) { return ""; }
  }

  var EXCLUDE_NAME = /civil defen[cs]e|ministry of|government of/i;
  function elementToCompany(el, categoryLabel, countryName) {
    var t = (el && el.tags) || {};
    var name = String(t.name || t["name:en"] || "").trim();
    if (!name || EXCLUDE_NAME.test(name)) return null;
    if (t.office === "government") return null;
    var emails = [];
    [t["contact:email"], t.email].forEach(function (v) {
      splitValues(v).forEach(function (e) {
        if (validEmail(e) && emails.indexOf(e.toLowerCase()) < 0) {
          emails.push(e.toLowerCase());
        }
      });
    });
    var hrEmails = emails.filter(function (e) { return classifyEmail(e) === "hr"; });
    var companyEmails = emails.filter(function (e) { return classifyEmail(e) !== "hr"; });
    var website = normalizeWebsite(t["contact:website"] || t.website || t.url || "");
    var phone = splitValues(t["contact:phone"] || t.phone || t["contact:mobile"] || "")[0] || "";
    var city = String(t["addr:city"] || t["addr:town"] || t["addr:village"] || "").trim();
    var addressParts = [
      t["addr:full"] || [t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "),
      t["addr:suburb"] || t["addr:district"] || "",
      city,
      t["addr:state"] || "",
    ].map(function (x) { return String(x || "").trim(); }).filter(Boolean);
    var lat = el.lat != null ? el.lat : (el.center && el.center.lat);
    var lon = el.lon != null ? el.lon : (el.center && el.center.lon);
    return {
      name: name,
      category: categoryLabel || "",
      city: city,
      country: String(t["addr:country"] || countryName || "").trim(),
      address: addressParts.join(", "),
      hrEmails: hrEmails,
      companyEmails: companyEmails,
      website: website,
      phone: phone,
      osmType: el.type || "",
      osmId: el.id || "",
      lat: lat != null ? lat : null,
      lon: lon != null ? lon : null,
      mapUrl: el.type && el.id
        ? "https://www.openstreetmap.org/" + el.type + "/" + el.id : "",
      source: "OpenStreetMap",
    };
  }

  function contactScore(c) {
    return (c.hrEmails.length ? 100 : 0) + (c.companyEmails.length ? 80 : 0) +
      (c.website ? 50 : 0) + (c.phone ? 30 : 0) + (c.address ? 10 : 0);
  }
  // Dedupe by normalized name+city (merge contacts), sort contact-rich
  // first (HR email > company email > website > phone > none).
  function processElements(elements, categoryLabel, countryName) {
    var byKey = {}, order = [];
    (elements || []).forEach(function (el) {
      var c = elementToCompany(el, categoryLabel, countryName);
      if (!c) return;
      var key = normalizeText(c.name) + "|" + normalizeText(c.city);
      var existing = byKey[key];
      if (!existing) { byKey[key] = c; order.push(c); return; }
      ["hrEmails", "companyEmails"].forEach(function (k) {
        c[k].forEach(function (e) {
          if (existing[k].indexOf(e) < 0) existing[k].push(e);
        });
      });
      if (!existing.website) existing.website = c.website;
      if (!existing.phone) existing.phone = c.phone;
      if (!existing.address) existing.address = c.address;
    });
    order.sort(function (a, b) {
      var d = contactScore(b) - contactScore(a);
      return d !== 0 ? d : a.name.localeCompare(b.name);
    });
    return { total: order.length, companies: order.slice(0, DISPLAY_LIMIT) };
  }

  // One Overpass query per search. options.fetch injectable for tests.
  function searchCompanies(options) {
    options = options || {};
    var cat = categoryById(options.categoryId);
    var keyword = String(options.keyword || "").trim();
    if (cat.id === "other" && !keyword) {
      return Promise.reject(new Error(
        "Type a keyword for Other, for example \"steel\" or \"cleaning\"."));
    }
    var fetchImpl = options.fetch || global.fetch;
    if (typeof fetchImpl !== "function") {
      return Promise.reject(new Error("Company search is not available in this browser."));
    }
    var country = options.worldwide ? null : resolveCountry(options.country);
    var ql = buildQuery(options);
    var controller = null, timer = null;
    var init = {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(ql),
    };
    if (typeof AbortController !== "undefined") {
      controller = new AbortController();
      init.signal = controller.signal;
      timer = setTimeout(function () { controller.abort(); }, 65000);
    }
    return fetchImpl(OVERPASS_URL, init).then(function (res) {
      if (timer) clearTimeout(timer);
      if (res.status === 429) {
        throw new Error("The company directory is busy right now (rate limit). " +
          "Wait a minute and press Search again.");
      }
      if (res.status === 504 || res.status === 502) {
        throw new Error("The company directory timed out. Press Search again, " +
          "or pick a single country instead of Worldwide.");
      }
      if (!res.ok) {
        throw new Error("Company search failed (" + res.status + "). Try again shortly.");
      }
      return res.json();
    }).then(function (data) {
      if (data && data.remark && /runtime error|timed out/i.test(data.remark) &&
          !(data.elements || []).length) {
        throw new Error("The company directory timed out. Press Search again, " +
          "or pick a single country instead of Worldwide.");
      }
      var out = processElements(data && data.elements, cat.label,
        country ? country.name : "");
      out.category = cat;
      out.country = country;
      out.worldwide = !!options.worldwide;
      return out;
    }).catch(function (e) {
      if (timer) clearTimeout(timer);
      if (e && e.name === "AbortError") {
        throw new Error("The company directory took too long. Press Search again, " +
          "or pick a single country instead of Worldwide.");
      }
      throw e;
    });
  }


  // --- Curated Gulf construction & MEP employers (V1.2) ---
  // Official careers pages only, each URL verified 2027-01-02 against
  // the employer's own site (search/fetch evidence in V120_NOTES.md).
  // These are curated links, NOT live vacancies and NOT contacts:
  // no emails are listed here. Group/global portals may need a
  // UAE/Gulf filter on the employer's site.
  var CURATED_GULF = [
    { name: "ALEC", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://www.alec.ae/careers", linkKind: "careers", verified: true },
    { name: "ASGC (Al Shafar General Contracting)", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://www.asgcgroup.com/career", linkKind: "careers", verified: true },
    { name: "Khansaheb Group", city: "Dubai", country: "UAE", type: "Civil",
      careersUrl: "https://khansaheb.com/life-at-khansaheb/", linkKind: "careers", verified: true },
    { name: "Dutco Construction Group", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://careers.dutcoconstructiongroup.com/", linkKind: "careers", verified: true },
    { name: "BK Gulf LLC", city: "Dubai", country: "UAE", type: "MEP",
      careersUrl: "https://www.bkgulf.com/careers", linkKind: "careers", verified: true },
    { name: "Trojan Construction Holding", city: "Abu Dhabi", country: "UAE", type: "Construction",
      careersUrl: "https://careers.trojanholding.com/", linkKind: "careers", verified: true },
    { name: "Wade Adams Contracting LLC", city: "Dubai", country: "UAE", type: "Civil",
      careersUrl: "https://wadeadams.com/about-us/careers/", linkKind: "careers", verified: true },
    { name: "CCC (Consolidated Contractors Company)", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://www.ccc.net/careers/", linkKind: "careers", verified: true },
    { name: "Drake & Scull International (DSI)", city: "Dubai", country: "UAE", type: "MEP",
      careersUrl: "https://www.drakescull.com/en/career", linkKind: "careers", verified: true },
    { name: "Emrill Services LLC", city: "Dubai", country: "UAE", type: "Facilities",
      careersUrl: "https://www.emrill.com/careers/", linkKind: "careers", verified: true },
    { name: "Farnek Services LLC", city: "Dubai", country: "UAE", type: "Facilities",
      careersUrl: "https://www.farnek.com/careers/", linkKind: "careers", verified: true },
    { name: "Transguard Group", city: "Dubai", country: "UAE", type: "Facilities",
      careersUrl: "https://transguardgroup.com/interviewwithus", linkKind: "careers", verified: true },
    { name: "Al Naboodah Group", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://alnaboodah.com/en/Careers", linkKind: "careers", verified: true },
    { name: "Shapoorji Pallonji (Mideast)", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://careers.shapoorji.com/", linkKind: "careers", verified: true },
    { name: "Larsen & Toubro (L&T)", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://www.larsentoubro.com/careers", linkKind: "careers", verified: true },
    { name: "China State Construction Middle East (CSCEC ME)", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://www.cscec.ae/china-state-construction-engineering-career-section/", linkKind: "careers", verified: true },
    { name: "AG Engineering & Power Contracting (Al Ghurair)", city: "Dubai", country: "UAE", type: "MEP",
      careersUrl: "https://al-ghurair.com/en/careers", linkKind: "careers", verified: true },
    { name: "Laing O'Rourke Middle East", city: "Dubai", country: "UAE", type: "Construction",
      careersUrl: "https://www.laingorourke.com/careers", linkKind: "careers", verified: true },
  ];

  // --- Curated Worldwide construction & MEP employers (V1.3) ---
  // Owner request: "not only Gulf - bring a Worldwide option too".
  // Official careers pages only, each URL verified 2027-01-02 against
  // the employer's own site (evidence in V130_NOTES.md). Curated links,
  // NOT live vacancies and NOT contacts: no emails are listed here.
  // Balfour Beatty prints its careers URL without a scheme on its own
  // site; https:// is added here so the link opens. WSP/Carrier URLs
  // keep the locale path exactly as their official sites returned it.
  var CURATED_WORLDWIDE = [
    { name: "Bechtel", city: "Reston", country: "United States", type: "Construction",
      careersUrl: "https://jobs.bechtel.com/us/en/search", linkKind: "careers", verified: true },
    { name: "AECOM", city: "Dallas", country: "United States", type: "Engineering consultancy",
      careersUrl: "https://aecom.com/Careers/", linkKind: "careers", verified: true },
    { name: "Jacobs", city: "Dallas", country: "United States", type: "Engineering consultancy",
      careersUrl: "https://careers.jacobs.com/", linkKind: "careers", verified: true },
    { name: "WSP", city: "Montreal", country: "Canada", type: "Engineering consultancy",
      careersUrl: "https://www.wsp.com/en-id/careers/join-our-team", linkKind: "careers", verified: true },
    { name: "Arup", city: "London", country: "United Kingdom", type: "Engineering consultancy",
      careersUrl: "https://www.arup.com/careers/", linkKind: "careers", verified: true },
    { name: "Turner Construction", city: "New York", country: "United States", type: "Construction",
      careersUrl: "https://www.turnerconstruction.com/careers/experienced-professionals", linkKind: "careers", verified: true },
    { name: "Skanska", city: "Stockholm", country: "Sweden", type: "Construction",
      careersUrl: "https://www.skanska.com/group/en/careers/open-positions", linkKind: "careers", verified: true },
    { name: "VINCI", city: "Nanterre", country: "France", type: "Construction",
      careersUrl: "https://www.vinci.com/en/join-us/your-career-vinci", linkKind: "careers", verified: true },
    { name: "STRABAG", city: "Vienna", country: "Austria", type: "Construction",
      careersUrl: "https://karriere.strabag.com/int/your-career-entry/direct-entry", linkKind: "careers", verified: true },
    { name: "HOCHTIEF", city: "Essen", country: "Germany", type: "Construction",
      careersUrl: "https://www.hochtief.com/careers", linkKind: "careers", verified: true },
    { name: "Balfour Beatty", city: "London", country: "United Kingdom", type: "Construction",
      careersUrl: "https://www.balfourbeatty.com/careers", linkKind: "careers", verified: true },
    { name: "Webuild", city: "Milan", country: "Italy", type: "Civil",
      careersUrl: "https://jobs.webuildgroup.com/search/", linkKind: "careers", verified: true },
    { name: "Multiplex", city: "Sydney", country: "Australia", type: "Construction",
      careersUrl: "https://www.multiplex.global/careers/", linkKind: "careers", verified: true },
    { name: "Lendlease", city: "Sydney", country: "Australia", type: "Construction",
      careersUrl: "https://lendlease.wd3.myworkdayjobs.com/lendleasecareers", linkKind: "careers", verified: true },
    { name: "Johnson Controls", city: "Cork", country: "Ireland", type: "MEP",
      careersUrl: "https://jobs.johnsoncontrols.com/about-us", linkKind: "careers", verified: true },
    { name: "Carrier", city: "Palm Beach Gardens", country: "United States", type: "MEP",
      careersUrl: "https://www.carrier.com/commercial/en/us/careers/", linkKind: "careers", verified: true },
    { name: "Trane Technologies", city: "Swords", country: "Ireland", type: "MEP",
      careersUrl: "https://careers.tranetechnologies.com/global/en/search-results", linkKind: "careers", verified: true },
    { name: "ACS Group", city: "Madrid", country: "Spain", type: "Construction",
      careersUrl: "https://www.grupoacs.com/en/about-acs/join-acs-group", linkKind: "careers", verified: true },
  ];

  // --- Curated Worldwide employers, other sectors (V1.5) ---
  // Owner request: expand for all jobs, not construction only.
  // Official careers pages only, each URL copied verbatim from
  // official-site search evidence verified 2027-01-02 (evidence and
  // caveats in V150_NOTES.md; some URLs keep the tracking/pagination
  // parameters the official site returned, rather than guessing a
  // cleaned form). Curated links, NOT live vacancies and NOT
  // contacts: no emails are listed here. UPS and Google were dropped
  // because no clean official careers URL could be verified.
  var CURATED_OTHER = [
    { name: "Mayo Clinic", city: "Rochester", country: "United States", type: "Healthcare",
      careersUrl: "https://jobs.mayoclinic.org/search-jobs/OnDemand", linkKind: "careers", verified: true },
    { name: "Cleveland Clinic", city: "Cleveland", country: "United States", type: "Healthcare",
      careersUrl: "https://jobs.clevelandclinic.org/", linkKind: "careers", verified: true },
    { name: "NHS (NHS Jobs)", city: "London", country: "United Kingdom", type: "Healthcare",
      careersUrl: "https://www.jobs.nhs.uk/candidate/search", linkKind: "careers", verified: true },
    { name: "DHL Group", city: "Bonn", country: "Germany", type: "Logistics",
      careersUrl: "https://careers.dhl.com/global/en/join-our-team", linkKind: "careers", verified: true },
    { name: "FedEx", city: "Memphis", country: "United States", type: "Logistics",
      careersUrl: "https://careers.fedex.com/jobs?sort_by=title", linkKind: "careers", verified: true },
    { name: "Maersk", city: "Copenhagen", country: "Denmark", type: "Logistics",
      careersUrl: "https://www.maersk.com/careers", linkKind: "careers", verified: true },
    { name: "Emirates Group", city: "Dubai", country: "United Arab Emirates", type: "Logistics",
      careersUrl: "https://www.emiratesgroupcareers.com/search-and-apply/?job", linkKind: "careers", verified: true },
    { name: "Amazon", city: "Seattle", country: "United States", type: "Retail",
      careersUrl: "https://jobs-us-west.amazon.com/en/", linkKind: "careers", verified: true },
    { name: "Walmart", city: "Bentonville", country: "United States", type: "Retail",
      careersUrl: "https://careers.walmart.com/us/en/home?sub_id1=recommendations&sub_id2=694462", linkKind: "careers", verified: true },
    { name: "IKEA", city: "Leiden", country: "Netherlands", type: "Retail",
      careersUrl: "https://jobs.ikea.com/en/search-jobs/Job/22908/1", linkKind: "careers", verified: true },
    { name: "Marriott International", city: "Bethesda", country: "United States", type: "Hospitality",
      careersUrl: "https://careers.marriott.com:443/career-journeys/hotel/", linkKind: "careers", verified: true },
    { name: "Hilton", city: "McLean", country: "United States", type: "Hospitality",
      careersUrl: "https://jobs.hilton.com/?tblci=GiCpEAf8Fo2WwKkmB4HCUaX1E9CocHN31XbWE-fv9SLwrCDwjE4ovtn-icmHnN5PMLvCWQ", linkKind: "careers", verified: true },
    { name: "Accor", city: "Issy-les-Moulineaux", country: "France", type: "Hospitality",
      careersUrl: "https://careers.accor.com", linkKind: "careers", verified: true },
    { name: "Microsoft", city: "Redmond", country: "United States", type: "IT",
      careersUrl: "https://apply.careers.microsoft.com/careers?start=0&pid=&sort_by=timestamp", linkKind: "careers", verified: true },
    { name: "IBM", city: "Armonk", country: "United States", type: "IT",
      careersUrl: "https://www.ibm.com/uk-en/careers/areas", linkKind: "careers", verified: true },
    { name: "SAP", city: "Walldorf", country: "Germany", type: "IT",
      careersUrl: "https://careers.sap.com/search/", linkKind: "careers", verified: true },
    { name: "McDonald's", city: "Chicago", country: "United States", type: "Food service",
      careersUrl: "https://careers.mcdonalds.com/jobs/page/3", linkKind: "careers", verified: true },
    { name: "Starbucks", city: "Seattle", country: "United States", type: "Food service",
      careersUrl: "https://apply.starbucks.com/careers?pid=481061484030", linkKind: "careers", verified: true },
  ];

  var api = {
    OVERPASS_URL: OVERPASS_URL,
    CATEGORIES: CATEGORIES,
    COUNTRIES: COUNTRIES,
    categoryById: categoryById,
    resolveCountry: resolveCountry,
    escapeQL: escapeQL,
    escapeRegex: escapeRegex,
    buildQuery: buildQuery,
    classifyEmail: classifyEmail,
    normalizeWebsite: normalizeWebsite,
    elementToCompany: elementToCompany,
    contactScore: contactScore,
    processElements: processElements,
    searchCompanies: searchCompanies,
    CURATED_GULF: CURATED_GULF,
    CURATED_WORLDWIDE: CURATED_WORLDWIDE,
    CURATED_OTHER: CURATED_OTHER,
  };
  global.AjuaCompanies = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
