(function () {
  var form = document.getElementById("signup");
  if (!form) return;
  var cfg = window.THOUGHTLANE_JOIN || {};
  var btn = document.getElementById("submitBtn");
  var errBox = document.getElementById("formError");

  // Remember who forwarded this (?ref=name) so the sheet can credit them.
  try {
    var ref = new URLSearchParams(location.search).get("ref");
    if (ref) document.getElementById("refParam").value = ref.slice(0, 80);
  } catch (e) {}

  function showError(msg, el) {
    errBox.textContent = msg;
    errBox.hidden = false;
    if (el) { el.classList.add("invalid"); el.focus(); }
  }

  form.addEventListener("input", function (e) { e.target.classList.remove("invalid"); });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    errBox.hidden = true;

    var f = form.elements;
    var email = f.email.value.trim();
    if (!f.firstName.value.trim()) return showError("Please enter your first name.", f.firstName);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return showError("Please enter a valid email address.", f.email);
    if (!f.role.value) return showError("Please choose what best describes you.", f.role);
    if (!f.consent.checked) return showError("Please tick the box to agree to receive updates.", f.consent);
    if (!cfg.scriptUrl) return showError("The sign-up service is not connected yet. Please email info@thoughtlane.com.");

    var involvement = Array.prototype.slice
      .call(form.querySelectorAll('input[name="involvement"]:checked'))
      .map(function (c) { return c.value; });

    var payload = {
      firstName: f.firstName.value.trim(),
      email: email,
      role: f.role.value,
      worry: f.worry.value.trim(),
      involvement: involvement,
      refName: f.refName.value.trim(),
      refContact: f.refContact.value.trim(),
      refMention: f.refMention.checked,
      source: f.source.value,
      forwardedBy: f.ref.value,
      consent: true,
      website: f.website.value // honeypot
    };

    btn.disabled = true;
    btn.textContent = "Sending...";

    // Apps Script cannot send CORS headers, so we post as plain text in no-cors mode.
    // The response is opaque: reaching the server counts as success. The script
    // validates everything again and drops anything invalid.
    fetch(cfg.scriptUrl, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    })
      .then(function () {
        try { sessionStorage.setItem("tl_name", payload.firstName); } catch (e) {}
        location.href = "thanks.html";
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = "Count me in";
        showError("We could not send that. Please check your connection and try again, or email info@thoughtlane.com.");
      });
  });
})();
