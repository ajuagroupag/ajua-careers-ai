// AJUA Careers AI V1.4 - Saved job searches / job alerts (pure module).
// No network, no DOM, no auto-send: this module only stores saved
// searches, diffs a fresh result list against what was already seen,
// and builds notification text / share links for the UI to use.
// Storage is injectable ({getItem,setItem}); in the browser it defaults
// to localStorage, elsewhere to a per-store in-memory fallback.
//
// First-check rule: the first recordCheck() after save() is a baseline.
// Current listings are recorded as seen and newJobs stays empty, so an
// alert only ever reports jobs that appeared AFTER the search was saved.
(function (global) {
  "use strict";

  var STORAGE_KEY = "ajua-saved-searches-v1";
  var MAX_SAVED = 10;    // saved searches per user (free tier, local)
  var MAX_SEEN = 500;    // listing ids remembered per search
  var MAX_NEW = 50;      // unacknowledged new jobs kept per search
  var LOCATION_MODES = ["worldwide", "place", "exact", "remote"];

  function cleanText(value) {
    return typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";
  }
  function isWorldwidePlace(place) {
    var raw = cleanText(place).toLowerCase().replace(/[^a-z ]+/g, " ")
      .replace(/\s+/g, " ").trim();
    return ["worldwide", "world wide", "all countries", "anywhere",
      "global", "remote worldwide", "world"].indexOf(raw) >= 0;
  }
  // Same mode meanings as live-jobs.js: worldwide / place (typed place
  // first, others below) / exact (typed place only) / remote (typed
  // place first, then remote only). A place mode with no typed place,
  // or a typed "Worldwide", normalizes to worldwide with no location.
  function normalizeSearch(search) {
    search = search || {};
    var keyword = cleanText(search.keyword);
    var location = cleanText(search.location);
    var mode = LOCATION_MODES.indexOf(search.locationMode) >= 0
      ? search.locationMode : (location ? "place" : "worldwide");
    if (isWorldwidePlace(location) || (mode !== "worldwide" && !location)) {
      mode = "worldwide";
    }
    if (mode === "worldwide") location = "";
    return {
      keyword: keyword,
      location: location,
      locationMode: mode,
      includeRelated: search.includeRelated === true,
    };
  }
  function dedupeKey(normalized) {
    return [normalized.keyword.toLowerCase(), normalized.locationMode,
      normalized.location.toLowerCase(),
      normalized.includeRelated ? "related" : "exact-only"].join("|");
  }
  // Deterministic id from the dedupe key (FNV-1a), so re-saving the
  // same search after removing it reuses the same id.
  function alertId(normalized) {
    var key = dedupeKey(normalized), hash = 0x811c9dc5;
    for (var i = 0; i < key.length; i++) {
      hash ^= key.charCodeAt(i);
      hash = (hash * 0x01000193) >>> 0;
    }
    return "alert-" + hash.toString(36);
  }
  function toIso(now) {
    var d = now instanceof Date ? now
      : (typeof now === "number" || typeof now === "string" ? new Date(now) : new Date());
    return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
  }
  // A listing is identified by its id, falling back to its URL.
  // Listings with neither cannot be diffed and are ignored.
  function listingId(item) {
    if (!item || typeof item !== "object") return "";
    var id = item.id != null ? String(item.id).trim() : "";
    return id || cleanText(item.url);
  }
  // Keep only display fields in stored newJobs, so a large listing
  // (description/searchText) never bloats local storage.
  function snapshot(item) {
    var out = { id: listingId(item) };
    ["title", "company", "location", "type", "posted", "url", "source",
      "relatedTerm"].forEach(function (field) {
      var value = cleanText(item[field]);
      if (value) out[field] = value;
    });
    return out;
  }
  function copySaved(saved) {
    return {
      id: saved.id,
      keyword: saved.keyword,
      location: saved.location,
      locationMode: saved.locationMode,
      includeRelated: saved.includeRelated,
      createdAt: saved.createdAt,
      lastCheckedAt: saved.lastCheckedAt,
      seenIds: saved.seenIds.slice(),
      newJobs: saved.newJobs.map(function (job) {
        var copy = {};
        Object.keys(job).forEach(function (k) { copy[k] = job[k]; });
        return copy;
      }),
    };
  }
  // Repair one stored entry; returns null for anything unusable.
  function sanitizeSaved(raw) {
    if (!raw || typeof raw !== "object") return null;
    var normalized = normalizeSearch(raw);
    if (!normalized.keyword) return null;
    var seenIds = Array.isArray(raw.seenIds)
      ? raw.seenIds.map(function (id) { return String(id); }).filter(Boolean)
      : [];
    var newJobs = Array.isArray(raw.newJobs)
      ? raw.newJobs.filter(function (job) { return listingId(job); })
          .map(snapshot).slice(0, MAX_NEW)
      : [];
    return {
      id: cleanText(raw.id) || alertId(normalized),
      keyword: normalized.keyword,
      location: normalized.location,
      locationMode: normalized.locationMode,
      includeRelated: normalized.includeRelated,
      createdAt: cleanText(raw.createdAt) || toIso(),
      lastCheckedAt: cleanText(raw.lastCheckedAt) || null,
      seenIds: seenIds.slice(-MAX_SEEN),
      newJobs: newJobs,
    };
  }

  function memoryStorage() {
    var data = {};
    return {
      getItem: function (key) {
        return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
      },
      setItem: function (key, value) { data[key] = String(value); },
    };
  }
  function defaultStorage() {
    try {
      var ls = global.localStorage;
      if (ls && typeof ls.getItem === "function" && typeof ls.setItem === "function") {
        return ls;
      }
    } catch (e) { /* localStorage can throw in some privacy modes */ }
    return memoryStorage();
  }

  function createAlertStore(storage) {
    var store = storage && typeof storage.getItem === "function" &&
      typeof storage.setItem === "function" ? storage : defaultStorage();
    var saved = load();

    function load() {
      var parsed = null;
      try { parsed = JSON.parse(store.getItem(STORAGE_KEY) || "null"); }
      catch (e) { parsed = null; } // corrupted storage -> start empty
      if (!Array.isArray(parsed)) return [];
      var out = [], keys = {};
      parsed.forEach(function (raw) {
        var entry = sanitizeSaved(raw);
        if (!entry || out.length >= MAX_SAVED) return;
        var key = dedupeKey(entry);
        if (keys[key]) return;
        keys[key] = true;
        out.push(entry);
      });
      return out;
    }
    function persist() {
      // Best effort: quota/privacy failures must not break the session;
      // the in-memory list stays authoritative until reload.
      try { store.setItem(STORAGE_KEY, JSON.stringify(saved)); } catch (e) {}
    }
    function find(id) {
      for (var i = 0; i < saved.length; i++) {
        if (saved[i].id === id) return saved[i];
      }
      return null;
    }
    function addSeen(entry, ids) {
      ids.forEach(function (id) {
        if (id && entry.seenIds.indexOf(id) < 0) entry.seenIds.push(id);
      });
      if (entry.seenIds.length > MAX_SEEN) {
        entry.seenIds = entry.seenIds.slice(-MAX_SEEN); // keep most recent
      }
    }

    return {
      list: function () { return saved.map(copySaved); },
      get: function (id) {
        var entry = find(id);
        return entry ? copySaved(entry) : null;
      },
      // Save a search; an identical search (normalized keyword +
      // locationMode + location + includeRelated) returns the existing
      // entry unchanged instead of creating a duplicate.
      save: function (search, now) {
        var normalized = normalizeSearch(search);
        if (!normalized.keyword) {
          throw new Error("Enter a job keyword to save this search.");
        }
        var key = dedupeKey(normalized);
        for (var i = 0; i < saved.length; i++) {
          if (dedupeKey(saved[i]) === key) return copySaved(saved[i]);
        }
        if (saved.length >= MAX_SAVED) {
          throw new Error("You can save up to " + MAX_SAVED +
            " job alerts. Remove one first.");
        }
        var entry = {
          id: alertId(normalized),
          keyword: normalized.keyword,
          location: normalized.location,
          locationMode: normalized.locationMode,
          includeRelated: normalized.includeRelated,
          createdAt: toIso(now),
          lastCheckedAt: null,
          seenIds: [],
          newJobs: [],
        };
        saved.push(entry);
        persist();
        return copySaved(entry);
      },
      remove: function (id) {
        for (var i = 0; i < saved.length; i++) {
          if (saved[i].id === id) {
            saved.splice(i, 1);
            persist();
            return true;
          }
        }
        return false;
      },
      // Diff a fresh result list against seenIds (plus jobs already
      // waiting in newJobs, so unacknowledged jobs are not reported
      // twice). First check = baseline: everything current becomes
      // seen, newItems is []. Later checks collect unseen listings
      // into newJobs (newest first, capped; overflow stays unseen and
      // surfaces on a later check once room frees up). New jobs enter
      // seenIds only via markSeen()/clearNew().
      // Returns {newItems, total, baseline, saved}; total = number of
      // unique identifiable listings checked.
      recordCheck: function (id, items, now) {
        var entry = find(id);
        if (!entry) throw new Error("Saved search not found.");
        var unique = [], seenInBatch = {};
        (Array.isArray(items) ? items : []).forEach(function (item) {
          var lid = listingId(item);
          if (!lid || seenInBatch[lid]) return;
          seenInBatch[lid] = true;
          unique.push(item);
        });
        var baseline = !entry.lastCheckedAt;
        var newItems = [];
        if (baseline) {
          addSeen(entry, unique.map(listingId));
          entry.newJobs = [];
        } else {
          var known = {};
          entry.seenIds.forEach(function (seenId) { known[seenId] = true; });
          entry.newJobs.forEach(function (job) { known[job.id] = true; });
          newItems = unique.filter(function (item) {
            return !known[listingId(item)];
          });
          entry.newJobs = newItems.map(snapshot)
            .concat(entry.newJobs).slice(0, MAX_NEW);
        }
        entry.lastCheckedAt = toIso(now);
        persist();
        return {
          newItems: newItems,
          total: unique.length,
          baseline: baseline,
          saved: copySaved(entry),
        };
      },
      // Acknowledge waiting new jobs: they move into seenIds and
      // newJobs clears. Returns the updated entry, or null if missing.
      markSeen: function (id) {
        var entry = find(id);
        if (!entry) return null;
        addSeen(entry, entry.newJobs.map(function (job) { return job.id; }));
        entry.newJobs = [];
        persist();
        return copySaved(entry);
      },
      // Dismiss waiting new jobs without opening them. Same seenIds
      // effect as markSeen, so dismissed jobs are not reported again.
      clearNew: function (id) {
        var entry = find(id);
        if (!entry) return null;
        addSeen(entry, entry.newJobs.map(function (job) { return job.id; }));
        entry.newJobs = [];
        persist();
        return copySaved(entry);
      },
    };
  }

  // Human label, e.g. "MEP draftsman · Dubai only · related work".
  function searchLabel(search) {
    var normalized = normalizeSearch(search);
    if (!normalized.keyword) return "Job alert";
    var place;
    if (normalized.locationMode === "worldwide") place = "Worldwide";
    else if (normalized.locationMode === "exact") place = normalized.location + " only";
    else if (normalized.locationMode === "remote") place = normalized.location + " + remote";
    else place = normalized.location + " first";
    var label = normalized.keyword + " · " + place;
    if (normalized.includeRelated) label += " · related work";
    return label;
  }

  // Pure decision for the UI: notify only with granted permission,
  // alerts not disabled, and at least one genuinely new job.
  function shouldNotify(options) {
    options = options || {};
    return options.permission === "granted" &&
      options.enabled !== false &&
      Number(options.newCount) > 0;
  }

  // Notification title/body for a batch of new jobs. Text only; the UI
  // decides whether/how to show it (see shouldNotify).
  function notificationText(search, newItems) {
    var items = Array.isArray(newItems) ? newItems : [];
    var label = searchLabel(search);
    if (!items.length) {
      return { title: "No new jobs", body: label };
    }
    var title = items.length === 1
      ? "1 new job for " + label
      : items.length + " new jobs for " + label;
    var lines = items.slice(0, 3).map(function (item) {
      var line = cleanText(item && item.title) || "New job";
      var company = cleanText(item && item.company);
      return company ? line + " — " + company : line;
    });
    if (items.length > 3) lines.push("+" + (items.length - 3) + " more");
    return { title: title, body: lines.join("\n") };
  }

  // Share links the user may open themselves. Building a link never
  // sends anything; WhatsApp/email open with the text prefilled and
  // the user presses send.
  function shareLinks(options) {
    options = options || {};
    var title = cleanText(options.title);
    var text = typeof options.text === "string" ? options.text.trim() : "";
    var url = cleanText(options.url);
    var whatsappText = [title, text, url].filter(Boolean).join("\n");
    var emailBody = [text, url].filter(Boolean).join("\n\n");
    return {
      whatsapp: "https://wa.me/?text=" + encodeURIComponent(whatsappText),
      email: "mailto:?subject=" + encodeURIComponent(title || "Job alert") +
        "&body=" + encodeURIComponent(emailBody),
    };
  }

  var api = {
    STORAGE_KEY: STORAGE_KEY,
    MAX_SAVED: MAX_SAVED,
    MAX_SEEN: MAX_SEEN,
    MAX_NEW: MAX_NEW,
    LOCATION_MODES: LOCATION_MODES,
    createAlertStore: createAlertStore,
    normalizeSearch: normalizeSearch,
    listingId: listingId,
    searchLabel: searchLabel,
    shouldNotify: shouldNotify,
    notificationText: notificationText,
    shareLinks: shareLinks,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaAlerts = api;
})(typeof window !== "undefined" ? window : globalThis);
