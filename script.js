/* ==========================================================
   SCRIPT.JS — Matter.js Physics + Animations + Interactions
   ========================================================== */

(() => {
  "use strict";

  /* ---------- TYPING EFFECT ---------- */
  const titles = [
    "AI & Data Science Engineer",
    "Data Analyst",
    "Creative Technologist",
  ];
  const typedEl = document.getElementById("typed-text");
  let titleIdx = 0, charIdx = 0, deleting = false;

  function typeLoop() {
    const current = titles[titleIdx];
    if (!deleting) {
      typedEl.textContent = current.slice(0, ++charIdx);
      if (charIdx === current.length) { deleting = true; setTimeout(typeLoop, 2000); return; }
      setTimeout(typeLoop, 70 + Math.random() * 40);
    } else {
      typedEl.textContent = current.slice(0, --charIdx);
      if (charIdx === 0) { deleting = false; titleIdx = (titleIdx + 1) % titles.length; setTimeout(typeLoop, 400); return; }
      setTimeout(typeLoop, 35);
    }
  }
  typeLoop();

  /* ---------- SCROLL-TRIGGERED ANIMATIONS ---------- */
  const observer = new IntersectionObserver(
    (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("visible"); }),
    { threshold: 0.15 }
  );
  document.querySelectorAll(".anim-fade-up, .anim-reveal").forEach((el) => observer.observe(el));

  /* ---------- NAVBAR TOGGLE (mobile) ---------- */
  const toggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  toggle.addEventListener("click", () => navLinks.classList.toggle("open"));
  navLinks.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => navLinks.classList.remove("open"))
  );

  /* ---------- MAGNETIC BUTTONS ---------- */
  document.querySelectorAll(".magnetic-btn").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      btn.style.transform = `translate(${dx * 0.3}px, ${dy * 0.3}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = "translate(0,0)"; });
  });

  /* ==========================================================
     MATTER.JS — ZERO-GRAVITY SKILLS ARENA
     ========================================================== */
  const {
    Engine, Runner, Bodies, Body, Composite, Mouse, MouseConstraint, Events,
  } = Matter;

  const container = document.getElementById("physics-container");
  const canvas = document.getElementById("skills-canvas");
  const ctx = canvas.getContext("2d");

  const SKILLS = [
    { name: "Python",       color: "#00f0ff" },
    { name: "JavaScript",   color: "#f7df1e" },
    { name: "HTML",         color: "#ff6b35" },
    { name: "CSS",          color: "#8338ec" },
    { name: "NumPy",        color: "#4dc9f6" },
    { name: "Pandas",       color: "#3a86ff" },
    { name: "Plotly",       color: "#ff006e" },
    { name: "Streamlit",    color: "#ff3366" },
    { name: "K-Means",      color: "#7b2ff7" },
    { name: "Gemini AI",    color: "#00ff88" },
    { name: "UI/UX",        color: "#ff006e" },
    { name: "Data Analytics", color: "#00f0ff" },
    { name: "Statistics",   color: "#ffbe0b" },
    { name: "Machine Learning", color: "#7b2ff7" },
    { name: "Cloud",        color: "#3a86ff" },
    { name: "Serverless",   color: "#00ff88" },
    { name: "RFM Analytics", color: "#ff6b35" },
    { name: "Apps Script",  color: "#34a853" },
  ];

  /* Engine */
  const engine = Engine.create({ gravity: { x: 0, y: 0 } });
  const runner = Runner.create();

  let W, H;
  let walls = [];
  let skillBodies = [];

  /* Measure text helper */
  function measureSkill(name) {
    ctx.font = '600 14px "Space Grotesk", sans-serif';
    return ctx.measureText(name).width;
  }

  /* Create walls */
  function createWalls(w, h) {
    const t = 60;
    return [
      Bodies.rectangle(w / 2, -t / 2, w + t * 2, t, { isStatic: true, restitution: 1 }),
      Bodies.rectangle(w / 2, h + t / 2, w + t * 2, t, { isStatic: true, restitution: 1 }),
      Bodies.rectangle(-t / 2, h / 2, t, h + t * 2, { isStatic: true, restitution: 1 }),
      Bodies.rectangle(w + t / 2, h / 2, t, h + t * 2, { isStatic: true, restitution: 1 }),
    ];
  }

  /* Create skill bodies */
  function createSkillBodies(w, h) {
    return SKILLS.map((s) => {
      const tw = measureSkill(s.name);
      const bw = tw + 36;
      const bh = 38;
      const x = 80 + Math.random() * (w - 160);
      const y = 80 + Math.random() * (h - 160);
      const body = Bodies.rectangle(x, y, bw, bh, {
        chamfer: { radius: bh / 2 },
        restitution: 0.85,
        friction: 0.01,
        frictionAir: 0.004,
        density: 0.002,
        label: s.name,
      });
      body.skillColor = s.color;
      body.skillW = bw;
      body.skillH = bh;
      /* initial random velocity */
      Body.setVelocity(body, {
        x: (Math.random() - 0.5) * 4,
        y: (Math.random() - 0.5) * 4,
      });
      return body;
    });
  }

  /* Size canvas and (re)create world */
  function resize() {
    W = container.clientWidth;
    H = container.clientHeight;
    canvas.width = W;
    canvas.height = H;

    /* Remove old bodies */
    Composite.clear(engine.world, false);

    walls = createWalls(W, H);
    skillBodies = createSkillBodies(W, H);
    Composite.add(engine.world, [...walls, ...skillBodies]);

    /* Re-add mouse constraint */
    setupMouse();
  }

  /* Mouse interaction */
  let mConstraint;
  function setupMouse() {
    if (mConstraint) Composite.remove(engine.world, mConstraint);
    const mouse = Mouse.create(canvas);
    mConstraint = MouseConstraint.create(engine, {
      mouse,
      constraint: { stiffness: 0.2, render: { visible: false } },
    });
    Composite.add(engine.world, mConstraint);

    /* keep scroll working when not dragging a body */
    canvas.removeEventListener("wheel", canvas._wheelFix);
    canvas._wheelFix = () => {};
    mouse.element.removeEventListener("wheel", mouse.mousewheel);
  }

  /* Custom render loop */
  function draw() {
    ctx.clearRect(0, 0, W, H);

    for (const b of skillBodies) {
      const { x, y } = b.position;
      const angle = b.angle;
      const w = b.skillW;
      const h = b.skillH;
      const r = h / 2;
      const col = b.skillColor;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      /* Glow */
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;

      /* Pill fill */
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, r);
      ctx.fillStyle = hexToRgba(col, 0.12);
      ctx.fill();

      /* Pill border */
      ctx.strokeStyle = hexToRgba(col, 0.7);
      ctx.lineWidth = 1.5;
      ctx.stroke();

      /* Text */
      ctx.shadowBlur = 0;
      ctx.fillStyle = col;
      ctx.font = '600 14px "Space Grotesk", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.label, 0, 1);

      ctx.restore();
    }
    requestAnimationFrame(draw);
  }

  function hexToRgba(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }

  /* Speed limiter — keep pills from going too fast or too slow */
  Events.on(engine, "afterUpdate", () => {
    for (const b of skillBodies) {
      const v = b.velocity;
      const speed = Math.sqrt(v.x * v.x + v.y * v.y);
      /* Nudge nearly-stopped bodies */
      if (speed < 0.3) {
        Body.setVelocity(b, {
          x: (Math.random() - 0.5) * 1.5,
          y: (Math.random() - 0.5) * 1.5,
        });
      }
      /* Clamp fast bodies */
      if (speed > 8) {
        const scale = 8 / speed;
        Body.setVelocity(b, { x: v.x * scale, y: v.y * scale });
      }
    }
  });

  /* Init */
  resize();
  Runner.run(runner, engine);
  draw();

  /* Debounced resize */
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resize, 200);
  });
})();
