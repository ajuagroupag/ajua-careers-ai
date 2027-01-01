// AJUA Careers AI V0.7 - sign-in page wiring (development only).
(function () {
  "use strict";
  var client = window.AjuaSupabaseAuth.createClient();
  var form = document.getElementById("auth-form");
  var emailInput = document.getElementById("email");
  var passwordInput = document.getElementById("password");
  var message = document.getElementById("message");
  var sessionBox = document.getElementById("session-box");
  var sessionEmail = document.getElementById("session-email");

  function show(text) { message.textContent = text; }

  function refresh() {
    var session = client.currentSession();
    var signedIn = Boolean(session && session.user);
    sessionBox.hidden = !signedIn;
    form.hidden = signedIn;
    if (signedIn) sessionEmail.textContent = session.user.email || "";
  }

  function busy(promise, done) {
    show("Please wait...");
    return promise.then(done).catch(function (err) {
      show(err.message || "Something went wrong. Please try again.");
    });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    busy(client.signIn(emailInput.value, passwordInput.value).then(function () {
      return client.ensureWorkspace();
    }), function (workspace) {
      show("Signed in. Workspace ready. Cloud quota used: " +
        workspace.quota_used_bytes + " / " + workspace.quota_limit_bytes + " bytes.");
      refresh();
      setTimeout(function () { window.location.href = "index.html#dashboard"; }, 800);
    });
  });

  document.getElementById("sign-up").addEventListener("click", function () {
    busy(client.signUp(emailInput.value, passwordInput.value), function (result) {
      if (result.needsConfirmation) {
        show("Account created. Check your email and confirm your address, then sign in.");
      } else {
        show("Account created and signed in.");
        refresh();
      }
    });
  });

  document.getElementById("reset").addEventListener("click", function () {
    busy(client.requestPasswordReset(emailInput.value), function () {
      show("If that email has an account, a password reset link has been sent.");
    });
  });

  document.getElementById("sign-out").addEventListener("click", function () {
    busy(client.signOut(), function () {
      show("Signed out.");
      refresh();
    });
  });

  var profileForm = document.getElementById("profile-form");
  var profileRevision = 0; var resumeRevision = 0;
  function loadProfile() {
    if (!client.currentSession()) { profileForm.hidden = true; document.getElementById('resume-form').hidden = true; return; }
    client.getWorkspace().then(function (ws) {
      profileForm.hidden = false;
      profileRevision = ws.profile_revision || 0; resumeRevision = ws.primary_resume_revision || 0; document.getElementById('resume-form').hidden = false;
      var profile = ws.profile || {};
      document.getElementById("p-name").value = profile.fullName || "";
      document.getElementById("p-title").value = profile.jobTitle || "";
      document.getElementById("p-location").value = profile.location || "";
      document.getElementById("p-skills").value = profile.skills || "";
    }).catch(function () { profileForm.hidden = true; });
  }
  profileForm.addEventListener("submit", function (event) {
    event.preventDefault();
    busy(client.saveProfile({
      fullName: document.getElementById("p-name").value,
      jobTitle: document.getElementById("p-title").value,
      location: document.getElementById("p-location").value,
      skills: document.getElementById("p-skills").value,
    }, profileRevision), function (result) {
      profileRevision = result.revision;
      show("Profile saved to cloud. Revision " + result.revision +
        ". Quota used: " + result.quota_used_bytes + " / " +
        result.quota_limit_bytes + " bytes.");
    });
  });
  document.getElementById("resume-form").addEventListener("submit", function (event) {
    event.preventDefault();
    busy(client.savePrimaryResume(document.getElementById("r-text").value, resumeRevision),
      function (result) {
        resumeRevision = result.revision;
        show("Primary reviewed text saved to cloud. Revision " + result.revision +
          ". Quota used: " + result.quota_used_bytes + " / " +
          result.quota_limit_bytes + " bytes.");
      });
  });
  var originalRefresh = refresh;
  refresh = function () { originalRefresh(); loadProfile(); };

  refresh();
})();
