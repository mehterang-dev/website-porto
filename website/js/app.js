/* ==========================================================
   IQBAL RIZA AFGHONI — Interaksi Minimalis & Kartu 3D
   ========================================================== */

(function () {
  const M = window.MY_ID;
  const html = document.documentElement;

  const STORAGE = {
    theme: "iqbal_myid_theme_v1",
    accent: "iqbal_myid_accent_v1"
  };

  let currentView = "id";
  let isFlipped = false;
  let toastTimer = null;

  const cardScene = document.getElementById("card-scene");
  const cardFlipper = document.getElementById("card-flipper");
  const cardContent = document.getElementById("card-content");
  const toastEl = document.getElementById("toast");
  const clockEl = document.getElementById("live-clock");
  const themeIcon = document.getElementById("theme-icon");

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2100);
  }

  function copyText(text, label) {
    const fallback = () => {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
      showToast(label || "Tersalin");
    };

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label || "Tersalin")).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ==================== Hydrate Static Info ==================== */
  document.title = `${M.name} — ${M.role}`;
  document.getElementById("top-domain").textContent = M.domain;
  document.getElementById("card-serial").textContent = M.serial;
  document.getElementById("card-location").textContent = M.location;
  document.getElementById("card-status").textContent = M.status;
  document.getElementById("back-domain").textContent = M.domain;
  document.getElementById("back-motto").textContent = M.motto;
  document.getElementById("back-handle").textContent = M.handle;
  document.getElementById("back-year").textContent = M.year;

  /* ==================== Geometric Stamp (Back) ==================== */
  function buildStamp(seedStr) {
    let hash = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      hash ^= seedStr.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const size = 9;
    const half = Math.ceil(size / 2);
    let rects = "";

    const cornerSet = new Set([
      "0,0", "0,1", "1,0",
      "8,0", "7,0", "8,1",
      "0,8", "1,8", "0,7"
    ]);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < half; x++) {
        hash = Math.imul(hash ^ (x * 31 + y * 17), 16777619);
        const on = cornerSet.has(`${x},${y}`) || (Math.abs(hash) % 10 > 4);
        if (on) {
          rects += `<rect x="${x}" y="${y}" width="1" height="1" rx="0.22" fill="currentColor"/>`;
          const mx = size - 1 - x;
          if (mx !== x) {
            rects += `<rect x="${mx}" y="${y}" width="1" height="1" rx="0.22" fill="currentColor"/>`;
          }
        }
      }
    }
    return `<svg viewBox="0 0 ${size} ${size}" style="color:var(--accent);">${rects}</svg>`;
  }

  document.getElementById("qr-stamp").innerHTML = buildStamp(M.domain + M.name);

  /* ==================== Render Views ==================== */
  function renderView(view) {
    currentView = view;
    document.querySelectorAll(".dock-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.view === view);
    });

    if (isFlipped) {
      isFlipped = false;
      cardFlipper.classList.remove("is-flipped");
    }

    const avatarHtml = M.photo
      ? `<img src="${esc(M.photo)}" alt="${esc(M.name)}" />`
      : esc(M.initials);

    let htmlOut = "";

    if (view === "id") {
      htmlOut = `
        <div class="view-enter">
          <div class="identity-top">
            <div class="monogram">${avatarHtml}</div>
            <div class="name-block">
              <h1>${esc(M.name)}</h1>
              <p class="role-line">${esc(M.role)} · ${esc(M.campus)}</p>
            </div>
          </div>
          <p class="bio-text">${esc(M.bio)}</p>
          <div class="facts-grid">
            ${M.facts
              .map(
                (f) => `
                <div class="fact-box">
                  <div class="fact-label">${esc(f.label)}</div>
                  <div class="fact-value">${esc(f.value)}</div>
                </div>`
              )
              .join("")}
          </div>
          <div class="skill-strip">
            ${M.skills.map((s) => `<span class="skill-pill">${esc(s)}</span>`).join("")}
          </div>
          <div class="cta-row">
            <button class="btn-solid" data-goto="kontak">Hubungi</button>
            <a class="btn-ghost" href="${esc(encodeURI(M.cvFile))}" target="_blank" rel="noopener">Lihat CV</a>
          </div>
        </div>
      `;
    } else if (view === "prestasi") {
      htmlOut = `
        <div class="view-enter scroll-zone">
          <p class="section-kicker">Prestasi &amp; Partisipasi (${M.achievements.length})</p>
          <div class="ach-list">
            ${M.achievements
              .map(
                (a) => `
                <div class="ach-item">
                  <div class="ach-top">
                    <span class="ach-cat">${esc(a.num)} · ${esc(a.category)}</span>
                    <span class="ach-year">${esc(a.year)}</span>
                  </div>
                  <div class="ach-title">${esc(a.title)}</div>
                  <div class="ach-detail">${esc(a.detail)}</div>
                </div>`
              )
              .join("")}
          </div>
        </div>
      `;
    } else if (view === "jejak") {
      htmlOut = `
        <div class="view-enter scroll-zone">
          <p class="group-label">Pengalaman Organisasi</p>
          <div>
            ${M.experiences
              .map(
                (ex) => `
                <div class="timeline-item">
                  <div class="tl-period">${esc(ex.period)}</div>
                  <div>
                    <div class="tl-role">${esc(ex.role)}</div>
                    <div class="tl-org">${esc(ex.org)}</div>
                    <div class="tl-summary">${esc(ex.summary)}</div>
                  </div>
                </div>`
              )
              .join("")}
          </div>
          <p class="group-label spaced">Pendidikan</p>
          <div>
            ${M.education
              .map(
                (ed) => `
                <div class="timeline-item">
                  <div class="tl-period">${esc(ed.period)}</div>
                  <div>
                    <div class="tl-role">${esc(ed.school)}</div>
                    <div class="tl-summary">${esc(ed.note)}</div>
                  </div>
                </div>`
              )
              .join("")}
          </div>
          <div class="lang-row">
            ${M.languages
              .map((l) => `<span class="lang-chip">${esc(l.name)}<span>${esc(l.level)}</span></span>`)
              .join("")}
          </div>
        </div>
      `;
    } else if (view === "kontak") {
      htmlOut = `
        <div class="view-enter">
          <p class="section-kicker">Hubungi langsung</p>
          <div class="contact-grid">
            <div class="contact-box">
              <div class="contact-meta">
                <div class="contact-label">Email</div>
                <div class="contact-value">${esc(M.email)}</div>
              </div>
              <div class="contact-actions">
                <button class="icon-chip mono" id="btn-copy-email">Salin</button>
                <a class="icon-chip mono" href="mailto:${esc(M.email)}" style="text-decoration:none;">Kirim</a>
              </div>
            </div>
            <div class="contact-box">
              <div class="contact-meta">
                <div class="contact-label">WhatsApp / Telepon</div>
                <div class="contact-value">${esc(M.phone)}</div>
              </div>
              <div class="contact-actions">
                <button class="icon-chip mono" id="btn-copy-phone">Salin</button>
                <a class="icon-chip mono" href="${esc(M.whatsapp)}" target="_blank" rel="noopener" style="text-decoration:none;">Chat</a>
              </div>
            </div>
            <div class="contact-box">
              <div class="contact-meta">
                <div class="contact-label">Domisili</div>
                <div class="contact-value">${esc(M.location)}</div>
              </div>
            </div>
          </div>
          <div class="cta-row">
            <a class="btn-solid" href="${esc(encodeURI(M.cvFile))}" target="_blank" rel="noopener">Unduh CV (PDF)</a>
            <button class="btn-ghost" id="btn-kontak-vcard">Simpan Kontak</button>
          </div>
        </div>
      `;
    }

    cardContent.innerHTML = htmlOut;

    cardContent.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.onclick = () => renderView(btn.dataset.goto);
    });

    const copyEmail = cardContent.querySelector("#btn-copy-email");
    if (copyEmail) copyEmail.onclick = () => copyText(M.email, "Email disalin");

    const copyPhone = cardContent.querySelector("#btn-copy-phone");
    if (copyPhone) copyPhone.onclick = () => copyText(M.phone, "Nomor disalin");

    const kVcard = cardContent.querySelector("#btn-kontak-vcard");
    if (kVcard) kVcard.onclick = downloadVcard;
  }

  /* ==================== Flip ==================== */
  function toggleFlip() {
    isFlipped = !isFlipped;
    cardFlipper.classList.toggle("is-flipped", isFlipped);
  }

  document.getElementById("btn-flip-front").onclick = toggleFlip;
  document.getElementById("btn-flip-back").onclick = toggleFlip;
  document.getElementById("dock-flip").onclick = toggleFlip;

  /* ==================== Copy Link & Real vCard ==================== */
  function downloadVcard() {
    const cleanPhone = M.phone.replace(/[^\d+]/g, "");
    const vcard = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `FN:${M.name}`,
      `TITLE:${M.role}`,
      `ORG:${M.campus}`,
      `TEL;TYPE=CELL:${cleanPhone}`,
      `EMAIL:${M.email}`,
      `ADR:;;${M.location};;;Indonesia`,
      `URL:https://${M.domain}`,
      "END:VCARD"
    ].join("\n");
    const blob = new Blob([vcard], { type: "text/vcard;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Iqbal-Riza-Afghoni.vcf";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Kontak (.vcf) berhasil diunduh");
  }

  document.getElementById("btn-copy-top").onclick = () =>
    copyText(`https://${M.domain}`, `Disalin: ${M.domain}`);
  document.getElementById("btn-copy-back").onclick = () =>
    copyText(`https://${M.domain}`, `Disalin: ${M.domain}`);
  document.getElementById("btn-save-vcard").onclick = downloadVcard;

  /* ==================== Theme & Accent ==================== */
  function applyTheme(mode) {
    html.setAttribute("data-theme", mode);
    localStorage.setItem(STORAGE.theme, mode);
    themeIcon.innerHTML =
      mode === "dark"
        ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
        : '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>';
  }

  function applyAccent(accent) {
    html.setAttribute("data-accent", accent);
    localStorage.setItem(STORAGE.accent, accent);
    document.querySelectorAll(".accent-dot").forEach((d) => {
      d.classList.toggle("active", d.dataset.accent === accent);
    });
  }

  applyTheme(localStorage.getItem(STORAGE.theme) || "light");
  applyAccent(localStorage.getItem(STORAGE.accent) || "ink");

  document.getElementById("dock-theme").onclick = () => {
    applyTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark");
  };

  document.querySelectorAll(".accent-dot").forEach((dot) => {
    dot.onclick = () => applyAccent(dot.dataset.accent);
  });

  /* ==================== Dock Navigation ==================== */
  document.querySelectorAll(".dock-btn").forEach((btn) => {
    btn.onclick = () => renderView(btn.dataset.view);
  });

  /* ==================== Tactile 3D Tilt & Sheen ==================== */
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!prefersReduced) {
    window.addEventListener("pointermove", (e) => {
      if (window.innerWidth <= 520) return;
      const rect = cardScene.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (window.innerWidth / 2);
      const dy = (e.clientY - cy) / (window.innerHeight / 2);
      const rx = Math.max(-6, Math.min(6, -dy * 5.5));
      const ry = Math.max(-7, Math.min(7, dx * 6.5));
      cardScene.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;

      const mx = ((e.clientX - rect.left) / rect.width) * 100;
      const my = ((e.clientY - rect.top) / rect.height) * 100;
      cardScene.style.setProperty("--mx", `${mx}%`);
      cardScene.style.setProperty("--my", `${my}%`);
    });

    document.addEventListener("pointerleave", () => {
      cardScene.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  /* ==================== Keyboard Shortcuts ==================== */
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    if (k === "1") renderView("id");
    else if (k === "2") renderView("prestasi");
    else if (k === "3") renderView("jejak");
    else if (k === "4") renderView("kontak");
    else if (k === "f") toggleFlip();
    else if (k === "t") {
      applyTheme(html.getAttribute("data-theme") === "dark" ? "light" : "dark");
    } else if (k === "c") {
      copyText(`https://${M.domain}`, `Disalin: ${M.domain}`);
    }
  });

  /* ==================== Live Clock ==================== */
  function tickClock() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    clockEl.textContent = `${hh}:${mm}`;
  }
  tickClock();
  setInterval(tickClock, 10000);

  renderView("id");
})();
