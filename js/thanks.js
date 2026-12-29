(function () {
    var cfg = window.THOUGHTLANE_JOIN || {};
    var site = (cfg.siteUrl || location.origin).replace(/\/$/, "");

    try {
      var n = sessionStorage.getItem("tl_name");
      if (n) document.getElementById("hello").textContent = "Thanks, " + n + ". You're in.";
    } catch (e) {}

      var text = [
      "Hi [name],",
      "",
      "I came across something I think you'll find interesting.",
      "",
      "Anjali Rayaprolu is a 10th grader who teaches math to 80+ students. She noticed many of them were using AI to get answers instead of working through the problem, so she built Thoughtlane: an AI tutor that asks questions instead of giving answers.",
      "",
      "What makes it different:",
      "- It guides students step by step, so they do the thinking",
      "- Every answer comes from the teacher's own materials, with sources",
      "- Teachers stay in control of what students see and what counts as a mark",
      "",
      "Students and teachers shouldn't have to pay for it, so supporters can sponsor access. $20 covers one student for a full semester.",
      "",
      "If it speaks to you, you can follow along and send in your own questions about AI and learning here (it takes about a minute):",
      site + "/join.html",
      "",
      "And if someone comes to mind who'd care about this, please pass it on.",
      "",
      "Thanks,",
      "[your name]"
    ].join("\n");
    document.getElementById("blurb").textContent = text;

    document.getElementById("mailBtn").href =
      "mailto:?subject=" + encodeURIComponent("Worth two minutes: AI that makes students think") +
      "&body=" + encodeURIComponent(text);

    document.getElementById("copyBtn").addEventListener("click", function () {
      var b = this;
      function done() { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy message"; }, 2000); }
      if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done, done); } else { done(); }
    });

    var box = document.getElementById("sponsorActions");
    if (cfg.sponsorUrl) {
      var a = document.createElement("a");
      a.className = "btn main"; a.href = cfg.sponsorUrl; a.rel = "noopener";
      a.textContent = "Sponsor a student";
      box.appendChild(a);
    } else {
      var p = document.createElement("p");
      p.className = "note";
      p.textContent = "Sponsorships are opening soon. We will email you the moment they do.";
      box.appendChild(p);
    }
  })();
  