// AJUA Careers AI V1.4 - Bring your own AI (BYO) provider keys.
//
// Security model (read before changing):
// - The user's OWN provider API key (Gemini / OpenAI / Claude) is stored
//   ONLY on their device, encrypted at rest with WebCrypto AES-GCM. The
//   device encryption key is generated non-extractable and kept in
//   IndexedDB, so the stored ciphertext cannot be turned back into the
//   API key outside this browser profile.
// - The key is NEVER sent to our Supabase backend, never written to
//   localStorage/sessionStorage in plaintext, and never logged. It is
//   decrypted in memory only for the moment of a direct browser call to
//   the provider the user chose, and that provider bills the user.
// - If IndexedDB/WebCrypto is unavailable, keys fall back to memory only
//   (session-only): nothing persists, and the UI must warn about that.
// - Remove deletes the ciphertext immediately. Clearing site data also
//   deletes everything (device key included), which is by design.
(function (global) {
  "use strict";

  // Connect metadata (V0.19): the AI agents page renders its
  // Connectors-style cards/panels from this, and tests assert it.
  // Account-connect (OAuth / "sign in and use my plan") is NOT available
  // for any provider here and must never be faked:
  // - ChatGPT/OpenAI: plan-usage connect for hosted apps is a limited
  //   partner trial needing OpenAI approval; no client ID, no connect.
  // - Claude: "Sign in with Claude" is identity only and subscription
  //   tokens may not be used in third-party apps.
  // - Gemini: Google sign-in does not grant Gemini API usage.
  // The supported route for all three is the user's own API key below.
  var PROVIDERS = {
    gemini: {
      id: "gemini",
      label: "Gemini",
      connectName: "Gemini",
      description: "Google Gemini models for job-search help, CV drafting and match explanations.",
      defaultModel: "gemini-flash-latest",
      keyHint: "Google AI Studio API key",
      officialKeyUrl: "https://aistudio.google.com/apikey",
      officialKeyLabel: "Open Google AI Studio API keys",
      accountConnect: {
        available: false,
        status: "coming_soon",
        buttonLabel: "Connect Google account \u2014 coming soon",
        note: "Signing in with a Google account does not grant Gemini API usage, so account connect is not available yet. Use an AI Studio API key below \u2014 that is Google's supported route.",
      },
      billingNote: "Gemini API has a free tier with rate limits; heavier use needs billing on your Google Cloud project. Charges, if any, are on your Google account, never on AJUA Careers AI.",
      apiKeySteps: [
        "Open the official Google AI Studio API keys page with the button above.",
        "Sign in with your Google account, choose Create API key, and name the key \u201cAJUA Careers AI\u201d if asked. The free tier is enough to start.",
        "Copy the new API key.",
        "Come back here and paste the key in the box below.",
        "Tap Connect, then Test connection to check it works.",
      ],
    },
    openai: {
      id: "openai",
      label: "OpenAI",
      connectName: "ChatGPT / OpenAI",
      description: "OpenAI models (the ChatGPT maker) for job-search help, CV drafting and match explanations.",
      defaultModel: "gpt-4o-mini",
      keyHint: "OpenAI API key (sk-...)",
      officialKeyUrl: "https://platform.openai.com/api-keys",
      officialKeyLabel: "Open OpenAI API keys",
      accountConnect: {
        available: false,
        status: "coming_soon",
        buttonLabel: "Connect ChatGPT account \u2014 coming soon",
        note: "Connecting a ChatGPT account so an app can use your ChatGPT plan is a limited OpenAI partner trial and needs OpenAI approval, so it is not available yet. Use an OpenAI API key below \u2014 that is OpenAI's supported route.",
      },
      billingNote: "OpenAI API billing is separate from a ChatGPT Plus/Pro subscription: add credit on the OpenAI platform and API use is charged to your OpenAI account, never to AJUA Careers AI.",
      apiKeySteps: [
        "Open the official OpenAI API keys page with the button above.",
        "Sign in (your ChatGPT login works), add API credit under Billing if needed, choose Create new secret key, and name it \u201cAJUA Careers AI\u201d.",
        "Copy the secret key right away \u2014 OpenAI shows it only once.",
        "Come back here and paste the key in the box below.",
        "Tap Connect, then Test connection to check it works.",
      ],
    },
    claude: {
      id: "claude",
      label: "Claude",
      connectName: "Claude",
      description: "Anthropic Claude models for job-search help, CV drafting and match explanations.",
      // Editable in the UI, so the user can correct it if Anthropic
      // renames models. claude-haiku-4-5 is the current Haiku alias.
      defaultModel: "claude-haiku-4-5",
      keyHint: "Anthropic API key (sk-ant-...)",
      officialKeyUrl: "https://platform.claude.com/settings/keys",
      officialKeyLabel: "Open Claude API keys",
      accountConnect: {
        available: false,
        status: "coming_soon",
        buttonLabel: "Connect Claude account \u2014 coming soon",
        note: "\u201cSign in with Claude\u201d only proves who you are; it does not let another app use Claude or bill your Claude plan, so account connect is not available yet. Use a Claude API key below \u2014 that is Anthropic's supported route.",
      },
      billingNote: "Claude API billing is separate from a Claude Pro/Max subscription: buy credits in the Claude Console and API use is charged to your Anthropic account, never to AJUA Careers AI.",
      apiKeySteps: [
        "Open the official Claude Console API keys page with the button above.",
        "Sign in, buy API credits under Settings > Billing if needed, choose Create key, and name it \u201cAJUA Careers AI\u201d.",
        "Copy the key right away \u2014 the Console shows it only once.",
        "Come back here and paste the key in the box below.",
        "Tap Connect, then Test connection to check it works.",
      ],
    },
  };
  var PROVIDER_IDS = Object.keys(PROVIDERS);
  var MAX_FACT_CHARS = 20000;

  function providerOrThrow(id) {
    var p = PROVIDERS[id];
    if (!p) throw new Error("Unknown AI provider: " + id);
    return p;
  }

  // ---- base64 helpers (ciphertext/IV only, never plaintext keys) ----
  function bytesToB64(bytes) {
    var bin = "";
    bytes.forEach(function (b) { bin += String.fromCharCode(b); });
    return global.btoa ? global.btoa(bin) : Buffer.from(bytes).toString("base64");
  }
  function b64ToBytes(b64) {
    if (global.atob) {
      var bin = global.atob(b64);
      var out = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(b64, "base64"));
  }

  // ---- storage: async KV { get(id), set(id, value), delete(id) } ----
  // Default is IndexedDB (can hold a non-extractable CryptoKey). Tests and
  // the session-only fallback inject their own store.
  function indexedDbStore() {
    var DB = "ajua-careers-byo-ai", STORE = "keys";
    function open() {
      return new Promise(function (resolve, reject) {
        var req = global.indexedDB.open(DB, 1);
        req.onupgradeneeded = function () { req.result.createObjectStore(STORE, { keyPath: "id" }); };
        req.onerror = function () { reject(req.error || new Error("IndexedDB unavailable.")); };
        req.onsuccess = function () {
          var db = req.result;
          db.onversionchange = function () { db.close(); };
          resolve(db);
        };
      });
    }
    function tx(mode, work) {
      return open().then(function (db) {
        return new Promise(function (resolve, reject) {
          var t = db.transaction(STORE, mode);
          var store = t.objectStore(STORE);
          var request = work(store);
          t.oncomplete = function () { db.close(); resolve(request ? request.result : undefined); };
          t.onerror = function () { db.close(); reject(t.error || new Error("Device storage error.")); };
          t.onabort = function () { db.close(); reject(t.error || new Error("Device storage aborted.")); };
        });
      });
    }
    return {
      persistent: true,
      get: function (id) {
        return tx("readonly", function (s) { return s.get(id); })
          .then(function (row) { return row ? row.value : undefined; });
      },
      set: function (id, value) {
        return tx("readwrite", function (s) { return s.put({ id: id, value: value }); })
          .then(function () { return undefined; });
      },
      delete: function (id) {
        return tx("readwrite", function (s) { return s.delete(id); })
          .then(function () { return undefined; });
      },
    };
  }

  function memoryStore() {
    var map = new Map();
    return {
      persistent: false,
      get: function (id) { return Promise.resolve(map.get(id)); },
      set: function (id, value) { map.set(id, value); return Promise.resolve(); },
      delete: function (id) { map.delete(id); return Promise.resolve(); },
    };
  }

  function defaultStore() {
    try {
      if (global.indexedDB && global.crypto && global.crypto.subtle) return indexedDbStore();
    } catch (e) { /* fall through to session-only */ }
    return memoryStore();
  }

  // ---- provider request/response shapes (pure, testable) ----
  function buildRequest(providerId, opts) {
    var p = providerOrThrow(providerId);
    var model = (opts.model || p.defaultModel).trim();
    var prompt = String(opts.prompt || "");
    var maxTokens = opts.maxTokens || 1024;
    if (providerId === "gemini") {
      return {
        url: "https://generativelanguage.googleapis.com/v1beta/models/" +
          encodeURIComponent(model) + ":generateContent",
        headers: { "Content-Type": "application/json", "x-goog-api-key": opts.apiKey },
        body: {
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: maxTokens },
        },
      };
    }
    if (providerId === "openai") {
      return {
        url: "https://api.openai.com/v1/chat/completions",
        headers: {
          "Content-Type": "application/json",
          Authorization: "Bearer " + opts.apiKey,
        },
        body: {
          model: model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.4,
          max_tokens: maxTokens,
        },
      };
    }
    // claude
    return {
      url: "https://api.anthropic.com/v1/messages",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": opts.apiKey,
        "anthropic-version": "2023-06-01",
        // Required by Anthropic for direct browser calls with a user key.
        "anthropic-dangerous-direct-browser-access": "true",
      },
      body: {
        model: model,
        max_tokens: maxTokens,
        messages: [{ role: "user", content: prompt }],
      },
    };
  }

  function parseResponse(providerId, data) {
    providerOrThrow(providerId);
    data = data || {};
    var text = "";
    if (providerId === "gemini") {
      var parts = data.candidates && data.candidates[0] &&
        data.candidates[0].content && data.candidates[0].content.parts;
      if (Array.isArray(parts)) {
        text = parts.map(function (x) { return x.text || ""; }).join("");
      }
    } else if (providerId === "openai") {
      var msg = data.choices && data.choices[0] && data.choices[0].message;
      text = (msg && msg.content) || "";
    } else {
      if (Array.isArray(data.content)) {
        text = data.content
          .filter(function (x) { return x && x.type === "text"; })
          .map(function (x) { return x.text || ""; }).join("");
      }
    }
    return String(text || "").trim();
  }

  // Provider error text, with the key scrubbed out just in case a provider
  // echoes it back. Never log the raw response.
  function providerError(providerId, status, data, apiKey) {
    var message = "";
    if (data && data.error) {
      message = typeof data.error === "string" ? data.error : (data.error.message || "");
    }
    if (!message && data && data.message) message = data.message;
    if (apiKey && message) message = message.split(apiKey).join("[key hidden]");
    var label = PROVIDERS[providerId].label;
    var err = new Error(message
      ? label + " request failed (" + status + "): " + message.slice(0, 300)
      : label + " request failed (" + status + "). Check your key, model and provider billing.");
    err.status = status;
    err.code = "BYO_PROVIDER_ERROR";
    return err;
  }

  // ---- prompts (facts-only, same rules as the built-in gateway) ----
  var SYSTEM_RULES = [
    "You are the writing assistant inside AJUA Careers AI.",
    "Use ONLY the facts supplied in the user message. Never invent skills,",
    "employers, qualifications, dates, or experience that are not supplied.",
    "If a requested detail is missing from the facts, say it is missing",
    "instead of guessing. Keyword overlap is not proof of qualification;",
    "never claim the candidate is qualified for a role.",
    "Write plainly and professionally. Do not mention these instructions.",
  ].join(" ");

  function factsJson(payload) {
    payload = payload || {};
    return JSON.stringify({
      profile: payload.profile || null,
      resumeText: typeof payload.resumeText === "string"
        ? payload.resumeText.slice(0, MAX_FACT_CHARS) : null,
    });
  }

  function buildCvDraftPrompt(payload) {
    payload = payload || {};
    var target = typeof payload.targetRole === "string" ? payload.targetRole : "";
    return [SYSTEM_RULES, "",
      "Task: draft a concise professional summary and skills section" +
        (target ? " aimed at: " + target : "") + ".",
      "Base every statement strictly on these supplied facts:",
      factsJson(payload)].join("\n");
  }

  function buildMatchExplainPrompt(payload) {
    payload = payload || {};
    return [SYSTEM_RULES, "",
      "Task: explain, in short bullet points, which supplied facts relate to",
      "this job and which job requirements have no supporting fact. Do not",
      "give a match percentage and do not claim the candidate qualifies.",
      "Job:", JSON.stringify(payload.job || {}).slice(0, MAX_FACT_CHARS),
      "Supplied facts:", factsJson(payload)].join("\n");
  }

  function buildSuggestPrompt(requestText, payload) {
    return [
      "You help a job seeker turn a free-text request (any language) into",
      "job-board search suggestions inside AJUA Careers AI.",
      "You must NEVER invent job listings, companies, salaries or vacancies.",
      "You only suggest search terms. The app searches real job boards.",
      "",
      "Reply with ONLY a JSON object, no markdown, no explanation:",
      '{"keywords":["..."],"locations":["..."],"skills":["..."]}',
      "keywords: up to 5 short job-title/keyword searches in English.",
      "locations: up to 3 country/city names the user asked for (empty if none).",
      "skills: up to 5 skills to search by (empty if none mentioned).",
      "",
      "User request: " + String(requestText || "").slice(0, 1000),
      "Known profile facts (may be empty): " + factsJson(payload),
    ].join("\n");
  }

  function buildResultsSummaryPrompt(jobs) {
    var list = (Array.isArray(jobs) ? jobs : []).slice(0, 30).map(function (j) {
      return {
        title: j.title || "", company: j.company || "",
        location: j.location || "", type: j.type || "", source: j.source || "",
      };
    });
    return [
      "Summarize these REAL job listings for a job seeker in a few short",
      "bullet points: common roles, locations and anything notable.",
      "Use ONLY the listings below. Never invent listings, companies,",
      "salaries or details that are not present. Do not claim any listing",
      "matches the user's qualifications.",
      "",
      JSON.stringify(list).slice(0, MAX_FACT_CHARS),
    ].join("\n");
  }

  function buildInterviewPrompt(payload) {
    payload = payload || {};
    if (global.AjuaInterview && global.AjuaInterview.buildInterviewPrompt) {
      return global.AjuaInterview.buildInterviewPrompt(payload);
    }
    return [SYSTEM_RULES, "",
      "Task: give interview practice feedback in short sections: Strengths,",
      "Missing points, Better structure. Use ONLY the candidate answer and",
      "supplied facts. Never invent experience. A sample structure must be",
      "labelled as a sample, not as the candidate's own history.",
      "Trade: " + String(payload.trade || "") + " Level: " + String(payload.level || ""),
      "Question: " + String(payload.question || "").slice(0, 1000),
      "Candidate answer: " + String(payload.answer || "").slice(0, 4000),
      "Supplied facts:", factsJson(payload)].join("\n");
  }

  // ---- suggestion JSON parsing/validation ----
  function cleanList(value, maxItems, maxLen) {
    if (!Array.isArray(value)) return [];
    var seen = {}, out = [];
    value.forEach(function (item) {
      if (typeof item !== "string") return;
      var s = item.replace(/\s+/g, " ").trim().slice(0, maxLen);
      var k = s.toLowerCase();
      if (!s || seen[k]) return;
      seen[k] = true;
      if (out.length < maxItems) out.push(s);
    });
    return out;
  }

  function parseSuggestions(text) {
    var raw = String(text || "").replace(/```(?:json)?/gi, "").trim();
    var start = raw.indexOf("{"), end = raw.lastIndexOf("}");
    if (start < 0 || end <= start) {
      throw new Error("Your AI did not return usable search suggestions. Try rephrasing.");
    }
    var data;
    try { data = JSON.parse(raw.slice(start, end + 1)); }
    catch (e) {
      throw new Error("Your AI did not return usable search suggestions. Try rephrasing.");
    }
    var out = {
      keywords: cleanList(data.keywords, 5, 60),
      locations: cleanList(data.locations, 3, 60),
      skills: cleanList(data.skills, 5, 40),
    };
    if (!out.keywords.length && !out.locations.length && !out.skills.length) {
      throw new Error("Your AI returned no search suggestions. Try rephrasing.");
    }
    return out;
  }

  // Which AI should run a feature: the user's connected provider when one
  // is active AND connected, otherwise the built-in AJUA AI (Gemini).
  function chooseActive(status) {
    if (status && status.active && PROVIDERS[status.active] &&
        status.providers && status.providers[status.active] &&
        status.providers[status.active].connected) {
      return status.active;
    }
    return null; // null = built-in AJUA AI (Gemini gateway)
  }

  function activeLabel(status) {
    var id = chooseActive(status);
    return id ? "your " + PROVIDERS[id].label : "AJUA AI (Gemini)";
  }

  // ---- client ----
  // options: { fetch, storage, crypto } - all injectable for tests.
  function createByoAi(options) {
    options = options || {};
    var fetchImpl = options.fetch || global.fetch;
    var cryptoImpl = options.crypto || global.crypto;
    var store = options.storage || defaultStore();
    var encoder = new TextEncoder();
    var decoder = new TextDecoder();

    function subtle() {
      if (!cryptoImpl || !cryptoImpl.subtle) {
        throw new Error("WebCrypto is unavailable in this browser, so keys cannot be stored safely.");
      }
      return cryptoImpl.subtle;
    }

    // Non-extractable AES-GCM device key, created once and kept in the
    // same device store. It never leaves the browser profile.
    function deviceKey() {
      return store.get("device-key").then(function (existing) {
        if (existing) return existing;
        return subtle().generateKey(
          { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]
        ).then(function (key) {
          return store.set("device-key", key).then(function () { return key; });
        });
      });
    }

    function recordId(providerId) { return "provider:" + providerId; }

    function connect(providerId, apiKey, model) {
      var p = providerOrThrow(providerId);
      var key = String(apiKey || "").trim();
      if (key.length < 8) {
        return Promise.reject(new Error("Paste a valid " + p.label + " API key first."));
      }
      var chosenModel = String(model || "").trim() || p.defaultModel;
      return deviceKey().then(function (devKey) {
        var iv = cryptoImpl.getRandomValues(new Uint8Array(12));
        return subtle().encrypt(
          { name: "AES-GCM", iv: iv }, devKey, encoder.encode(key)
        ).then(function (cipher) {
          return store.set(recordId(providerId), {
            provider: providerId,
            model: chosenModel,
            iv: bytesToB64(iv),
            cipher: bytesToB64(new Uint8Array(cipher)),
            savedAt: new Date().toISOString(),
          });
        });
      }).then(function () {
        // First connected provider becomes the active one automatically.
        return store.get("active").then(function (active) {
          if (!active) return store.set("active", providerId);
          return undefined;
        });
      }).then(function () { return status(); });
    }

    // Model can change without re-pasting the key; ciphertext untouched.
    function updateModel(providerId, model) {
      var p = providerOrThrow(providerId);
      var chosen = String(model || "").trim() || p.defaultModel;
      return store.get(recordId(providerId)).then(function (rec) {
        if (!rec) throw new Error(p.label + " is not connected on this device.");
        rec.model = chosen;
        return store.set(recordId(providerId), rec);
      }).then(function () { return status(); });
    }

    function remove(providerId) {
      providerOrThrow(providerId);
      return store.delete(recordId(providerId)).then(function () {
        return store.get("active");
      }).then(function (active) {
        if (active === providerId) return store.delete("active");
        return undefined;
      }).then(function () { return status(); });
    }

    function setActive(providerId) {
      if (providerId === null || providerId === "") {
        return store.delete("active").then(function () { return status(); });
      }
      providerOrThrow(providerId);
      return store.get(recordId(providerId)).then(function (rec) {
        if (!rec) throw new Error("Connect " + PROVIDERS[providerId].label + " first.");
        return store.set("active", providerId);
      }).then(function () { return status(); });
    }

    function status() {
      var reads = PROVIDER_IDS.map(function (id) { return store.get(recordId(id)); });
      reads.push(store.get("active"));
      return Promise.all(reads).then(function (values) {
        var providers = {};
        PROVIDER_IDS.forEach(function (id, i) {
          var rec = values[i];
          providers[id] = rec
            ? { connected: true, model: rec.model || PROVIDERS[id].defaultModel, savedAt: rec.savedAt || null }
            : { connected: false, model: PROVIDERS[id].defaultModel, savedAt: null };
        });
        var active = values[values.length - 1] || null;
        if (active && !(providers[active] && providers[active].connected)) active = null;
        return { persistent: store.persistent !== false, active: active, providers: providers };
      });
    }

    function decryptKey(providerId) {
      return Promise.all([store.get(recordId(providerId)), deviceKey()])
        .then(function (pair) {
          var rec = pair[0], devKey = pair[1];
          if (!rec) {
            throw new Error(PROVIDERS[providerId].label +
              " is not connected on this device. Add your key on the AI agents page.");
          }
          return subtle().decrypt(
            { name: "AES-GCM", iv: b64ToBytes(rec.iv) }, devKey, b64ToBytes(rec.cipher)
          ).then(function (plain) {
            return { apiKey: decoder.decode(plain), model: rec.model };
          }, function () {
            throw new Error("Your saved " + PROVIDERS[providerId].label +
              " key could not be decrypted on this device. Remove it and paste it again.");
          });
        });
    }

    // Direct browser -> provider call with the user's own key. The key is
    // decrypted in memory for this call only and never stored or logged.
    function chat(providerId, prompt, opts) {
      providerOrThrow(providerId);
      opts = opts || {};
      if (typeof fetchImpl !== "function") {
        return Promise.reject(new Error("Network calls are unavailable in this browser."));
      }
      return decryptKey(providerId).then(function (creds) {
        var req = buildRequest(providerId, {
          apiKey: creds.apiKey,
          model: opts.model || creds.model,
          prompt: prompt,
          maxTokens: opts.maxTokens,
        });
        return fetchImpl(req.url, {
          method: "POST",
          headers: req.headers,
          body: JSON.stringify(req.body),
        }).then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok) throw providerError(providerId, res.status, data, creds.apiKey);
            var text = parseResponse(providerId, data);
            if (!text) {
              throw new Error(PROVIDERS[providerId].label + " returned an empty response.");
            }
            return text;
          });
        }, function () {
          throw new Error("Could not reach " + PROVIDERS[providerId].label +
            ". Check your connection and try again.");
        });
      });
    }

    function testConnection(providerId) {
      return chat(providerId, "Reply with the single word: OK", { maxTokens: 16 })
        .then(function () { return true; });
    }

    return {
      persistent: store.persistent !== false,
      status: status,
      connect: connect,
      updateModel: updateModel,
      remove: remove,
      setActive: setActive,
      chat: chat,
      testConnection: testConnection,
    };
  }

  var api = {
    PROVIDERS: PROVIDERS,
    PROVIDER_IDS: PROVIDER_IDS,
    createByoAi: createByoAi,
    memoryStore: memoryStore,
    buildRequest: buildRequest,
    parseResponse: parseResponse,
    parseSuggestions: parseSuggestions,
    buildCvDraftPrompt: buildCvDraftPrompt,
    buildMatchExplainPrompt: buildMatchExplainPrompt,
    buildSuggestPrompt: buildSuggestPrompt,
    buildResultsSummaryPrompt: buildResultsSummaryPrompt,
    buildInterviewPrompt: buildInterviewPrompt,
    chooseActive: chooseActive,
    activeLabel: activeLabel,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaByoAi = api;
})(typeof window !== "undefined" ? window : globalThis);
