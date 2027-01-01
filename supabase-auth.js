// AJUA Careers AI V0.7 - Supabase Auth client (development only).
// Email + password with email confirmation. No magic links, no phone OTP.
// The publishable key is safe for browsers when RLS is enabled;
// never put the secret/service-role key or database password here.
(function (global) {
  "use strict";

  var CONFIG = {
    url: "https://zcvcbogbyywpwoigifdu.supabase.co",
    publishableKey: "sb_publishable_qI6mJIYehFHVRqlapSZt5A_IZ4HDFrQ",
    // Dev only: confirmation/reset emails return to the local auth page.
    redirectTo: (typeof location !== "undefined" ? location.origin + location.pathname.replace(/[^/]*$/, "") + "auth.html" : "http://127.0.0.1:4178/auth.html"),
  };

  var SESSION_KEY = "ajua-careers-v07-session";

  function validatePassword(password) {
    // Mirrors the Supabase dashboard policy set on 2027-01-01:
    // minimum 10 characters, lowercase + uppercase + digits.
    if (typeof password !== "string" || password.length < 10) {
      return "Password must be at least 10 characters.";
    }
    if (!/[a-z]/.test(password)) return "Password needs a lowercase letter.";
    if (!/[A-Z]/.test(password)) return "Password needs an uppercase letter.";
    if (!/[0-9]/.test(password)) return "Password needs a digit.";
    return null;
  }

  function validateEmail(email) {
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Enter a valid email address.";
    }
    return null;
  }

  function createClient(options) {
    options = options || {};
    var baseUrl = (options.url || CONFIG.url).replace(/\/$/, "");
    var apiKey = options.publishableKey || CONFIG.publishableKey;
    var fetchImpl = options.fetch || global.fetch;
    var storage = options.storage || global.localStorage;

    function request(path, body, accessToken) {
      var headers = {
        apikey: apiKey,
        "Content-Type": "application/json",
      };
      if (accessToken) headers.Authorization = "Bearer " + accessToken;
      return fetchImpl(baseUrl + path, {
        method: "POST",
        headers: headers,
        body: JSON.stringify(body || {}),
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) {
            var message = data.msg || data.message || data.error_description ||
              data.error || ("Request failed (" + res.status + ")");
            var err = new Error(message);
            err.status = res.status;
            err.code = data.code || data.error_code || null;
            throw err;
          }
          return data;
        });
      });
    }

    function saveSession(session) {
      if (session && session.access_token) {
        storage.setItem(SESSION_KEY, JSON.stringify({
          accessToken: session.access_token,
          refreshToken: session.refresh_token || null,
          expiresAt: session.expires_at || null,
          user: session.user ? { id: session.user.id, email: session.user.email } : null,
        }));
      }
    }

    return {
      // Returns { needsConfirmation: true } when email confirmation is
      // required before the first sign-in (no session is issued yet).
      signUp: function (email, password) {
        var problem = validateEmail(email) || validatePassword(password);
        if (problem) return Promise.reject(new Error(problem));
        return request("/auth/v1/signup?redirect_to=" + encodeURIComponent(options.redirectTo || CONFIG.redirectTo), {
          email: email.trim().toLowerCase(),
          password: password,
        }).then(function (data) {
          if (data.access_token) {
            saveSession(data);
            return { needsConfirmation: false, user: data.user || null };
          }
          return { needsConfirmation: true, user: data.user || data };
        });
      },

      signIn: function (email, password) {
        var problem = validateEmail(email);
        if (problem) return Promise.reject(new Error(problem));
        return request("/auth/v1/token?grant_type=password", {
          email: email.trim().toLowerCase(),
          password: password,
        }).then(function (data) {
          saveSession(data);
          return { user: data.user || null };
        });
      },

      resendConfirmation: function (email) {
        return request("/auth/v1/resend?redirect_to=" + encodeURIComponent(options.redirectTo || CONFIG.redirectTo), {
          type: "signup",
          email: String(email || "").trim().toLowerCase(),
        });
      },

      requestPasswordReset: function (email) {
        return request("/auth/v1/recover?redirect_to=" + encodeURIComponent(options.redirectTo || CONFIG.redirectTo), {
          email: String(email || "").trim().toLowerCase(),
        });
      },

      signOut: function () {
        var session = this.currentSession();
        storage.removeItem(SESSION_KEY);
        if (!session || !session.accessToken) return Promise.resolve();
        return request("/auth/v1/logout", {}, session.accessToken)
          .catch(function () { /* local session is already cleared */ });
      },

      currentSession: function () {
        try {
          var raw = storage.getItem(SESSION_KEY);
          return raw ? JSON.parse(raw) : null;
        } catch (e) {
          return null;
        }
      },

      deviceId: function () {
        var key = "ajua-careers-v07-device";
        var existing = storage.getItem(key);
        if (existing) return existing;
        var id = "web-" + (global.crypto && global.crypto.randomUUID
          ? global.crypto.randomUUID()
          : Date.now().toString(36) + Math.random().toString(36).slice(2));
        storage.setItem(key, id);
        return id;
      },

      // Creates quota ledger + profile + device rows on first sign-in.
      ensureWorkspace: function () {
        var session = this.currentSession();
        if (!session || !session.accessToken) {
          return Promise.reject(new Error("Sign in first."));
        }
        return request("/rest/v1/rpc/ensure_my_workspace",
          { p_device_id: this.deviceId() }, session.accessToken);
      },

      rpc: function (name, body) {
        var session = this.currentSession();
        if (!session || !session.accessToken) {
          return Promise.reject(new Error("Sign in first."));
        }
        return request("/rest/v1/rpc/" + name, body || {}, session.accessToken);
      },
      getWorkspace: function () { return this.rpc("get_my_workspace"); },
      saveProfile: function (profile, expectedRevision) {
        return this.rpc("save_my_profile", {
          p_full_name: profile.fullName || "",
          p_job_title: profile.jobTitle || "",
          p_location: profile.location || "",
          p_skills: profile.skills || "",
          p_expected_revision: expectedRevision || 0,
        });
      },
      savePrimaryResume: function (reviewedText, expectedRevision) {
        return this.rpc("save_my_primary_resume", {
          p_reviewed_text: reviewedText,
          p_expected_revision: expectedRevision || 0,
        });
      },

      refreshSession: function () {
        var session = this.currentSession();
        if (!session || !session.refreshToken) return Promise.resolve(null);
        var self = this;
        return request("/auth/v1/token?grant_type=refresh_token",
          { refresh_token: session.refreshToken }).then(function (data) {
            saveSession(data); return self.currentSession();
          }).catch(function () { return null; });
      },
      revokeDevice: function (deviceId) {
        return this.rpc("revoke_my_device", { p_device_id: deviceId });
      },

      isEmailVerified: function (user) {
        return Boolean(user && (user.email_confirmed_at || user.confirmed_at));
      },
    };
  }

  var api = {
    CONFIG: CONFIG,
    SESSION_KEY: SESSION_KEY,
    validateEmail: validateEmail,
    validatePassword: validatePassword,
    createClient: createClient,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaSupabaseAuth = api;
})(typeof window !== "undefined" ? window : globalThis);
