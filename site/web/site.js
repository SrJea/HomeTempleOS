"use strict";
// HomeTempleOS website: mobile menu and live release data (downloads + release tracker).
// The pages are complete without it; this only refreshes what build-site.py baked in.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---- mobile menu
  const burger = $(".burger"), menu = $("#menu");
  burger?.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    burger.setAttribute("aria-expanded", open);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu?.classList.contains("open")) { menu.classList.remove("open"); burger.setAttribute("aria-expanded", false); }
  });

  // ---- release data
  const needs = $("#tracker") || $("[data-dl-files]") || $("[data-ver]") || $("#ribbonTitle");
  if (!needs) return;

  const gb = (n) => (n / 1e9).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " GB";
  const mb = (n) => (n / 1e6).toLocaleString("es-ES", { maximumFractionDigits: 1 }) + " MB";
  const date = (s) => new Date(s).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" });
  const filesOf = (rel, ed) => {
    const re = new RegExp(`^hometempleos-${ed}-.*\\.iso(\\.part\\d+)?$`);
    const parts = rel.assets.filter((a) => re.test(a.name)).sort((a, b) => a.name.localeCompare(b.name));
    const sha = rel.assets.find((a) => a.name.startsWith(`hometempleos-${ed}-`) && a.name.endsWith(".sha256"));
    return { parts, sha, total: parts.reduce((n, a) => n + a.size, 0) };
  };
  const relVer = (r) => (/(\d+\.\d+\.\d+)/.exec(r.name || "") || [])[1] || r.tag_name.replace(/^v/, "");
  const edVer = (r, ed) => {
    for (const a of r.assets) { const m = new RegExp(`^hometempleos-${ed}-(\\d+\\.\\d+\\.\\d+)-`).exec(a.name); if (m) return m[1]; }
    return null;
  };
  const fromApi = (r) => ({ tag_name: r.tag_name, name: r.name, published_at: r.published_at, html_url: r.html_url,
    prerelease: r.prerelease, draft: r.draft,
    assets: (r.assets || []).map((a) => ({ name: a.name, size: a.size, url: a.browser_download_url })) });

  function render(meta, rels, live) {
    const latest = rels[0];
    if (!latest) return;
    const ver = relVer(latest);

    // downloads
    for (const card of $$(".dl-card[data-ed]")) {
      const { parts, sha, total } = filesOf(latest, card.dataset.ed);
      if (!parts.length) continue;
      $("[data-dl-ver]", card).textContent = `Versión ${edVer(latest, card.dataset.ed) || ver} · ${gb(total)}${parts.length > 1 ? ` en ${parts.length} partes` : ""}`;
      $("[data-dl-files]", card).innerHTML = `<ul class="dl-files">${parts.map((a) =>
        `<li><a href="${esc(a.url)}">${esc(a.name)}</a><span>${gb(a.size)}</span></li>`).join("")}${sha
        ? `<li><a href="${esc(sha.url)}">Suma SHA-256</a><span>comprobación</span></li>` : ""}</ul>`;
    }

    // tracker
    const tr = $("#tracker");
    if (tr) {
      tr.innerHTML = rels.map((r, i) => {
        const hl = meta.highlights?.[r.tag_name] || meta.highlights?.["v" + relVer(r)];
        const assets = Object.entries(meta.editions).map(([ed, m]) => {
          const { parts, total } = filesOf(r, ed);
          return parts.length ? `<div><b>${esc(m.name)}</b><span>${gb(total)}${parts.length > 1 ? ` · ${parts.length} partes` : ""}</span></div>` : "";
        }).join("");
        const pdf = r.assets.find((a) => /\.pdf$/.test(a.name));
        const badge = i === 0 ? '<span class="pill">Actual</span>' : r.prerelease ? '<span class="pill grey">Prueba</span>' : "";
        return `<li class="rel${i === 0 ? " latest" : ""}"><div class="rel-head"><h3>${esc(r.name || r.tag_name)}</h3>${badge}
          <time datetime="${esc(r.published_at)}">${r.published_at ? date(r.published_at) : ""}</time></div>
          <div class="rel-body">${hl ? `<h4>Novedades</h4><ul>${hl.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : ""}
          <div class="rel-assets">${assets}${pdf ? `<div><b><a href="${esc(pdf.url)}">Guía de uso</a></b><span>PDF · ${mb(pdf.size)}</span></div>` : ""}</div>
          <a href="${esc(r.html_url)}">Notas técnicas y archivos en GitHub →</a></div></li>`;
      }).join("");
    }

    // version labels on the other pages
    for (const el of $$("[data-ver]")) {
      const v = edVer(latest, el.dataset.ver);
      if (v) el.textContent = v;
    }
    const when = latest.published_at ? date(latest.published_at) : "";
    if ($("#relEyebrow")) $("#relEyebrow").textContent = `HomeTempleOS ${ver}`;
    if ($("#ribbonTitle")) {
      $("#ribbonTitle").textContent = `HomeTempleOS ${ver}`;
      $("#ribbonText").textContent = when ? `Versión actual de Server, NAS y Desktop, publicada el ${when}.` : "Versión actual de Server, NAS y Desktop.";
    }
    const st = $("#liveStatus");
    if (st && live) {
      st.classList.add("live");
      st.textContent = `En directo desde GitHub · comprobado a las ${new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" })}`;
    }
  }

  fetch("releases.json").then((r) => (r.ok ? r.json() : Promise.reject()))
    .then((meta) => {
      if (meta.releases?.length) render(meta, meta.releases, false);
      return fetch(`https://api.github.com/repos/${meta.repo}/releases?per_page=30`, { headers: { Accept: "application/vnd.github+json" } })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((list) => render(meta, list.filter((r) => !r.draft).map(fromApi), true));
    })
    .catch(() => {});
})();
