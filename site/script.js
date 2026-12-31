/* ============ LIGHT 3.0.0 ============ */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const GOOGLE_HOME = "https://www.google.com/webhp?igu=1";
  const GOOGLE_SEARCH = q => "https://www.google.com/search?igu=1&q=" + encodeURIComponent(q);

  const state = { installed: false, killed: false, history: [], index: -1 };

  $("#year").textContent = new Date().getFullYear();

  /* ---------- Boot loader ---------- */
  const bootMsgs = ["Igniting photons…", "Polishing glass…", "Calibrating lenses…", "Aligning beams…", "Light is ready"];
  let boot = 0;
  const bootTimer = setInterval(() => {
    boot += Math.random() * 9 + 4;
    if (boot >= 100) boot = 100;
    $("#loaderFill").style.width = boot + "%";
    $("#loaderText").textContent = bootMsgs[Math.min(bootMsgs.length - 1, Math.floor(boot / 25))];
    if (boot === 100) {
      clearInterval(bootTimer);
      setTimeout(() => { $("#loader").classList.add("done"); countUp(); }, 450);
    }
  }, 90);

  /* ---------- Tabs ---------- */
  const indicator = $("#tabIndicator");
  function moveIndicator(tab) {
    indicator.style.width = tab.offsetWidth + "px";
    indicator.style.left = tab.offsetLeft + "px";
  }
  function showTab(name) {
    $$(".tab").forEach(t => t.classList.toggle("active", t.dataset.tab === name));
    $$(".page").forEach(p => p.classList.toggle("active", p.id === "page-" + name));
    moveIndicator($(`.tab[data-tab="${name}"]`));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  $$(".tab").forEach(t => t.addEventListener("click", () => showTab(t.dataset.tab)));
  $$("[data-goto]").forEach(b => b.addEventListener("click", () => showTab(b.dataset.goto)));
  window.addEventListener("resize", () => moveIndicator($(".tab.active")));
  window.addEventListener("load", () => moveIndicator($(".tab.active")));
  setTimeout(() => moveIndicator($(".tab.active")), 50);

  /* ---------- Status ---------- */
  function setStatus(mode, text) {
    const s = $(".status");
    s.classList.remove("on", "off");
    if (mode) s.classList.add(mode);
    $("#statusText").textContent = text;
  }

  /* ---------- Install flow ---------- */
  const steps = [
    [0,  "Fetching GitHub....",          "Connecting to github.com/light-browser"],
    [18, "Fetching GitHub....",          "Resolving release light@3.0.0"],
    [35, "Downloading Light 3.0.0…",     "Pulling core.bundle (2.4 MB)"],
    [58, "Unpacking glass engine…",      "Extracting liquid-glass shaders"],
    [76, "Linking Google embed…",        "Binding search frame to google.com"],
    [92, "Finalizing…",                  "Verifying integrity · OK"],
  ];
  $("#installBtn").addEventListener("click", () => {
    if (state.installed) { showTab("browser"); return; }
    const btn = $("#installBtn");
    btn.disabled = true;
    $("#installLabel").textContent = "Installing…";
    $("#progressCard").classList.remove("hidden");
    $("#progressLog").innerHTML = "";
    let p = 0, step = -1;
    const timer = setInterval(() => {
      p += Math.random() * 2.6 + 0.6;
      if (p > 100) p = 100;
      const next = steps.findLastIndex ? steps.findLastIndex(s => p >= s[0]) : steps.map(s => p >= s[0]).lastIndexOf(true);
      if (next !== step) {
        step = next;
        $("#progressText").textContent = steps[step][1];
        const line = document.createElement("div");
        line.textContent = steps[step][2];
        $("#progressLog").appendChild(line);
        const log = $("#progressLog");
        while (log.children.length > 4) log.removeChild(log.firstChild);
      }
      $("#progressFill").style.width = p + "%";
      $("#progressPct").textContent = Math.floor(p) + "%";
      if (p === 100) {
        clearInterval(timer);
        $("#progressText").textContent = "Light installed ✓";
        setTimeout(finishInstall, 600);
      }
    }, 60);
  });

  function finishInstall() {
    state.installed = true;
    $("#installBtn").disabled = false;
    $("#installLabel").textContent = "Open Light";
    $("#browserLock").remove();
    $("#lockedScreen").classList.add("hidden");
    $("#browserShell").classList.remove("hidden");
    setStatus("on", "Light running");
    navigate(GOOGLE_HOME);
    showTab("browser");
  }

  /* ---------- Browser ---------- */
  const frame = $("#lightFrame");
  const frameLoader = $("#frameLoader");
  function load(url) {
    if (state.killed) return;
    frameLoader.classList.remove("gone");
    frame.src = url;
  }
  function navigate(url) {
    state.history = state.history.slice(0, state.index + 1);
    state.history.push(url);
    state.index = state.history.length - 1;
    load(url);
  }
  frame.addEventListener("load", () => frameLoader.classList.add("gone"));

  $("#omnibox").addEventListener("submit", e => {
    e.preventDefault();
    const q = $("#omniInput").value.trim();
    if (!q) return navigate(GOOGLE_HOME);
    navigate(GOOGLE_SEARCH(q));
  });
  $("#backBtn").addEventListener("click", () => { if (state.index > 0) load(state.history[--state.index]); });
  $("#fwdBtn").addEventListener("click", () => { if (state.index < state.history.length - 1) load(state.history[++state.index]); });
  $("#reloadBtn").addEventListener("click", () => load(state.history[state.index] || GOOGLE_HOME));
  $("#homeBtn").addEventListener("click", () => { $("#omniInput").value = ""; navigate(GOOGLE_HOME); });

  /* ---------- Kill Light ---------- */
  $("#killBtn").addEventListener("click", () => {
    state.killed = true;
    const flash = document.createElement("div");
    flash.className = "shutdown-flash";
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 800);
    frame.src = "about:blank";
    $("#killedScreen").classList.remove("hidden");
    $("#omniInput").disabled = true;
    setStatus("off", "Light killed");
  });
  $("#rebootBtn").addEventListener("click", () => {
    $("#killedScreen").classList.add("hidden");
    $("#omniInput").disabled = false;
    state.killed = false;
    setStatus("on", "Light running");
    navigate(GOOGLE_HOME);
  });

  /* ---------- Count-up stats ---------- */
  function countUp() {
    $$("[data-count]").forEach(el => {
      const target = parseFloat(el.dataset.count);
      const dec = target % 1 !== 0 ? 1 : 0;
      const start = performance.now();
      const tick = now => {
        const t = Math.min(1, (now - start) / 1400);
        const e = 1 - Math.pow(1 - t, 3);
        el.textContent = (target * e).toFixed(dec);
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }

  /* ---------- Subtle 3D tilt ---------- */
  if (matchMedia("(hover:hover)").matches) {
    $$(".tilt").forEach(el => {
      const base = el.id === "heroDevice" ? 18 : 0;
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(1000px) rotateX(${base - y * 8}deg) rotateY(${x * 10}deg)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = base ? `rotateX(${base}deg)` : "";
      });
    });
  }
})();
