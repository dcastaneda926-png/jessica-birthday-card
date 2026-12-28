(() => {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- stars ---------- */
  const stars = $("#stars");
  for (let i = 0; i < 46; i++) {
    const s = document.createElement("span");
    s.className = "star";
    const size = Math.random() * 2 + 1;
    s.style.width = s.style.height = size + "px";
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 55 + "%";
    s.style.animationDelay = (-Math.random() * 4).toFixed(2) + "s";
    stars.appendChild(s);
  }

  /* ---------- snow, stirrable ---------- */
  const canvas = $("#snow");
  const ctx = canvas.getContext("2d");
  let W = 0, H = 0, dpr = 1;
  const flakes = [];
  const pointer = { x: -9999, y: -9999, active: false };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function makeFlake(initial) {
    return {
      x: Math.random() * W,
      y: initial ? Math.random() * H : -10,
      r: Math.random() * 2.2 + 0.6,
      vy: Math.random() * 0.7 + 0.35,
      vx: Math.random() * 0.4 - 0.2,
      drift: Math.random() * Math.PI * 2,
      a: Math.random() * 0.55 + 0.35,
      px: 0,
      py: 0,
    };
  }
  function seed() {
    flakes.length = 0;
    const n = Math.round(Math.min(160, Math.max(70, (W * H) / 9000)));
    for (let i = 0; i < n; i++) flakes.push(makeFlake(true));
  }
  resize();
  seed();
  window.addEventListener("resize", () => { resize(); seed(); });

  function stir(x, y) {
    pointer.x = x; pointer.y = y; pointer.active = true;
  }
  window.addEventListener("pointermove", (e) => stir(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerdown", (e) => stir(e.clientX, e.clientY), { passive: true });
  window.addEventListener("pointerleave", () => { pointer.active = false; });

  function drawSnow() {
    ctx.clearRect(0, 0, W, H);
    for (const f of flakes) {
      if (!reduce) {
        f.drift += 0.01;
        f.y += f.vy;
        f.x += f.vx + Math.sin(f.drift) * 0.25;
        if (pointer.active) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          const R = 110;
          if (d2 < R * R && d2 > 0.1) {
            const d = Math.sqrt(d2);
            const force = (1 - d / R) * 2.4;
            f.px += (dx / d) * force;
            f.py += (dy / d) * force;
          }
        }
        f.px *= 0.92;
        f.py *= 0.92;
        f.x += f.px;
        f.y += f.py;
        if (f.y > H + 8) { f.y = -8; f.x = Math.random() * W; }
        if (f.x > W + 8) f.x = -8;
        if (f.x < -8) f.x = W + 8;
      }
      ctx.beginPath();
      ctx.fillStyle = "rgba(252,248,231," + f.a + ")";
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduce) requestAnimationFrame(drawSnow);
  }
  drawSnow();

  /* ---------- string lights ---------- */
  function paintLights(lights) {
    if (!lights) return;
    const colors = ["#f6d98a", "#e23a42", "#fff1cc", "#f08a32", "#f6d98a", "#8fd6ad", "#e23a42", "#fff1cc", "#f6d98a"];
    let html = '<svg class="wire" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 4 Q 50 30, 100 8 T 200 10 T 300 8 T 400 4" fill="none" stroke="#2a4a36" stroke-width="1.6"/></svg>';
    const n = 9;
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 100;
      const sag = Math.sin((i + 0.5) / n * Math.PI) * 14;
      html += '<span class="light" style="left:' + x.toFixed(2) + '%;top:' + (6 + sag).toFixed(1) + 'px;--c:' + colors[i % colors.length] + ';animation-delay:' + (-i * 0.35).toFixed(2) + 's"></span>';
    }
    lights.innerHTML = html;
  }
  paintLights($("#lights"));
  paintLights($("#introLights"));

  /* ---------- toast ---------- */
  const toast = $("#toast");
  let toastTimer;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function buzz(ms) {
    if (navigator.vibrate) try { navigator.vibrate(ms); } catch (_) {}
  }

  /* ---------- intro pumpkin wink ---------- */
  const introPumpkin = $("#introPumpkin");
  let introTaps = 0;
  introPumpkin.addEventListener("click", () => {
    introTaps++;
    introPumpkin.classList.remove("wink");
    void introPumpkin.offsetWidth;
    introPumpkin.classList.add("wink");
    buzz(12);
    if (introTaps === 1) showToast("The jack-o'-lantern winked at you.");
    else if (introTaps >= 3) showToast("It says: open the present first.");
  });

  /* ---------- unwrap ---------- */
  const gift = $("#gift");
  const intro = $("#intro");
  const card = $("#card");
  let opened = false;

  function burst(x, y) {
    if (reduce) return;
    const bits = ["#c8202a", "#e0c27a", "#fcf8e7", "#e8762a", "#0b4a32", "#f3d58c"];
    for (let i = 0; i < 42; i++) {
      const el = document.createElement("span");
      el.className = "confetti";
      const s = 5 + Math.random() * 6;
      el.style.width = s + "px";
      el.style.height = s * (Math.random() > 0.5 ? 0.45 : 1) + "px";
      el.style.background = bits[i % bits.length];
      el.style.left = x + "px";
      el.style.top = y + "px";
      el.style.borderRadius = Math.random() > 0.6 ? "50%" : "2px";
      document.body.appendChild(el);
      const ang = Math.random() * Math.PI * 2;
      const dist = 80 + Math.random() * 220;
      const dx = Math.cos(ang) * dist;
      const dy = Math.sin(ang) * dist - 40;
      el.animate(
        [
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          { transform: "translate(" + dx + "px," + (dy + 180) + "px) rotate(" + (Math.random() * 540) + "deg)", opacity: 0 },
        ],
        { duration: 1100 + Math.random() * 700, easing: "cubic-bezier(.2,.7,.3,1)" }
      ).onfinish = () => el.remove();
    }
  }

  function releaseBats(count, scare) {
    if (reduce) return;
    const layer = $("#batsLayer");
    for (let i = 0; i < count; i++) {
      const b = document.createElement("div");
      b.className = scare ? "fly-bat scare-bat" : "fly-bat";
      b.style.top = (scare ? 2 + Math.random() * 78 : 6 + Math.random() * 30) + "%";
      b.style.left = "-8%";
      b.style.animationDuration = (scare ? 0.9 + Math.random() * 0.7 : 1.6 + Math.random() * 0.8) + "s";
      b.style.animationDelay = i * (scare ? 0.045 : 0.12) + "s";
      const size = scare ? 54 + Math.round(Math.random() * 46) : 46;
      b.innerHTML = '<svg viewBox="0 0 64 28" width="' + size + '" height="' + Math.round(size * 22 / 46) + '"><path d="M2 16 C 10 4, 20 6, 26 14 C 28 6, 34 2, 40 1 C 38 8, 42 12, 48 14 C 56 8, 62 10, 62 16 C 54 16, 52 22, 48 26 C 44 20, 40 20, 36 24 C 32 19, 28 19, 24 24 C 20 20, 14 18, 2 16Z" fill="#0c0914" stroke="#c9bce8" stroke-width="1.4"/></svg>';
      layer.appendChild(b);
      setTimeout(() => b.remove(), 5000);
    }
  }

  function unwrap() {
    if (opened) return;
    opened = true;
    gift.classList.add("shake");
    buzz([18, 40, 18]);
    const go = () => {
      gift.classList.add("opened");
      const r = gift.getBoundingClientRect();
      burst(r.left + r.width / 2, r.top + r.height * 0.35);
      releaseBats(5);
      setTimeout(() => {
        intro.classList.add("leaving");
        setTimeout(() => {
          intro.hidden = true;
          document.body.classList.remove("is-intro");
          card.hidden = false;
          card.classList.add("enter");
          window.scrollTo(0, 0);
          const seal = $("#seal");
          if (seal) seal.focus({ preventScroll: true });
        }, reduce ? 0 : 850);
      }, reduce ? 0 : 700);
    };
    setTimeout(go, reduce ? 0 : 480);
  }
  gift.addEventListener("click", unwrap);

  /* ---------- letter ---------- */
  const seal = $("#seal");
  const envelope = $("#envelope");
  const letter = $("#letter");
  seal.addEventListener("click", () => {
    if (envelope.classList.contains("open")) return;
    envelope.classList.add("open");
    seal.setAttribute("aria-expanded", "true");
    letter.setAttribute("aria-hidden", "false");
    buzz(20);
    const r = seal.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2);
    setTimeout(() => {
      letter.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }, reduce ? 0 : 350);
  });

  /* ---------- ornaments ---------- */
  const wishes = [
    { kind: "bauble", color: "#c8202a", wish: "May this year wrap you in cozy nights, warm hugs, and all the love you give everyone else." },
    { kind: "pumpkin", color: "#e8762a", wish: "May every spooky little thrill make you giggle, and may the sweet scares always end in a smile." },
    { kind: "star", color: "#e0c27a", wish: "May your birthday feel as magical as you are, Jessica, full of joy from the first candle to the last." },
    { kind: "ghost", color: "#f4f1ff", wish: "May you always have someone to laugh with, and a friendly little ghost to keep you company." },
    { kind: "bauble", color: "#0f5a3d", wish: "May the year ahead be gentle and bright, and may you always know how loved you are, Jess." },
  ];
  const garland = $("#garland");
  const wishPop = $("#wishPop");
  const foundCount = $("#foundCount");
  const found = new Set();

  function ornamentSVG(w, i) {
    const string = '<line x1="40" y1="0" x2="40" y2="28" stroke="#e0c27a" stroke-width="1.4"/><rect x="34" y="26" width="12" height="8" rx="2" fill="#d7b56a"/>';
    if (w.kind === "pumpkin") {
      return '<svg viewBox="0 0 80 120">' + string +
        '<ellipse cx="40" cy="74" rx="26" ry="30" fill="#e06a22"/>' +
        '<ellipse cx="28" cy="74" rx="12" ry="28" fill="#c9531d"/>' +
        '<ellipse cx="52" cy="74" rx="12" ry="28" fill="#c9531d"/>' +
        '<ellipse cx="40" cy="74" rx="14" ry="30" fill="#f08a32"/>' +
        '<path d="M38 46 C 37 40, 41 36, 45 34" stroke="#4d6b2a" stroke-width="3" fill="none"/>' +
        '<path d="M30 68 L38 64 L36 74Z" fill="#3a1608"/><path d="M50 68 L42 64 L44 74Z" fill="#3a1608"/>' +
        '<path d="M28 82 Q 40 92 52 82 Q 46 90 40 90 Q 34 90 28 82Z" fill="#ffd36b"/>' +
        '<path d="M24 48 C 26 36, 40 30, 54 34 C 48 36, 48 40, 50 44 C 42 40, 32 42, 28 50Z" fill="#c8202a"/>' +
        '<rect x="22" y="46" width="36" height="7" rx="3.5" fill="#fcf8e7"/>' +
        '<circle cx="54" cy="35" r="4" fill="#fcf8e7"/>' +
        '</svg>';
    }
    if (w.kind === "ghost") {
      return '<svg viewBox="0 0 80 120">' + string +
        '<path d="M18 104 V62 C18 40, 28 32, 40 32 C52 32, 62 40, 62 62 V104 C58 99, 54 99, 50 104 C46 109, 42 109, 38 104 C34 99, 30 99, 26 104 C22 108, 20 107, 18 104Z" fill="#f7f5ff"/>' +
        '<ellipse cx="33" cy="64" rx="3.2" ry="4.4" fill="#1d1a2b"/><ellipse cx="47" cy="64" rx="3.2" ry="4.4" fill="#1d1a2b"/>' +
        '<path d="M35 74 Q40 79 45 74" stroke="#1d1a2b" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="28" cy="72" rx="3.4" ry="2" fill="#f5a3b5" opacity=".8"/><ellipse cx="52" cy="72" rx="3.4" ry="2" fill="#f5a3b5" opacity=".8"/>' +
        '</svg>';
    }
    if (w.kind === "star") {
      return '<svg viewBox="0 0 80 120">' + string +
        '<path d="M40 40 L46 58 L66 58 L50 70 L56 90 L40 78 L24 90 L30 70 L14 58 L34 58Z" fill="#e0c27a" stroke="#f6e7b8" stroke-width="1"/>' +
        '<path d="M40 48 L43 58 L53 58 L45 64 L48 74 L40 68Z" fill="#fff6d8" opacity=".55"/>' +
        '</svg>';
    }
    const shine = w.color === "#0f5a3d" ? "#3d9a6c" : "#ef6a70";
    return '<svg viewBox="0 0 80 120">' + string +
      '<circle cx="40" cy="74" r="28" fill="' + w.color + '"/>' +
      '<circle cx="40" cy="74" r="28" fill="none" stroke="#f3d58c" stroke-opacity=".55"/>' +
      '<ellipse cx="31" cy="64" rx="7" ry="10" fill="#fff" opacity=".28"/>' +
      '<path d="M18 74 Q40 66 62 74" stroke="' + shine + '" stroke-width="3" fill="none" opacity=".7"/>' +
      '<path d="M20 84 Q40 92 60 84" stroke="#f3d58c" stroke-width="2" fill="none" opacity=".7"/>' +
      '</svg>';
  }

  wishes.forEach((w, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "orn";
    b.setAttribute("aria-label", "Ornament " + (i + 1) + " of 5. Tap for a wish.");
    b.innerHTML = ornamentSVG(w, i);
    b.addEventListener("click", () => {
      b.classList.remove("tapped");
      void b.offsetWidth;
      b.classList.add("tapped");
      b.classList.add("found");
      found.add(i);
      wishPop.textContent = w.wish;
      foundCount.textContent = found.size + " of 5 wishes found";
      buzz(10);
      if (found.size === 5) {
        foundCount.textContent = "All 5 wishes found. The secret is still waiting below.";
      }
    });
    garland.appendChild(b);
  });

  /* ---------- candles ---------- */
  const candles = $$(".candle");
  const hits = $$(".candle-hit");
  const cakeStage = $(".cake-stage");
  const blowAll = $("#blowAll");
  const relight = $("#relight");
  const wishMade = $("#wishMade");
  const cakeSub = $("#cakeSub");
  let out = new Set();

  function checkWish() {
    if (out.size === 3) {
      cakeStage.classList.add("dark", "wished");
      wishMade.textContent = "Wish made. A little ghost brought you a present.";
      cakeSub.textContent = "All three candles are out.";
      blowAll.hidden = true;
      relight.hidden = false;
      releaseBats(3);
      buzz([12, 30, 12]);
    }
  }
  function blow(i) {
    if (out.has(i)) return;
    out.add(i);
    candles[i].classList.add("out");
    hits[i].setAttribute("aria-pressed", "true");
    buzz(8);
    checkWish();
  }
  hits.forEach((h) => {
    h.setAttribute("aria-pressed", "false");
    h.addEventListener("click", () => blow(Number(h.dataset.candle)));
  });
  blowAll.addEventListener("click", () => {
    [0, 1, 2].forEach((i, n) => setTimeout(() => blow(i), reduce ? 0 : n * 180));
  });
  relight.addEventListener("click", () => {
    out = new Set();
    candles.forEach((c) => c.classList.remove("out"));
    hits.forEach((h) => h.setAttribute("aria-pressed", "false"));
    cakeStage.classList.remove("dark", "wished");
    wishMade.textContent = "";
    cakeSub.textContent = "Tap each candle, or blow them all out at once.";
    blowAll.hidden = false;
    relight.hidden = true;
  });

  /* ---------- hidden haunt ---------- */
  const haunt = $("#hauntPumpkin");
  const reveal = $("#hauntReveal");
  const pips = $$(".tap-pips i", haunt);
  let hauntTaps = 0;
  let hauntedDone = false;
  haunt.addEventListener("click", () => {
    if (hauntedDone) {
      haunt.classList.remove("bump");
      void haunt.offsetWidth;
      haunt.classList.add("bump");
      return;
    }
    hauntTaps++;
    pips.forEach((p, i) => p.classList.toggle("on", i < hauntTaps));
    haunt.classList.remove("bump");
    void haunt.offsetWidth;
    haunt.classList.add("bump");
    buzz(14);
    if (hauntTaps < 3) {
      showToast(hauntTaps === 1 ? "It flickered..." : "Something moved behind it...");
      return;
    }
    hauntedDone = true;
    toast.classList.remove("show");
    document.body.classList.add("haunted");
    const flash = $("#flash");
    if (!reduce) {
      card.classList.remove("enter");
      flash.classList.add("scare");
      document.body.classList.add("scare-shake");
      buzz([40, 50, 70, 40, 90]);
      releaseBats(22, true);
    }
    setTimeout(() => {
      document.body.classList.remove("haunted", "scare-shake");
      flash.classList.remove("scare", "on");
      reveal.hidden = false;
      reveal.closest(".haunt-panel").classList.add("revealed");
      reveal.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    }, reduce ? 0 : 1150);
  });

  /* ---------- replay ---------- */
  $("#replay").addEventListener("click", () => {
    window.location.reload();
  });
})();
