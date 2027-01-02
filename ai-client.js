// AJUA Careers AI V1.4 - Frontend client for the AI gateway Edge Function.
//
// The Gemini API key NEVER ships to the browser. This client only sends the
// signed-in user's Supabase session token to our own Edge Function
// (backend/edge-functions/ai-gateway), which holds the key as a server-side
// secret. Until that function is deployed, every call fails gracefully with
// an "AI not enabled yet" message the UI can show as-is.
(function (global) {
  "use strict";

  var FUNCTION_PATH = "/functions/v1/ai-gateway";
  var ACTIONS = ["cv_draft", "match_explain", "search_suggest", "results_summary", "interview_feedback"];

  function notEnabledError() {
    var err = new Error("AI is not enabled yet. This feature will switch on once the AI gateway is deployed.");
    err.code = "AI_NOT_ENABLED";
    return err;
  }

  // options: { fetch, supabaseUrl, publishableKey, getAccessToken }
  // Defaults read from window.AjuaSupabaseAuth when available.
  function createAiClient(options) {
    options = options || {};
    var fetchImpl = options.fetch || global.fetch;
    var auth = global.AjuaSupabaseAuth || null;
    var baseUrl = (options.supabaseUrl || (auth && auth.CONFIG.url) || "").replace(/\/$/, "");
    var publishableKey = options.publishableKey || (auth && auth.CONFIG.publishableKey) || "";
    var getAccessToken = options.getAccessToken || function () {
      if (!auth) return null;
      var session = auth.createClient().currentSession();
      return session ? session.accessToken : null;
    };

    function call(action, payload) {
      if (!ACTIONS.includes(action)) {
        return Promise.reject(new Error("Unknown AI action: " + action));
      }
      var token = getAccessToken();
      if (!token) {
        var err = new Error("Sign in to use AI features.");
        err.code = "AI_SIGN_IN_REQUIRED";
        return Promise.reject(err);
      }
      if (!baseUrl || typeof fetchImpl !== "function") {
        return Promise.reject(notEnabledError());
      }
      return fetchImpl(baseUrl + FUNCTION_PATH, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: publishableKey,
          Authorization: "Bearer " + token,
        },
        body: JSON.stringify({ action: action, payload: payload || {} }),
      }).then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (res.status === 404) throw notEnabledError();
          if (!res.ok) {
            var message = data.error || data.message ||
              ("AI request failed (" + res.status + ").");
            var err = new Error(message);
            err.status = res.status;
            err.code = data.code || null;
            throw err;
          }
          return data;
        });
      }, function () {
        // Network failure / function unreachable: treat as not enabled yet
        // rather than surfacing a raw fetch error to the user.
        throw notEnabledError();
      });
    }

    return {
      call: call,
      // Draft CV/application text from supplied facts only.
      cvDraft: function (payload) { return call("cv_draft", payload); },
      // Explain how a job matches the supplied profile/resume facts.
      matchExplain: function (payload) { return call("match_explain", payload); },
      // Turn a free-text request into search suggestions (never listings).
      searchSuggest: function (payload) { return call("search_suggest", payload); },
      // Summarize real listings already shown to the user.
      resultsSummary: function (payload) { return call("results_summary", payload); },
      // Interview practice feedback from the user's own answer + facts.
      interviewFeedback: function (payload) { return call("interview_feedback", payload); },
    };
  }

  var api = { ACTIONS: ACTIONS, createAiClient: createAiClient };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaAiClient = api;
})(typeof window !== "undefined" ? window : globalThis);
