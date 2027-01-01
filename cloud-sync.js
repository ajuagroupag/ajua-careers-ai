// AJUA Careers AI V0.17 - cloud sync for saved jobs + application tracking.
// Talks to the narrow RPCs from migration 005 via the Supabase auth client.
// If the migration has not been applied yet, calls fail with a friendly
// "Cloud sync updating" error so local use keeps working.
(function (global) {
  "use strict";

  var MAX_ITEMS = 200;
  var MAX_BYTES = 262144; // 256 KB, mirrors migration 005
  var APPLICATION_STATUSES = [
    "Planned", "Applied", "Interview", "Offer",
    "Rejected", "Withdrawn", "Closed",
  ];

  function text(value, max) {
    return typeof value === "string" ? value.trim().slice(0, max || 500) : "";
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

  // Keep only the fields we sync; drop anything else a listing carried.
  function sanitizeSavedJob(job) {
    if (!job || typeof job !== "object") return null;
    var title = text(job.title, 300);
    var url = safeUrl(job.url);
    if (!title || !url) return null;
    return {
      id: text(job.id, 200) || url,
      title: title,
      company: text(job.company, 300) || "Company not named",
      location: text(job.location, 200) || "Remote",
      type: text(job.type, 100),
      category: text(job.category, 100),
      salary: text(job.salary, 100),
      posted: text(job.posted, 20),
      url: url,
      source: text(job.source, 50) || "Remotive",
      savedAt: text(job.savedAt, 40),
    };
  }

  function sanitizeApplication(app) {
    if (!app || typeof app !== "object") return null;
    var title = text(app.title, 300);
    if (!title) return null;
    var status = APPLICATION_STATUSES.indexOf(app.status) >= 0 ? app.status : "Planned";
    return {
      id: text(app.id, 200) || title + "|" + text(app.company, 300),
      title: title,
      company: text(app.company, 300),
      url: safeUrl(app.url),
      status: status,
      date: /^\d{4}-\d{2}-\d{2}$/.test(app.date || "") ? app.date : "",
      notes: text(app.notes, 5000),
      source: text(app.source, 50),
      updatedAt: text(app.updatedAt, 40),
    };
  }

  function sanitizeList(items, sanitize) {
    var seen = {};
    var out = [];
    (Array.isArray(items) ? items : []).forEach(function (item) {
      var clean = sanitize(item);
      if (!clean || seen[clean.id] || out.length >= MAX_ITEMS) return;
      seen[clean.id] = true;
      out.push(clean);
    });
    return out;
  }

  var sanitizeSavedJobs = function (items) { return sanitizeList(items, sanitizeSavedJob); };
  var sanitizeApplications = function (items) { return sanitizeList(items, sanitizeApplication); };

  function payloadBytes(items) {
    var json = JSON.stringify(items);
    return typeof TextEncoder !== "undefined"
      ? new TextEncoder().encode(json).length
      : json.length;
  }

  function checkSize(items) {
    if (items.length > MAX_ITEMS) {
      throw new Error("Cloud sync limit reached (" + MAX_ITEMS + " items). Remove some first.");
    }
    if (payloadBytes(items) > MAX_BYTES) {
      throw new Error("Cloud sync payload too large (256 KB limit). Shorten notes or remove items.");
    }
    return items;
  }

  // PostgREST returns 404 / PGRST202 when the RPC does not exist yet.
  function isMissingMigration(err) {
    if (!err) return false;
    if (err.status === 404) return true;
    var msg = String(err.message || "") + " " + String(err.code || "");
    return /PGRST202|Could not find the function|does not exist/i.test(msg);
  }

  function friendlyError(err) {
    if (isMissingMigration(err)) {
      var e = new Error("Cloud sync updating — try later. Your local copy is unchanged.");
      e.code = "CLOUD_SYNC_UPDATING";
      return e;
    }
    if (/revision_conflict/i.test(String(err && err.message))) {
      var c = new Error("Changed on another device. Reload to get the latest copy, then retry.");
      c.code = "REVISION_CONFLICT";
      return c;
    }
    return err instanceof Error ? err : new Error(String(err));
  }

  // client: AjuaSupabaseAuth client with rpc(name, body).
  function createCloudSync(client) {
    function call(name, body) {
      return client.rpc(name, body || {}).catch(function (err) {
        throw friendlyError(err);
      });
    }
    return {
      getSavedJobs: function () {
        return call("get_my_saved_jobs").then(function (r) {
          return { items: sanitizeSavedJobs(r && r.items), revision: (r && r.revision) || 0 };
        });
      },
      saveSavedJobs: function (items, expectedRevision) {
        var clean;
        try { clean = checkSize(sanitizeSavedJobs(items)); }
        catch (e) { return Promise.reject(e); }
        return call("save_my_saved_jobs", {
          p_items: clean, p_expected_revision: expectedRevision || 0,
        }).then(function (r) {
          return { items: clean, revision: (r && r.revision) || 0,
            quotaUsedBytes: r && r.quota_used_bytes, quotaLimitBytes: r && r.quota_limit_bytes };
        });
      },
      getApplications: function () {
        return call("get_my_applications").then(function (r) {
          return { items: sanitizeApplications(r && r.items), revision: (r && r.revision) || 0 };
        });
      },
      saveApplications: function (items, expectedRevision) {
        var clean;
        try { clean = checkSize(sanitizeApplications(items)); }
        catch (e) { return Promise.reject(e); }
        return call("save_my_applications", {
          p_items: clean, p_expected_revision: expectedRevision || 0,
        }).then(function (r) {
          return { items: clean, revision: (r && r.revision) || 0,
            quotaUsedBytes: r && r.quota_used_bytes, quotaLimitBytes: r && r.quota_limit_bytes };
        });
      },
    };
  }

  // Assemble the account export document from already-fetched pieces.
  function buildExport(parts) {
    parts = parts || {};
    return {
      product: "AJUA Careers AI",
      exportedAt: parts.exportedAt || new Date().toISOString(),
      accountEmail: text(parts.accountEmail, 320),
      profile: parts.profile || null,
      profileRevision: parts.profileRevision || 0,
      primaryReviewedText: typeof parts.primaryReviewedText === "string"
        ? parts.primaryReviewedText : null,
      primaryReviewedTextRevision: parts.primaryReviewedTextRevision || 0,
      savedJobs: sanitizeSavedJobs(parts.savedJobs),
      applications: sanitizeApplications(parts.applications),
      note: "Original CV files stay on your device and are not part of cloud data.",
    };
  }

  var api = {
    MAX_ITEMS: MAX_ITEMS,
    MAX_BYTES: MAX_BYTES,
    APPLICATION_STATUSES: APPLICATION_STATUSES,
    sanitizeSavedJob: sanitizeSavedJob,
    sanitizeSavedJobs: sanitizeSavedJobs,
    sanitizeApplication: sanitizeApplication,
    sanitizeApplications: sanitizeApplications,
    payloadBytes: payloadBytes,
    isMissingMigration: isMissingMigration,
    friendlyError: friendlyError,
    createCloudSync: createCloudSync,
    buildExport: buildExport,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaCloudSync = api;
})(typeof window !== "undefined" ? window : globalThis);
