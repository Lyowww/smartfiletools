/** 3D starter websites: five with real WebGL models (drag to rotate) and seven built from CSS 3D. */
import { CSS3D, GL_SCRIPT, cubeCss, nav, page, pic, stage3d, type SiteTemplate } from "./site-kit";

/** Dark page base shared by the night-time designs. */
const night = (bg: string, accent: string, glow: string) =>
  `:root{--accent:${accent}}body{background:${bg};color:#e5e7eb}.nav{background:rgba(8,8,16,.72);border-color:rgba(255,255,255,.08)}.nav a,.brand{color:#e5e7eb}
.card{background:rgba(255,255,255,.05);color:#e5e7eb;border-color:rgba(255,255,255,.1);box-shadow:none}.soft{background:rgba(255,255,255,.03)}.dark{background:#05050a}
.glow{background:radial-gradient(720px 520px at 78% 24%,${glow},transparent),radial-gradient(620px 420px at 6% 96%,rgba(244,114,182,.14),transparent)}
.grad{background:linear-gradient(90deg,#fff,${accent});-webkit-background-clip:text;background-clip:text;color:transparent}.btn.ghost{color:#e5e7eb}`;

const ring = (a: string, b: string) => `<div style="width:62%;aspect-ratio:1;border-radius:50%;border:34px solid transparent;background:linear-gradient(#0b0b14,#0b0b14) padding-box,linear-gradient(135deg,${a},${b}) border-box;transform:rotateX(62deg) rotateZ(0);animation:float 5s ease-in-out infinite"></div>`;
const blob = (a: string, b: string) => `<div style="width:60%;aspect-ratio:1;background:radial-gradient(circle at 30% 28%,#fff8,transparent 34%),linear-gradient(135deg,${a},${b});border-radius:58% 42% 55% 45%/48% 56% 44% 52%;filter:saturate(1.2);animation:float 6s ease-in-out infinite;box-shadow:inset -20px -24px 50px rgba(0,0,0,.35),0 40px 80px -30px ${a}"></div>`;

/** A box built from three visible faces; place it inside an element that is rotated into an isometric view. */
const bx = (x: number, y: number, w: number, d: number, h: number, top: string, left: string, right: string, label = "") =>
  `<div class="bx" style="left:${x}px;top:${y}px;width:${w}px;height:${d}px;--h:${h}px"><i class="t" style="background:${top}">${label}</i><i class="s" style="width:${w}px;height:${h}px;background:${left}"></i><i class="e" style="width:${h}px;height:${d}px;background:${right}"></i></div>`;

export const TEMPLATES_3D: SiteTemplate[] = [
  {
    id: "gl-knot",
    name: "3D Studio · knot",
    desc: "Dark creative studio with a real 3D model you can drag",
    category: "3D",
    html: page(
      "Aurora Labs | 3D & motion studio",
      `${night("#07070d", "#a78bfa", "rgba(167,139,250,.3)")}${CSS3D}
.hero{overflow:hidden}.logos{display:flex;flex-wrap:wrap;gap:12px 40px;justify-content:center;opacity:.55;font-weight:800;letter-spacing:.14em;text-transform:uppercase;font-size:14px}`,
      `${nav("Aurora Labs", ["Work", "Process", "Contact"])}
<section class="section hero glow"><div class="container grid cols-2"><div><span class="eyebrow">3D · Motion · Brand</span><h1 class="grad">We shape ideas into things you can turn around.</h1><p class="lead muted">Aurora Labs builds interactive 3D experiences, product films and brand worlds for ambitious teams.</p><div class="actions"><a class="btn" href="#contact">Start a project</a><a class="btn ghost" href="#work">See our work</a></div></div>${stage3d("knot", "#8b5cf6", "#f472b6", cubeCss("#8b5cf6", "#f472b6"))}</div></section>
<section class="section"><div class="container logos"><span>Nordlight</span><span>Kiln</span><span>Vantage</span><span>Orbit&amp;Co</span><span>Helix</span></div></section>
<section class="section" id="work"><div class="container"><h2>Selected work</h2><div class="grid cols-3" style="margin-top:32px"><div class="card tilt">${pic("circles", "Launch film", "#6d28d9", "#db2777", 480, 320)}<h3>Launch film</h3><p class="muted">A 60 second product story in 3D.</p></div><div class="card tilt">${pic("waves", "Brand world", "#0ea5e9", "#6366f1", 480, 320)}<h3>Brand world</h3><p class="muted">Identity, motion and a web experience.</p></div><div class="card tilt">${pic("grid", "Interactive demo", "#14b8a6", "#8b5cf6", 480, 320)}<h3>Interactive demo</h3><p class="muted">A product you can rotate in the browser.</p></div></div></div></section>
<section class="section soft" id="process"><div class="container"><h2 class="center">How we work</h2><div class="grid cols-3" style="margin-top:32px"><div class="card"><span class="eyebrow">01</span><h3>Explore</h3><p class="muted">We learn your product and sketch the idea.</p></div><div class="card"><span class="eyebrow">02</span><h3>Build</h3><p class="muted">Modelling, lighting and motion in one pipeline.</p></div><div class="card"><span class="eyebrow">03</span><h3>Ship</h3><p class="muted">Optimised for the web, ready to publish.</p></div></div></div></section>
<section class="section dark center" id="contact"><div class="container"><h2>Have something in mind?</h2><p class="lead muted">hello@aurora.example</p><div class="actions"><a class="btn" href="mailto:hello@aurora.example">Say hello</a></div></div></section>
<footer>© 2026 Aurora Labs</footer>`,
      GL_SCRIPT,
    ),
  },
  {
    id: "gl-gem",
    name: "3D Jewellery",
    desc: "Black and gold boutique with a rotating gemstone",
    category: "3D",
    html: page(
      "Lumière | Fine jewellery",
      `${night("#0a0806", "#d4a64a", "rgba(212,166,74,.22)")}${CSS3D}
body{font-family:Georgia,"Times New Roman",serif}h1,h2{font-weight:400;letter-spacing:.02em}.nav{background:rgba(10,8,6,.8)}.brand{letter-spacing:.3em;text-transform:uppercase;font-size:16px;font-weight:400}
.btn{background:transparent;color:#d4a64a;border-radius:0;letter-spacing:.14em;text-transform:uppercase;font-size:13px}.btn:hover{background:#d4a64a;color:#0a0806}.card{border-radius:0;border-color:rgba(212,166,74,.25)}
.price{color:#d4a64a;font-size:20px}`,
      `${nav("Lumière", ["Collection", "Atelier", "Visit"])}
<section class="section glow"><div class="container grid cols-2"><div><span class="eyebrow">Maison de joaillerie</span><h1>Light, caught and kept.</h1><p class="lead muted">Hand-cut stones set in recycled gold. Each piece is made to order in our Yerevan atelier.</p><div class="actions"><a class="btn" href="#collection">Discover the collection</a></div></div>${stage3d("gem", "#e9d5ff", "#d4a64a", cubeCss("#d4a64a", "#7c5a1a", ["◆", "◇", "◆", "◇", "◆", "◇"], 140))}</div></section>
<section class="section" id="collection"><div class="container"><h2 class="center">The collection</h2><div class="grid cols-4" style="margin-top:36px">${[
        ["Aster ring", "$1,280", "#3b2f1a", "#d4a64a"],
        ["Veil earrings", "$940", "#2a2a3a", "#c4b5fd"],
        ["Dawn pendant", "$760", "#3a2418", "#f0abfc"],
        ["Noor bracelet", "$1,120", "#16302a", "#86efac"],
      ]
        .map(([n, p, a, b]) => `<div class="card tilt">${pic("circles", n!, a!, b!, 360, 360)}<h3>${n}</h3><p class="price">${p}</p></div>`)
        .join("")}</div></div></section>
<section class="section soft center" id="atelier"><div class="container" style="max-width:700px"><h2>Made slowly, made to last</h2><p class="lead muted">Every stone is chosen by hand and every setting is finished under the loupe. Book a private viewing and we will bring the collection to you.</p></div></section>
<section class="section center" id="visit"><div class="container"><h2>Visit the atelier</h2><p class="lead muted">12 Tumanyan St, Yerevan · By appointment</p><div class="actions"><a class="btn" href="mailto:atelier@example.com">Book a viewing</a></div></div></section>
<footer>© 2026 Lumière</footer>`,
      GL_SCRIPT,
    ),
  },
  {
    id: "gl-blob",
    name: "3D AI product",
    desc: "Glowing morphing sphere for an AI or wellness brand",
    category: "3D",
    html: page(
      "Pulse | AI that listens",
      `${night("#080b1a", "#38bdf8", "rgba(56,189,248,.26)")}${CSS3D}
.hero{text-align:center}.hero .gl-wrap{max-width:440px;margin:12px auto -20px}.pill{display:inline-block;padding:6px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.18);font-size:13px;margin-bottom:18px}
.num{font-size:44px;font-weight:800;color:var(--accent)}`,
      `${nav("Pulse", ["Features", "Numbers", "Pricing"])}
<section class="section hero glow"><div class="container"><span class="pill">New · Pulse 2 is here</span><h1 class="grad">The assistant that finally listens.</h1><p class="lead muted">Talk, think and plan out loud. Pulse turns your voice into notes, tasks and answers.</p>${stage3d("blob", "#38bdf8", "#a78bfa", blob("#38bdf8", "#a78bfa"))}<div class="actions" style="justify-content:center"><a class="btn" href="#pricing">Try it free</a><a class="btn ghost" href="#features">How it works</a></div></div></section>
<section class="section" id="features"><div class="container"><div class="grid cols-3"><div class="card"><h3>Understands context</h3><p class="muted">Remembers what you said earlier in the day.</p></div><div class="card"><h3>Private by design</h3><p class="muted">Your voice notes stay on your device.</p></div><div class="card"><h3>Works everywhere</h3><p class="muted">Phone, laptop, watch and car.</p></div></div></div></section>
<section class="section soft center" id="numbers"><div class="container grid cols-3"><div><div class="num">2M+</div><p class="muted">people talking to Pulse</p></div><div><div class="num">40</div><p class="muted">languages understood</p></div><div><div class="num">4.9</div><p class="muted">average rating</p></div></div></section>
<section class="section center" id="pricing"><div class="container"><h2>Free for everyone</h2><p class="lead muted">Pulse Plus adds longer memory and team sharing for $8 a month.</p><div class="actions"><a class="btn" href="#">Download Pulse</a></div></div></section>
<footer>© 2026 Pulse Labs</footer>`,
      GL_SCRIPT,
    ),
  },
  {
    id: "gl-cube",
    name: "3D Developer tool",
    desc: "Code-style landing with a spinning cube and terminal",
    category: "3D",
    html: page(
      "Cubic | Build faster",
      `${night("#06100d", "#34d399", "rgba(52,211,153,.2)")}${CSS3D}
body{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.term{background:#020806;border:1px solid rgba(52,211,153,.35);border-radius:12px;padding:20px;font-size:14px;color:#a7f3d0;overflow:auto;box-shadow:0 0 40px rgba(52,211,153,.12)}.term b{color:#34d399}.term .dim{opacity:.55}
.btn{color:#04100b;border-radius:6px}.btn.ghost{color:#a7f3d0}.card{border-radius:10px}`,
      `${nav("cubic_", ["Docs", "Features", "Install"])}
<section class="section glow"><div class="container grid cols-2"><div><span class="eyebrow">v3.0 stable</span><h1>Ship your backend before lunch.</h1><p class="lead muted">Cubic turns a config file into a typed API, a database and a dashboard. No glue code.</p><div class="actions"><a class="btn" href="#install">Get started</a><a class="btn ghost" href="#docs">Read the docs</a></div></div>${stage3d("cube", "#10b981", "#67e8f9", cubeCss("#10b981", "#0891b2", ["{ }", "API", "SQL", "JS", "TS", "Go"]))}</div></section>
<section class="section" id="install"><div class="container" style="max-width:760px"><div class="term"><span class="dim">$</span> <b>npm</b> create cubic@latest my-app<br><span class="dim">✔ Project created</span><br><span class="dim">$</span> <b>cd</b> my-app &amp;&amp; <b>npm</b> run dev<br><span class="dim">✔ API ready on :3000 · Dashboard on :3001</span></div></div></section>
<section class="section soft" id="features"><div class="container"><h2 class="center">Everything in one binary</h2><div class="grid cols-3" style="margin-top:32px"><div class="card tilt"><h3>Typed endpoints</h3><p class="muted">Generated client libraries for every language you use.</p></div><div class="card tilt"><h3>Instant database</h3><p class="muted">Migrations, seeds and backups handled for you.</p></div><div class="card tilt"><h3>Live dashboard</h3><p class="muted">Logs, metrics and traces without extra setup.</p></div></div></div></section>
<section class="section center" id="docs"><div class="container"><h2>Read the docs in five minutes</h2><div class="actions"><a class="btn" href="#">Open documentation</a></div></div></section>
<footer>© 2026 Cubic Systems · MIT licensed</footer>`,
      GL_SCRIPT,
    ),
  },
  {
    id: "gl-ring",
    name: "3D Gadget launch",
    desc: "Product launch page with a floating 3D ring",
    category: "3D",
    html: page(
      "Halo | Smart ring",
      `${night("#0c0a14", "#fb923c", "rgba(251,146,60,.24)")}${CSS3D}
.hero{text-align:center}.spec{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:16px;text-align:center}.spec b{display:block;font-size:34px;color:var(--accent)}
.btn{color:#1a0e04}.preorder{padding:22px;border-radius:22px;background:linear-gradient(135deg,rgba(251,146,60,.2),rgba(244,114,182,.15));border:1px solid rgba(255,255,255,.14)}`,
      `${nav("Halo", ["Design", "Health", "Preorder"])}
<section class="section hero glow"><div class="container"><span class="eyebrow">Preorders open</span><h1 class="grad">A tiny ring that watches over your sleep.</h1>${stage3d("torus", "#fb923c", "#f472b6", ring("#fb923c", "#f472b6"), "ring-stage")}<p class="lead muted" style="margin:0 auto">Titanium, 3 grams and seven days of battery. Drag the ring to look closer.</p><div class="actions" style="justify-content:center"><a class="btn" href="#preorder">Preorder for $249</a></div></div></section>
<section class="section" id="design"><div class="container spec"><div><b>3 g</b><span class="muted">Titanium body</span></div><div><b>7 days</b><span class="muted">Battery life</span></div><div><b>100 m</b><span class="muted">Water resistant</span></div><div><b>24/7</b><span class="muted">Heart and sleep</span></div></div></section>
<section class="section soft" id="health"><div class="container grid cols-2"><div>${pic("waves", "Sleep chart", "#fb923c", "#7c3aed", 560, 380, "rounded")}</div><div><span class="eyebrow">Health</span><h2>Wake up knowing how you slept</h2><p class="lead muted">Halo tracks heart rate, temperature and movement, then gives you one clear score each morning.</p></div></div></section>
<section class="section center" id="preorder"><div class="container" style="max-width:560px"><div class="preorder"><h2>Reserve yours</h2><p class="muted">Ships in January. Fully refundable until it leaves our warehouse.</p><div class="actions" style="justify-content:center"><a class="btn" href="mailto:preorder@example.com">Preorder now</a></div></div></div></section>
<footer>© 2026 Halo Devices</footer>`,
      GL_SCRIPT,
    ),
  },
  {
    id: "css-cube",
    name: "Spinning cube portfolio",
    desc: "Portfolio with a pure CSS 3D cube and tilting cards",
    category: "3D",
    html: page(
      "Mika Sato | Creative developer",
      `:root{--accent:#6366f1}${CSS3D}body{background:#f5f3ff}.hero{background:radial-gradient(800px 500px at 80% 10%,rgba(99,102,241,.22),transparent),radial-gradient(600px 400px at 0 100%,rgba(236,72,153,.16),transparent)}
.stage{display:grid;place-items:center;min-height:380px;perspective:1000px}.cube3d{--s:190px}.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:22px}.chips span{padding:6px 14px;border-radius:999px;background:#fff;box-shadow:0 4px 14px rgba(99,102,241,.15);font-weight:600;font-size:14px}`,
      `${nav("Mika Sato", ["Work", "About", "Contact"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="eyebrow">Creative developer</span><h1>I build playful things for the web.</h1><p class="lead muted">Interfaces, animations and experiments. Currently making 3D websites that load fast.</p><div class="chips"><span>CSS 3D</span><span>WebGL</span><span>Motion</span><span>Design systems</span></div><div class="actions"><a class="btn" href="#work">View projects</a></div></div><div class="stage">${cubeCss("#6366f1", "#ec4899", ["Design", "Code", "Motion", "3D", "Brand", "Play"], 190)}</div></div></section>
<section class="section" id="work"><div class="container"><h2>Projects</h2><div class="grid cols-3" style="margin-top:28px">${[
        ["Orbit", "Solar system explorer", "circles", "#6366f1", "#06b6d4"],
        ["Paperfold", "Origami landing page", "peaks", "#ec4899", "#f59e0b"],
        ["Tilt", "Card hover playground", "grid", "#10b981", "#6366f1"],
      ]
        .map(([n, d, k, a, b]) => `<div class="card tilt">${pic(k as "circles", n!, a!, b!, 480, 320)}<h3>${n}</h3><p class="muted">${d}</p></div>`)
        .join("")}</div></div></section>
<section class="section soft" id="about"><div class="container" style="max-width:720px"><h2>About</h2><p class="lead">Seven years of making interfaces feel alive. I mix design and code, and I care about performance as much as pixels.</p></div></section>
<section class="section center" id="contact"><div class="container"><h2>Work with me</h2><p class="lead"><a href="mailto:mika@example.com">mika@example.com</a></p></div></section>
<footer>© 2026 Mika Sato</footer>`,
    ),
  },
  {
    id: "css-carousel",
    name: "3D photo carousel",
    desc: "Photographer site with a rotating ring of photos",
    category: "3D",
    html: page(
      "Lumen | Photography",
      `${night("#0b0b0f", "#f59e0b", "rgba(245,158,11,.18)")}
.scene{height:380px;perspective:1300px;display:grid;place-items:center;overflow:hidden}.ring3d{position:relative;width:220px;height:300px;transform-style:preserve-3d;animation:turn 36s linear infinite}
.ring3d img{position:absolute;inset:0;width:220px;height:300px;object-fit:cover;border-radius:14px;border:3px solid rgba(255,255,255,.85);box-shadow:0 20px 40px rgba(0,0,0,.5)}
${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `.ring3d img:nth-child(${i + 1}){transform:rotateY(${i * 45}deg) translateZ(360px)}`).join("")}
@keyframes turn{to{transform:rotateY(-360deg)}}.scene:hover .ring3d{animation-play-state:paused}
@media(max-width:700px){.ring3d{transform:scale(.62)}.scene{height:280px}}`,
      `${nav("Lumen", ["Gallery", "About", "Booking"])}
<section class="section glow center"><div class="container"><span class="eyebrow">Landscape &amp; travel</span><h1 class="grad">Light is the whole story.</h1><p class="lead muted">Hover to pause the carousel. Twelve years of chasing the first and last hour of the day.</p></div></section>
<section class="scene"><div class="ring3d">${(
        [
          ["peaks", "#f59e0b", "#7c2d12"],
          ["sun", "#fb7185", "#4c1d95"],
          ["waves", "#22d3ee", "#1e3a8a"],
          ["hills", "#a3e635", "#14532d"],
          ["circles", "#f472b6", "#312e81"],
          ["peaks", "#38bdf8", "#0f172a"],
          ["sun", "#fbbf24", "#9f1239"],
          ["waves", "#34d399", "#134e4a"],
        ] as const
      )
        .map(([k, a, b], i) => pic(k, `Photo ${i + 1}`, a, b, 440, 600))
        .join("")}</div></section>
<section class="section" id="about"><div class="container grid cols-2"><div><h2>About</h2><p class="lead muted">I photograph mountains, coastlines and quiet towns. Prints and workshops are available throughout the year.</p></div><div class="grid cols-3"><div class="card"><b>12</b><br><span class="muted">years</span></div><div class="card"><b>40</b><br><span class="muted">countries</span></div><div class="card"><b>9</b><br><span class="muted">exhibitions</span></div></div></div></section>
<section class="section soft center" id="booking"><div class="container"><h2>Book a session or workshop</h2><div class="actions"><a class="btn" href="mailto:hello@lumen.example">Get in touch</a></div></div></section>
<footer>© 2026 Lumen Photography</footer>`,
    ),
  },
  {
    id: "css-iso",
    name: "Isometric city",
    desc: "Smart-city platform with a 3D isometric model",
    category: "3D",
    html: page(
      "Gridline | Smart city platform",
      `:root{--accent:#0ea5e9}body{background:#eef6ff}.hero{background:linear-gradient(180deg,#dbeafe,#eef6ff)}
.iso{position:relative;height:420px;display:grid;place-items:center;overflow:hidden}.world{position:relative;width:360px;height:360px;transform-style:preserve-3d;transform:rotateX(58deg) rotateZ(-42deg);animation:sway 9s ease-in-out infinite}
.bx{position:absolute;transform-style:preserve-3d}.bx i{position:absolute;display:block;font-style:normal;color:#fff;font-size:11px;font-weight:700;text-align:center}
.bx .t{inset:0;transform:translateZ(var(--h))}.bx .s{left:0;top:100%;transform-origin:top;transform:translateZ(var(--h)) rotateX(-90deg)}.bx .e{left:100%;top:0;transform-origin:left;transform:translateZ(var(--h)) rotateY(90deg)}
.ground{position:absolute;inset:-30px;background:repeating-linear-gradient(0deg,rgba(14,165,233,.15) 0 1px,transparent 1px 40px),repeating-linear-gradient(90deg,rgba(14,165,233,.15) 0 1px,transparent 1px 40px),#fff;border-radius:18px;box-shadow:0 30px 60px -20px rgba(14,165,233,.5)}
@keyframes sway{0%,100%{transform:rotateX(58deg) rotateZ(-42deg)}50%{transform:rotateX(58deg) rotateZ(-34deg)}}${CSS3D}`,
      `${nav("Gridline", ["Platform", "Cities", "Contact"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="eyebrow">Urban data</span><h1>One map for the whole city.</h1><p class="lead muted">Gridline brings traffic, energy and air quality into a single live model that city teams actually enjoy using.</p><div class="actions"><a class="btn" href="#contact">Request a demo</a></div></div><div class="iso"><div class="world"><div class="ground"></div>${[
        bx(10, 10, 90, 90, 60, "#38bdf8", "#0284c7", "#0369a1"),
        bx(130, 20, 70, 110, 120, "#818cf8", "#4f46e5", "#4338ca"),
        bx(230, 10, 100, 70, 40, "#34d399", "#059669", "#047857"),
        bx(20, 150, 110, 80, 90, "#fbbf24", "#d97706", "#b45309"),
        bx(170, 170, 80, 80, 170, "#f472b6", "#db2777", "#be185d"),
        bx(270, 130, 60, 130, 70, "#a78bfa", "#7c3aed", "#6d28d9"),
        bx(30, 270, 140, 60, 30, "#94a3b8", "#64748b", "#475569"),
      ].join("")}</div></div></div></section>
<section class="section" id="platform"><div class="container"><h2 class="center">Everything the city does, in one place</h2><div class="grid cols-3" style="margin-top:36px"><div class="card tilt"><h3>Traffic</h3><p class="muted">Live flows, incidents and smarter signals.</p></div><div class="card tilt"><h3>Energy</h3><p class="muted">Usage by district and hour, with forecasts.</p></div><div class="card tilt"><h3>Air &amp; noise</h3><p class="muted">Sensors on every block, one clean dashboard.</p></div></div></div></section>
<section class="section soft center" id="cities"><div class="container"><h2>Trusted by 18 cities</h2><p class="lead muted">From small towns to capitals, teams use Gridline to plan and respond faster.</p></div></section>
<section class="section center" id="contact"><div class="container"><h2>See your city in 3D</h2><div class="actions"><a class="btn" href="mailto:demo@gridline.example">Book a demo</a></div></div></section>
<footer>© 2026 Gridline</footer>`,
    ),
  },
  {
    id: "css-phone",
    name: "3D app landing",
    desc: "Mobile app page with tilted 3D phone mockups",
    category: "3D",
    html: page(
      "Orbit | Habit tracker app",
      `:root{--accent:#7c3aed}body{background:#faf5ff}.hero{background:radial-gradient(900px 520px at 85% 0,rgba(124,58,237,.22),transparent),radial-gradient(700px 400px at 0 100%,rgba(244,114,182,.2),transparent)}
.phones{position:relative;height:500px;perspective:1400px;display:grid;place-items:center}.phone{position:absolute;width:210px;height:430px;border-radius:34px;background:#111827;padding:10px;box-shadow:0 40px 70px -20px rgba(76,29,149,.55),inset 0 0 0 2px #374151}
.phone.a{transform:translateX(-70px) rotateY(24deg) rotateX(6deg) rotateZ(-4deg);animation:float 7s ease-in-out infinite}.phone.b{transform:translateX(90px) translateY(26px) rotateY(-22deg) rotateX(6deg) rotateZ(5deg);animation:float 7s ease-in-out -3s infinite}
.screen{height:100%;border-radius:26px;overflow:hidden;background:linear-gradient(160deg,#ede9fe,#fce7f3);padding:20px 14px;color:#1f2937}.screen h4{margin:0 0 12px}.row{height:38px;border-radius:12px;background:#fff;margin-bottom:10px;display:flex;align-items:center;padding:0 12px;font-size:12px;font-weight:600;gap:8px;box-shadow:0 4px 10px rgba(124,58,237,.12)}.row i{width:14px;height:14px;border-radius:50%;background:var(--accent)}
.ring{width:110px;height:110px;border-radius:50%;margin:8px auto 16px;background:conic-gradient(var(--accent) 0 72%,#e9d5ff 72%);display:grid;place-items:center}.ring span{width:84px;height:84px;border-radius:50%;background:#fff;display:grid;place-items:center;font-weight:800;font-size:20px}
.store{display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:14px;background:#111827;color:#fff;text-decoration:none;font-weight:600}${CSS3D}`,
      `${nav("Orbit", ["Features", "Reviews", "Download"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="eyebrow">iOS &amp; Android</span><h1>Small habits, big orbit.</h1><p class="lead muted">Orbit helps you build routines that stick, with gentle reminders and a calm design.</p><div class="actions"><a class="store" href="#download">App Store</a><a class="store" href="#download">Google Play</a></div></div><div class="phones"><div class="phone a"><div class="screen"><h4>Today</h4><div class="ring"><span>72%</span></div><div class="row"><i></i>Morning walk</div><div class="row"><i></i>Read 20 pages</div><div class="row"><i></i>Drink water</div></div></div><div class="phone b"><div class="screen"><h4>Streaks</h4><div class="row"><i></i>21 day streak</div><div class="row"><i></i>Best week yet</div><div class="row"><i></i>New badge</div><div class="row"><i></i>Friends: 4</div></div></div></div></div></section>
<section class="section" id="features"><div class="container"><div class="grid cols-3"><div class="card tilt"><h3>Gentle reminders</h3><p class="muted">Nudges at the right moment, never nagging.</p></div><div class="card tilt"><h3>Beautiful streaks</h3><p class="muted">See your progress grow day after day.</p></div><div class="card tilt"><h3>Do it together</h3><p class="muted">Share habits with friends and cheer each other on.</p></div></div></div></section>
<section class="section soft center" id="reviews"><div class="container" style="max-width:700px"><p style="font-size:24px;font-style:italic">“The first habit app I kept using for more than a week.”</p><p class="muted">Priya, 4.9 ★ on the App Store</p></div></section>
<section class="section center" id="download"><div class="container"><h2>Start your orbit today</h2><div class="actions"><a class="store" href="#">Download free</a></div></div></section>
<footer>© 2026 Orbit Apps</footer>`,
    ),
  },
  {
    id: "css-flip",
    name: "Flip cards team",
    desc: "Team or services page where each card flips in 3D",
    category: "3D",
    html: page(
      "Fold | Design collective",
      `:root{--accent:#f43f5e}body{background:#fff7ed}.hero{background:linear-gradient(135deg,#fecdd3,#fed7aa)}
.flip{perspective:1000px;height:320px}.flip>div{position:relative;width:100%;height:100%;transition:transform .7s cubic-bezier(.2,.8,.2,1);transform-style:preserve-3d}.flip:hover>div,.flip:focus-within>div{transform:rotateY(180deg)}
.flip .f,.flip .b{position:absolute;inset:0;border-radius:20px;backface-visibility:hidden;overflow:hidden;box-shadow:0 14px 34px rgba(190,18,60,.18)}.flip .f img{width:100%;height:100%;object-fit:cover}
.flip .f span{position:absolute;left:0;right:0;bottom:0;padding:16px;background:linear-gradient(transparent,rgba(0,0,0,.65));color:#fff;font-weight:700}
.flip .b{transform:rotateY(180deg);background:linear-gradient(160deg,#be123c,#f97316);color:#fff;padding:26px;display:flex;flex-direction:column;justify-content:center}.flip .b h3{margin-bottom:8px}${CSS3D}`,
      `${nav("Fold", ["Team", "Services", "Contact"])}
<section class="section hero center"><div class="container"><span class="eyebrow">Design collective</span><h1>Four people, one folded idea.</h1><p class="lead">Hover or tap a card to meet the team.</p></div></section>
<section class="section" id="team"><div class="container grid cols-4">${(
        [
          ["Ani", "Art director", "Loves bold type and quiet layouts.", "#fb7185", "#9f1239", "hills"],
          ["Tigran", "Motion designer", "Makes interfaces move like water.", "#fb923c", "#7c2d12", "waves"],
          ["Lena", "Illustrator", "Draws everything first on paper.", "#f472b6", "#6d28d9", "circles"],
          ["Sam", "Developer", "Turns every sketch into fast code.", "#fbbf24", "#9a3412", "peaks"],
        ] as const
      )
        .map(([n, r, t, a, b, k]) => `<div class="flip" tabindex="0"><div><div class="f">${pic(k, n, a, b, 360, 480)}<span>${n} · ${r}</span></div><div class="b"><h3>${n}</h3><p>${t}</p></div></div></div>`)
        .join("")}</div></section>
<section class="section soft" id="services"><div class="container"><h2 class="center">What we fold into your project</h2><div class="grid cols-3" style="margin-top:32px"><div class="card tilt"><h3>Identity</h3><p class="muted">Logos, colour and voice.</p></div><div class="card tilt"><h3>Websites</h3><p class="muted">Design and build in one go.</p></div><div class="card tilt"><h3>Campaigns</h3><p class="muted">Posters, social and short films.</p></div></div></div></section>
<section class="section center" id="contact"><div class="container"><h2>Let's make something</h2><p class="lead"><a href="mailto:hi@fold.example">hi@fold.example</a></p></div></section>
<footer>© 2026 Fold Collective</footer>`,
    ),
  },
  {
    id: "css-retro",
    name: "Synthwave night",
    desc: "Neon retro-future event page with a 3D perspective grid",
    category: "3D",
    html: page(
      "Neon Nights Festival",
      `:root{--accent:#f0abfc}body{background:#12002b;color:#fdf4ff;font-family:Impact,"Arial Narrow Bold",system-ui,sans-serif;letter-spacing:.02em}.nav{background:rgba(18,0,43,.8);border-color:rgba(240,171,252,.25)}.nav a,.brand{color:#fdf4ff}
.hero{position:relative;overflow:hidden;min-height:620px;display:grid;place-items:center;text-align:center;background:linear-gradient(180deg,#12002b 0,#3b0764 55%,#ff3d9a 56%,#ff9d5c 70%)}
.sun{position:absolute;left:50%;bottom:46%;width:300px;height:300px;margin-left:-150px;border-radius:50%;background:linear-gradient(#ffe259,#ff3d9a);-webkit-mask:repeating-linear-gradient(180deg,#000 0 22px,transparent 22px 28px);mask:repeating-linear-gradient(180deg,#000 0 22px,transparent 22px 28px,#000 100%);opacity:.95}
.floor{position:absolute;left:-50%;right:-50%;bottom:0;height:46%;background:linear-gradient(transparent,rgba(18,0,43,.4)),repeating-linear-gradient(90deg,rgba(255,61,154,.9) 0 2px,transparent 2px 80px),repeating-linear-gradient(0deg,rgba(255,61,154,.9) 0 2px,transparent 2px 60px),#1a0138;transform:perspective(400px) rotateX(62deg);transform-origin:top;animation:run 1.6s linear infinite}
@keyframes run{to{background-position:0 0,0 0,0 60px}}
.hero .container{position:relative;z-index:2;padding-bottom:140px}.hero h1{font-size:clamp(48px,11vw,120px);text-transform:uppercase;line-height:.95;color:#fff;text-shadow:0 0 12px #f0abfc,0 0 40px #d946ef,0 0 80px #a21caf}
.neon{color:#67e8f9;text-shadow:0 0 10px #22d3ee,0 0 30px #06b6d4;font-size:clamp(18px,3vw,28px);text-transform:uppercase}
.btn{background:#ff3d9a;border-color:#ff3d9a;box-shadow:0 0 24px rgba(255,61,154,.7);text-transform:uppercase}.btn.ghost{background:transparent;box-shadow:none}
.card{background:rgba(255,255,255,.06);color:#fdf4ff;border:1px solid rgba(240,171,252,.35);box-shadow:0 0 30px rgba(217,70,239,.18);border-radius:6px}.band{background:#0b0020}.slot{display:flex;justify-content:space-between;padding:14px 0;border-bottom:1px dashed rgba(240,171,252,.3);font-size:20px}.slot span:last-child{color:#67e8f9}`,
      `${nav("Neon Nights", ["Lineup", "Tickets", "Venue"])}
<section class="hero"><div class="sun"></div><div class="floor"></div><div class="container"><p class="neon">14–16 August · Dilijan</p><h1>Neon Nights</h1><p class="lead" style="margin:0 auto 8px">Three nights of synths, lasers and sunrise sets.</p><div class="actions" style="justify-content:center"><a class="btn" href="#tickets">Get tickets</a><a class="btn ghost" href="#lineup">See lineup</a></div></div></section>
<section class="section band" id="lineup"><div class="container" style="max-width:760px"><h2 class="center">Lineup</h2><div class="slot"><span>Friday · Chrome Hearts</span><span>22:00</span></div><div class="slot"><span>Friday · Violet Arcade</span><span>00:30</span></div><div class="slot"><span>Saturday · Midnight Drive</span><span>23:00</span></div><div class="slot"><span>Saturday · Laser Lake</span><span>01:30</span></div><div class="slot"><span>Sunday · Sunrise Set</span><span>05:30</span></div></div></section>
<section class="section" id="tickets"><div class="container"><h2 class="center">Tickets</h2><div class="grid cols-3" style="margin-top:32px"><div class="card center"><h3>One night</h3><p class="neon">$39</p><a class="btn ghost" href="#">Choose</a></div><div class="card center"><h3>Weekend pass</h3><p class="neon">$89</p><a class="btn" href="#">Choose</a></div><div class="card center"><h3>VIP</h3><p class="neon">$169</p><a class="btn ghost" href="#">Choose</a></div></div></div></section>
<section class="section band center" id="venue"><div class="container"><h2>Lake Parz, Dilijan</h2><p class="lead">Shuttles from Yerevan every hour. Camping on site.</p></div></section>
<footer>© 2026 Neon Nights</footer>`,
    ),
  },
  {
    id: "css-layers",
    name: "Exploded layers",
    desc: "Product page with floating 3D layers",
    category: "3D",
    html: page(
      "Stackly | The layered cloud",
      `${night("#0a0f1f", "#22d3ee", "rgba(34,211,238,.2)")}${CSS3D}
.explode{position:relative;height:440px;perspective:1200px;display:grid;place-items:center}.pile{position:relative;width:300px;height:300px;transform-style:preserve-3d;transform:rotateX(60deg) rotateZ(-38deg);animation:pile 8s ease-in-out infinite}
.layer{position:absolute;inset:0;border-radius:22px;border:2px solid rgba(255,255,255,.5);display:grid;place-items:end start;padding:14px;font-weight:700;color:#fff;backdrop-filter:blur(2px);transition:transform .5s}
.layer:nth-child(1){transform:translateZ(0);background:linear-gradient(135deg,#0e7490,#164e63)}.layer:nth-child(2){transform:translateZ(70px);background:linear-gradient(135deg,rgba(6,182,212,.75),rgba(14,116,144,.75))}
.layer:nth-child(3){transform:translateZ(140px);background:linear-gradient(135deg,rgba(103,232,249,.7),rgba(34,211,238,.7))}.layer:nth-child(4){transform:translateZ(210px);background:linear-gradient(135deg,rgba(236,254,255,.75),rgba(165,243,252,.75));color:#0e7490}
@keyframes pile{0%,100%{transform:rotateX(60deg) rotateZ(-38deg)}50%{transform:rotateX(60deg) rotateZ(-26deg)}}.btn{color:#031a22}`,
      `${nav("Stackly", ["Layers", "Pricing", "Docs"])}
<section class="section glow"><div class="container grid cols-2"><div><span class="eyebrow">Cloud platform</span><h1 class="grad">Every layer, perfectly stacked.</h1><p class="lead muted">From storage to the interface, Stackly gives your team one consistent platform instead of ten separate tools.</p><div class="actions"><a class="btn" href="#pricing">Start free</a><a class="btn ghost" href="#layers">Explore layers</a></div></div><div class="explode"><div class="pile"><div class="layer">Storage</div><div class="layer">Compute</div><div class="layer">API</div><div class="layer">Interface</div></div></div></div></section>
<section class="section" id="layers"><div class="container"><h2 class="center">Four layers, zero glue</h2><div class="grid cols-4" style="margin-top:32px"><div class="card tilt"><h3>Storage</h3><p class="muted">Files and databases that scale on their own.</p></div><div class="card tilt"><h3>Compute</h3><p class="muted">Run code close to your users.</p></div><div class="card tilt"><h3>API</h3><p class="muted">Typed, versioned and documented.</p></div><div class="card tilt"><h3>Interface</h3><p class="muted">Ready-made components and dashboards.</p></div></div></div></section>
<section class="section soft" id="pricing"><div class="container"><h2 class="center">Pricing</h2><div class="grid cols-3" style="margin-top:32px"><div class="card center tilt"><h3>Free</h3><p style="font-size:40px;font-weight:800">$0</p><a class="btn ghost" href="#">Start</a></div><div class="card center tilt" style="outline:2px solid var(--accent)"><h3>Team</h3><p style="font-size:40px;font-weight:800">$29</p><a class="btn" href="#">Start</a></div><div class="card center tilt"><h3>Scale</h3><p style="font-size:40px;font-weight:800">$99</p><a class="btn ghost" href="#">Start</a></div></div></div></section>
<section class="section dark center" id="docs"><div class="container"><h2>Read the docs</h2><div class="actions"><a class="btn" href="#">Open documentation</a></div></div></section>
<footer>© 2026 Stackly</footer>`,
    ),
  },
];
