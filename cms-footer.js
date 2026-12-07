/* PaperBack – syncs contact details and social links from the admin dashboard across all pages. */
(function () {
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const $ = (s, c = document) => c.querySelector(s);
  const esc = x => String(x == null ? "" : x).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const link = (u, fb) => { u = String(u || "").trim(); return /^(#|\/|https?:\/\/|mailto:|tel:)/i.test(u) ? u : (fb || "#"); };

  // keys may be exact names or regular expressions, so "Email Address", "Phone No." etc. also match
  function pickVal(m, keys) {
    for (const k of keys) {
      if (k instanceof RegExp) {
        for (const name in m) if (k.test(name) && m[name]) return m[name];
      } else if (m[k] !== undefined && String(m[k]).trim() !== "") return String(m[k]).trim();
    }
    return "";
  }

  function applySettings(c) {
    if (!c || !Array.isArray(c.settings)) return;
    const m = {};
    c.settings.forEach(x => {
      if (x && x.label) m[String(x.label).trim().toLowerCase()] = String(x.value || "").trim();
    });

    const phone = pickVal(m, ["phone", /phone|mobile|contact\s*(no|number)|^call/]);
    if (phone) {
      const d = phone.replace(/\D/g, "");
      const tel = "tel:" + (phone.startsWith("+") ? "+" + d : d.length === 10 ? "+91" + d : "+" + d);
      $$('a[href^="tel:"]').forEach(a => {
        a.href = tel;
        if (!a.classList.contains("btn")) a.textContent = phone;
      });
    }

    const wa = pickVal(m, ["whatsapp number", /whats\s*app|^wa\b/]);
    if (wa) {
      const d = wa.replace(/\D/g, "");
      if (d) {
        $$('a[href*="wa.me/"]').forEach(a => {
          a.href = a.href.replace(/wa\.me\/\d+/, "wa.me/" + d);
        });
      }
    }

    const email = pickVal(m, ["email", /e-?mail|^mail/]);
    if (email) {
      $$('a[href^="mailto:"]').forEach(a => {
        a.href = "mailto:" + email;
        a.textContent = email;
      });
      const topEmail = $(".site-footer .foot-top p");
      if (topEmail) topEmail.textContent = email;
    }

    const address = pickVal(m, ["address", /address|location/]);
    if (address) {
      const addrEl = $(".site-footer .foot-ext > div:first-child p");
      if (addrEl) addrEl.innerHTML = "PaperBack Publishers<br>" + esc(address);
      const policyFoot = $(".policy + .site-footer .foot-bottom span:first-child");
      if (policyFoot) {
        const yEl = policyFoot.querySelector("#y");
        const yr = yEl ? yEl.textContent : new Date().getFullYear();
        policyFoot.innerHTML = '&copy; <span id="y">' + esc(yr) + '</span> PaperBack Publishers, ' + esc(address);
      }
    }

    const fb = pickVal(m, ["facebook", /facebook|^fb/]);
    if (fb) {
      $$('a[href*="facebook.com"]').forEach(a => { a.href = link(fb); });
    }

    const ig = pickVal(m, ["instagram", /instagram|^ig$/]);
    if (ig) {
      $$('a[href*="instagram.com"]').forEach(a => { a.href = link(ig); });
    }
  }

  window.pbApplySettings = applySettings;

  function run() {
    fetch("/api/get-content?t=" + Date.now(), { cache: "no-store" })
      .then(r => r.ok ? r.json() : null)
      .then(d => { if (d && d.content) applySettings(d.content); })
      .catch(() => {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else {
    run();
  }
})();
