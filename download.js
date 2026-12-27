/* ═══════════════════════════════════════════════════════════
   HUMAN AFTER ALL — Playtest download
   The page takes the newest GitHub release by itself (see "newest" below).
   These values are only the fallback, if GitHub does not answer:
     repo     your GitHub "name/repository", e.g. "maxmuster/humanafterall-website"
     tag      the release tag, e.g. "v0.2"
     files    the files attached to that release (parts + installer)
     version  shown on the badge
     size     shown next to the platform
     setup    optional one-file installer attached to the release: the big button
              downloads it directly (it fetches and unpacks the parts by itself)
   Without "setup" the big button opens the release page (all files listed there),
   below it every file gets its own direct link.
   Alternative: put one direct link into "url" (Google Drive, own server …);
   it then replaces the GitHub links.
   An empty repo AND an empty url keep the button disabled ("link coming soon").
   ═══════════════════════════════════════════════════════════ */
window.HAA_DOWNLOAD = {
  repo: "smoothedmoth859/humanafterall",
  tag: "v1.1",
  setup: "HumanAfterAll_Setup.bat",
  files: [
    "HumanAfterAll_v1.1.zip.001",
    "HumanAfterAll_v1.1.zip.002",
    "Installieren.bat"
  ],
  url: "",
  version: "v1.1 Playtest",
  size: "2.2 GB"
};

(function () {
  function apply() {
    var cfg = window.HAA_DOWNLOAD || {};
    var btn = document.getElementById('ptDownloadBtn');
    var note = document.getElementById('ptNote');
    var ver = document.getElementById('ptVersion');
    var size = document.getElementById('ptSize');
    var parts = document.getElementById('ptParts');
    var list = document.getElementById('ptPartsList');
    if (!btn) return;
    var single = !!(cfg.url && cfg.url.length > 8);
    var repo = (cfg.repo || '').replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
    var gh = !single && /^[\w.-]+\/[\w.-]+$/.test(repo) && !!cfg.tag;
    var ready = single || gh;
    if (ver && cfg.version) ver.textContent = cfg.version;
    if (size) size.textContent = cfg.size || '';
    if (ready) {
      var base = 'https://github.com/' + repo + '/releases';
      if (single) btn.href = cfg.url;
      else if (cfg.setup) btn.href = base + '/download/' + encodeURIComponent(cfg.tag) + '/' + encodeURIComponent(cfg.setup);
      else btn.href = base + '/tag/' + encodeURIComponent(cfg.tag);
      // a direct file download needs no new tab
      if (!single && cfg.setup) btn.removeAttribute('target'); else btn.setAttribute('target', '_blank');
      btn.classList.remove('is-disabled');
      btn.removeAttribute('aria-disabled');
    } else {
      btn.href = '#download';
      btn.classList.add('is-disabled');
      btn.setAttribute('aria-disabled', 'true');
    }
    if (parts && list) {
      var files = gh && cfg.files ? cfg.files : [];
      if (list.childElementCount !== files.length) {
        list.textContent = '';
        files.forEach(function (f) {
          var li = document.createElement('li');
          var a = document.createElement('a');
          a.href = 'https://github.com/' + repo + '/releases/download/' + encodeURIComponent(cfg.tag) + '/' + encodeURIComponent(f);
          a.textContent = f;
          a.rel = 'noopener';
          li.appendChild(a);
          list.appendChild(li);
        });
      }
      parts.hidden = files.length === 0;
    }
    var hv = document.getElementById('heroVersion');
    if (hv && cfg.tag) hv.textContent = cfg.tag;
  }
  /* Takes the newest published release by itself: as soon as a new version is online on GitHub
     (with the setup file and all parts), the button and the version number follow. If GitHub does
     not answer, the values above are used. */
  function newest() {
    var cfg = window.HAA_DOWNLOAD || {};
    var repo = (cfg.repo || '').replace(/^https?:\/\/github\.com\//, '').replace(/\/+$/, '');
    if (cfg.url || !repo || !window.fetch) return;
    var key = 'haa_release', kept = null;
    try { kept = JSON.parse(sessionStorage.getItem(key) || 'null'); } catch (e) { kept = null; }
    if (kept && Date.now() - kept.at < 600000) { use(kept.rel); return; }
    fetch('https://api.github.com/repos/' + repo + '/releases/latest', { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (r) {
        if (!r || !r.tag_name || !r.assets) return;
        var rel = { tag: r.tag_name, date: r.published_at, files: r.assets.filter(function (a) { return a.state === 'uploaded'; }).map(function (a) { return { n: a.name, s: a.size }; }) };
        try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), rel: rel })); } catch (e) { /* private window */ }
        use(rel);
      })
      .catch(function () { /* offline: keep the values above */ });
  }
  function use(rel) {
    var cfg = window.HAA_DOWNLOAD, names = rel.files.map(function (f) { return f.n; });
    var parts = rel.files.filter(function (f) { return /\.zip\.\d+$/.test(f.n); });
    if (names.indexOf(cfg.setup) < 0 || !parts.length) return;   // not complete yet
    cfg.tag = rel.tag;
    cfg.version = rel.tag + ' Playtest';
    cfg.files = parts.map(function (f) { return f.n; }).sort().concat(names.indexOf('Installieren.bat') >= 0 ? ['Installieren.bat'] : []);
    cfg.size = (parts.reduce(function (s, f) { return s + f.s; }, 0) / 1e9).toFixed(1).replace('.', ',') + ' GB';
    var d = document.getElementById('ptDate');
    if (d && rel.date) d.textContent = 'vom ' + new Date(rel.date).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
    apply();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { apply(); newest(); });
  else { apply(); newest(); }
})();
