// AJUA Careers AI V1.8 - One-tap apply pack (pure module, no DOM, no network).
//
// Builds a ready-to-send job application pack from facts the user supplied:
// a short application email, a fuller cover letter, a pre-send checklist,
// mailto / WhatsApp share links, and a plain-text download version.
//
// Facts-only rule: nothing about the applicant is invented. Only the facts
// passed in are used, and anything essential that is missing (name, company,
// role) is left as a bracketed placeholder such as [Your name] for the user
// to fill in. The CV itself is never attached here - the user attaches their
// own CV before sending, and the checklist says so.
(function (global) {
  "use strict";

  // --- Small text helpers ---------------------------------------------------

  // Coerce a value to a single clean line of text. Arrays are joined with
  // ", " (used for skills), and objects fall back to a name/title/label.
  function cleanText(value) {
    if (value === null || value === undefined) return "";
    if (Array.isArray(value)) {
      return value.map(cleanText).filter(Boolean).join(", ");
    }
    if (typeof value === "object") {
      return cleanText(value.name || value.title || value.label || value.value || "");
    }
    return String(value).replace(/\s+/g, " ").trim();
  }

  // Company/role may arrive as a plain string or as an object from a listing.
  function nameOf(value, keys) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      for (var i = 0; i < keys.length; i++) {
        var text = cleanText(value[keys[i]]);
        if (text) return text;
      }
      return "";
    }
    return cleanText(value);
  }

  // Drop a trailing full stop so the text can sit inside a sentence.
  function bare(text) {
    return text.replace(/\.+$/, "");
  }

  function sentence(text) {
    return bare(text) + ".";
  }

  function slugify(text, fallback) {
    var slug = cleanText(text)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40)
      .replace(/-+$/, "");
    return slug || fallback;
  }

  // --- Email handling ---------------------------------------------------------

  var EMAIL_PATTERN = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

  // Trim and lightly validate an email address. Returns "" when the value
  // does not look like an email address, so a broken address never ends up
  // in a mailto link. A pasted "mailto:" prefix or <angle brackets> are
  // stripped first.
  function cleanEmail(value) {
    var email = cleanText(value)
      .replace(/^mailto:/i, "")
      .replace(/^<|>$/g, "")
      .replace(/[,;]+$/, "")
      .trim();
    return EMAIL_PATTERN.test(email) ? email : "";
  }

  // First valid email among the values; arrays are scanned in order.
  function firstValidEmail(values) {
    for (var i = 0; i < values.length; i++) {
      var value = values[i];
      if (Array.isArray(value)) {
        var fromList = firstValidEmail(value);
        if (fromList) return fromList;
      } else {
        var email = cleanEmail(value);
        if (email) return email;
      }
    }
    return "";
  }

  // Pick the best application email from a company-like object, in priority
  // order: HR email, then careers email, then main/company email, then a
  // plain email field. Invalid or empty values are skipped. Returns "" when
  // the company publishes no usable email - one is never invented.
  function pickEmail(companyLike) {
    if (typeof companyLike === "string") return cleanEmail(companyLike);
    if (!companyLike || typeof companyLike !== "object") return "";
    return firstValidEmail([
      companyLike.hrEmail,
      companyLike.hrEmails,
      companyLike.careerEmail,
      companyLike.careersEmail,
      companyLike.mainEmail,
      companyLike.companyEmail,
      companyLike.companyEmails,
      companyLike.email,
    ]);
  }

  // Only real web links are quoted back in the letter; anything else is left
  // out rather than pasted in broken.
  function cleanListingUrl(value) {
    var url = cleanText(value);
    if (!url || /\s/.test(url)) return "";
    return /^(https?:\/\/|www\.)/i.test(url) ? url : "";
  }

  // --- Fact sentences (supplied facts only) -----------------------------------

  function titleSentence(title) {
    if (!title) return "";
    if (/^(a|an|the)\s/i.test(title)) return sentence("I am " + bare(title));
    var article = /^[aeiou]/i.test(title) || /^(MEP|HVAC|HR|IT)\b/.test(title) ? "an" : "a";
    return sentence("I am " + article + " " + bare(title));
  }

  function experienceSentence(experience) {
    if (!experience) return "";
    if (/^I\s/i.test(experience)) return sentence(experience);
    if (/^\d+(\.\d+)?\+?\s*(years?|yrs?)$/i.test(experience)) {
      return sentence("I have " + bare(experience) + " of experience");
    }
    return sentence("My experience includes " + bare(experience));
  }

  function labelledSentence(label, value) {
    if (!value) return "";
    if (/^I\s/i.test(value)) return sentence(value);
    return sentence(label + " " + bare(value));
  }

  function signatureLines(facts) {
    var lines = [facts.name || "[Your name]"];
    var detail = [facts.title, facts.location].filter(Boolean).join(" | ");
    if (detail) lines.push(detail);
    if (facts.email) lines.push(facts.email);
    return lines;
  }

  // --- Main builder -------------------------------------------------------------

  // input: {
  //   company,            // string, or object with name/companyName/title
  //   role,               // string, or object with title/name/role
  //   to,                 // recipient email; falls back to pickEmail(company)
  //   facts: { name, title, experience, skills, education, target, email, location },
  //   listingUrl          // optional link to the job listing
  // }
  // skills may be a string or an array of strings.
  function buildApplyPack(input) {
    input = input || {};
    var rawFacts = input.facts && typeof input.facts === "object" ? input.facts : {};

    var company = nameOf(input.company, ["name", "companyName", "title"]);
    var role = nameOf(input.role, ["title", "name", "role"]);
    var listingUrl = cleanListingUrl(input.listingUrl);

    var facts = {
      name: cleanText(rawFacts.name),
      title: cleanText(rawFacts.title),
      experience: cleanText(rawFacts.experience),
      skills: cleanText(rawFacts.skills),
      education: cleanText(rawFacts.education),
      target: cleanText(rawFacts.target),
      email: cleanEmail(rawFacts.email),
      location: cleanText(rawFacts.location),
    };

    // Recipient: the explicit address wins; otherwise use the best published
    // company email when the company arrived as an object.
    var to = cleanEmail(input.to) || pickEmail(input.company);

    var companyLabel = company || "[Company name]";
    var roleLabel = role || "[Role title]";

    var subject = "Application for " + roleLabel + " at " + companyLabel;
    if (facts.name) subject += " - " + facts.name;

    var greeting = company
      ? "Dear " + company + " Hiring Team,"
      : "Dear Hiring Team,";
    var intro =
      "I am writing to apply for the " + roleLabel + " position at " + companyLabel + ".";
    var listingLine = listingUrl ? "Job listing: " + listingUrl : "";
    var signOff = ["Kind regards,"].concat(signatureLines(facts)).join("\n");

    // Short application email: intro, a line or two of supplied facts, the
    // CV note, and a polite close.
    var bodyFacts = [
      titleSentence(facts.title),
      labelledSentence("My skills include", facts.skills),
    ].filter(Boolean);
    if (!bodyFacts.length && facts.experience) {
      bodyFacts.push(experienceSentence(facts.experience));
    }

    var bodyParts = [greeting, intro];
    if (bodyFacts.length) bodyParts.push(bodyFacts.join(" "));
    bodyParts.push("Please find my CV attached for your review.");
    if (listingLine) bodyParts.push(listingLine);
    bodyParts.push(
      "Thank you for your consideration. I would welcome the opportunity to discuss my application."
    );
    bodyParts.push(signOff);
    var body = bodyParts.join("\n\n");

    // Fuller cover letter: every supplied fact gets its own sentence, in a
    // natural order. Facts that were not supplied are simply absent.
    var coverFacts = [
      titleSentence(facts.title),
      experienceSentence(facts.experience),
      labelledSentence("My skills include", facts.skills),
      labelledSentence("My education includes", facts.education),
      labelledSentence("My career target is", facts.target),
    ].filter(Boolean);

    var coverParts = [greeting, intro];
    if (coverFacts.length) coverParts.push(coverFacts.join(" "));
    coverParts.push(
      "I have attached my CV for your review and would be grateful for the " +
        "opportunity to discuss how my background fits this role."
    );
    if (listingLine) coverParts.push(listingLine);
    coverParts.push("Thank you for your time and consideration.");
    coverParts.push(signOff);
    var coverLetter = coverParts.join("\n\n");

    var checklist = [
      "Attach your CV before sending - this pack does not attach it for you.",
      "Check the recipient email address is correct.",
      "Review the company name, role title, and your name for correct spelling.",
      "Replace any placeholders in square brackets, such as [Your name].",
      "Keep a copy of the email and cover letter you send.",
    ];

    var mailto =
      "mailto:" + to +
      "?subject=" + encodeURIComponent(subject) +
      "&body=" + encodeURIComponent(body);

    // Share text only: no recipient is baked into the WhatsApp link.
    var whatsappShare =
      "https://wa.me/?text=" + encodeURIComponent(subject + "\n\n" + body);

    var downloadParts = [
      "AJUA Careers AI - Apply Pack",
      "",
      "To: " + (to || "[Add recipient email]"),
      "Subject: " + subject,
    ];
    if (listingUrl) downloadParts.push("Job listing: " + listingUrl);
    downloadParts.push(
      "",
      "Email:",
      body,
      "",
      "Cover Letter:",
      coverLetter,
      "",
      "Checklist:",
      checklist.map(function (item) { return "- [ ] " + item; }).join("\n"),
      ""
    );
    var downloadText = downloadParts.join("\n");

    var filename =
      "apply-pack-" + slugify(company, "company") + "-" + slugify(role, "role") + ".txt";

    return {
      to: to,
      subject: subject,
      body: body,
      coverLetter: coverLetter,
      checklist: checklist,
      mailto: mailto,
      whatsappShare: whatsappShare,
      downloadText: downloadText,
      filename: filename,
    };
  }

  var api = { buildApplyPack: buildApplyPack, pickEmail: pickEmail };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.AjuaApplyPack = api;
})(typeof window !== "undefined" ? window : globalThis);
