/* ═══════════════════════════════════════════════════════════
   HUMAN AFTER ALL — shared page script
   Channel links: put the full address in here, e.g.
     twitch:  "https://www.twitch.tv/deinname"
     youtube: "https://www.youtube.com/@deinname"
   Every element with data-link="twitch" / "youtube" gets that address.
   While a value is empty, those elements stay hidden.
   ═══════════════════════════════════════════════════════════ */
window.HAA_LINKS = {
  discord: "https://discord.gg/Yp3UGKtpbr",
  twitch: "https://www.twitch.tv/smoothhead_",
  youtube: "https://www.youtube.com/@SMOOTHHEAD"
};

(function () {
  function init() {
    var L = window.HAA_LINKS || {};
    document.querySelectorAll('[data-link]').forEach(function (el) {
      var url = L[el.getAttribute('data-link')];
      if (url) {
        if (el.tagName === 'A') { el.href = url; el.target = '_blank'; el.rel = 'noopener'; }
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    });
    // "Twitch oder YouTube" text pieces that only make sense once a channel exists
    document.querySelectorAll('[data-needs-channel]').forEach(function (el) {
      el.hidden = !(L.twitch || L.youtube);
    });

    var nav = document.getElementById('nav'), t = document.getElementById('navToggle'), links = document.getElementById('navLinks');
    if (nav && t && links) {
      t.addEventListener('click', function () { var o = nav.classList.toggle('open'); t.setAttribute('aria-expanded', o); });
      links.addEventListener('click', function () { nav.classList.remove('open'); t.setAttribute('aria-expanded', false); });
      var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 40); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }

    var lb = document.getElementById('lightbox');
    if (lb) {
      var img = lb.querySelector('img');
      document.querySelectorAll('[data-lightbox]').forEach(function (g) {
        g.addEventListener('click', function (e) {
          var a = e.target.closest('a'); if (!a) return; e.preventDefault();
          img.src = a.href; img.alt = (a.querySelector('img') || {}).alt || ''; lb.hidden = false;
        });
      });
      lb.addEventListener('click', function () { lb.hidden = true; });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape') lb.hidden = true; });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
