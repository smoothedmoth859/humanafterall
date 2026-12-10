/* ═══════════════════════════════════════════════════════════
   HUMAN AFTER ALL — Playtest download
   After uploading a new build as a GitHub release, edit only these values:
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
  tag: "v0.4",
  setup: "HumanAfterAll_Setup.bat",
  files: [
    "HumanAfterAll_v0.4.zip.001",
    "HumanAfterAll_v0.4.zip.002",
    "Installieren.bat"
  ],
  url: "",
  version: "v0.4 Playtest",
  size: "2.5 GB"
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
})();
