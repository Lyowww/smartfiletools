/** Starter websites built around one strong visual style each. */
import { nav, page, pic, type SiteTemplate } from "./site-kit";

export const TEMPLATES_STYLE: SiteTemplate[] = [
  {
    id: "glass",
    name: "Glass aurora",
    desc: "Frosted glass cards over a glowing gradient",
    category: "Creative",
    html: page(
      "Veil | Money, simplified",
      `:root{--accent:#8b5cf6}body{color:#fff;background:#0b1026;min-height:100vh}
.mesh{position:fixed;inset:0;z-index:-1;background:radial-gradient(600px 500px at 15% 20%,#7c3aed,transparent 60%),radial-gradient(700px 520px at 85% 15%,#06b6d4,transparent 60%),radial-gradient(700px 600px at 60% 100%,#ec4899,transparent 60%),#0b1026}
.nav{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18)}.nav a,.brand{color:#fff}
.card{background:rgba(255,255,255,.12);color:#fff;border:1px solid rgba(255,255,255,.28);backdrop-filter:blur(22px) saturate(160%);-webkit-backdrop-filter:blur(22px) saturate(160%);box-shadow:0 20px 50px -20px rgba(0,0,0,.45)}
.btn{background:#fff;color:#1e1b4b;border-color:#fff}.btn.ghost{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.4)}
.balance{font-size:44px;font-weight:800}.bar{height:8px;border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden}.bar i{display:block;height:100%;background:linear-gradient(90deg,#a78bfa,#67e8f9)}.tx{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid rgba(255,255,255,.15)}`,
      `<div class="mesh"></div>${nav("Veil", ["Card", "Savings", "Security"])}
<section class="section"><div class="container grid cols-2"><div><span class="eyebrow" style="color:#c4b5fd">Digital banking</span><h1>Money that feels as light as glass.</h1><p class="lead" style="opacity:.85">One account, a beautiful card and savings that grow while you sleep.</p><div class="actions"><a class="btn" href="#card">Open an account</a><a class="btn ghost" href="#savings">See how it works</a></div></div><div class="card tilt-card"><p style="opacity:.75;margin:0">Total balance</p><div class="balance">$12,480.50</div><div class="bar"><i style="width:68%"></i></div><p style="opacity:.75;font-size:14px">68% of your monthly goal</p><div class="tx"><span>Coffee &amp; Co.</span><b>−$4.20</b></div><div class="tx"><span>Salary</span><b>+$3,200</b></div><div class="tx" style="border:0"><span>Savings pot</span><b>+$250</b></div></div></div></section>
<section class="section" id="card"><div class="container grid cols-3"><div class="card"><h3>Instant virtual cards</h3><p style="opacity:.8">Create a new card in a second and pause it with one tap.</p></div><div class="card" id="savings"><h3>Smart savings</h3><p style="opacity:.8">Round-ups move spare change into pots automatically.</p></div><div class="card" id="security"><h3>Bank-grade security</h3><p style="opacity:.8">Biometric login and instant alerts on every payment.</p></div></div></section>
<section class="section center"><div class="container"><h2>Join 500,000 people</h2><div class="actions"><a class="btn" href="#">Get Veil</a></div></div></section>
<footer>© 2026 Veil Financial</footer>`,
    ),
  },
  {
    id: "soft",
    name: "Soft UI",
    desc: "Gentle neumorphic controls for a smart home brand",
    category: "Creative",
    html: page(
      "Calm | Smart home",
      `:root{--accent:#6c7ae0}body{background:#e6e9f2;color:#3b4259}.nav{background:#e6e9f2;border:0;box-shadow:0 8px 20px #cfd3e0}
.card,.pill{background:#e6e9f2;color:#3b4259;border:0;border-radius:26px;box-shadow:10px 10px 22px #c6cad8,-10px -10px 22px #ffffff}
.btn{background:#e6e9f2;color:var(--accent);border:0;border-radius:18px;box-shadow:6px 6px 14px #c6cad8,-6px -6px 14px #fff}.btn:active{box-shadow:inset 4px 4px 10px #c6cad8,inset -4px -4px 10px #fff}.btn.ghost{color:#3b4259}
.knob{width:210px;height:210px;border-radius:50%;margin:0 auto;display:grid;place-items:center;background:#e6e9f2;box-shadow:16px 16px 34px #c6cad8,-16px -16px 34px #fff}.knob div{width:150px;height:150px;border-radius:50%;display:grid;place-items:center;box-shadow:inset 8px 8px 18px #c6cad8,inset -8px -8px 18px #fff;font-size:38px;font-weight:700;color:var(--accent)}
.sw{display:inline-block;width:56px;height:30px;border-radius:99px;box-shadow:inset 4px 4px 8px #c6cad8,inset -4px -4px 8px #fff;position:relative;vertical-align:middle}.sw::after{content:"";position:absolute;top:4px;left:4px;width:22px;height:22px;border-radius:50%;background:#e6e9f2;box-shadow:3px 3px 6px #c6cad8,-2px -2px 5px #fff}.sw.on::after{left:30px;background:var(--accent)}
.row{display:flex;justify-content:space-between;align-items:center;padding:12px 0}`,
      `${nav("Calm", ["Rooms", "Devices", "Contact"])}
<section class="section"><div class="container grid cols-2"><div><span class="eyebrow">Smart home</span><h1>A home that adjusts itself.</h1><p class="lead">Light, warmth and sound that follow your day, without a single complicated app.</p><div class="actions"><a class="btn" href="#rooms">Explore Calm</a></div></div><div class="knob"><div>21.5°</div></div></div></section>
<section class="section" id="rooms"><div class="container grid cols-3"><div class="card"><h3>Living room</h3><div class="row"><span>Lights</span><i class="sw on"></i></div><div class="row"><span>Speaker</span><i class="sw"></i></div></div><div class="card"><h3>Bedroom</h3><div class="row"><span>Night mode</span><i class="sw on"></i></div><div class="row"><span>Blinds</span><i class="sw on"></i></div></div><div class="card"><h3>Kitchen</h3><div class="row"><span>Under-cabinet</span><i class="sw"></i></div><div class="row"><span>Coffee maker</span><i class="sw on"></i></div></div></div></section>
<section class="section center" id="devices"><div class="container"><h2>Works with what you have</h2><p class="lead">Calm connects to more than 600 devices from 80 brands.</p></div></section>
<section class="section center" id="contact"><div class="container"><div class="card" style="max-width:560px;margin:0 auto"><h2>Ready for calm?</h2><p>Order the starter kit and be set up in ten minutes.</p><a class="btn" href="mailto:hello@calm.example">Order the kit</a></div></div></section>
<footer>© 2026 Calm Home</footer>`,
    ),
  },
  {
    id: "brutal",
    name: "Neo-brutalism",
    desc: "Thick outlines, hard shadows and loud colours",
    category: "Creative",
    html: page(
      "LOUD | Design studio",
      `:root{--accent:#ff5c8a}body{background:#fff6d6;color:#111;font-family:"Trebuchet MS",Verdana,sans-serif}.nav{background:#fff;border-bottom:4px solid #111;backdrop-filter:none}.nav a{font-weight:800;text-transform:uppercase;font-size:14px}.brand{font-size:26px;font-weight:900;text-transform:uppercase}
h1,h2,h3{font-weight:900;text-transform:uppercase}h1{font-size:clamp(44px,9vw,104px);line-height:.95}
.btn{background:#ffd23f;color:#111;border:4px solid #111;border-radius:0;box-shadow:6px 6px 0 #111;text-transform:uppercase;font-weight:900;transition:transform .12s,box-shadow .12s}.btn:hover{transform:translate(4px,4px);box-shadow:2px 2px 0 #111}.btn.ghost{background:#fff}
.card{background:#fff;color:#111;border:4px solid #111;border-radius:0;box-shadow:8px 8px 0 #111}.c1{background:#a5f3fc}.c2{background:#fda4af}.c3{background:#bef264}
.tag{display:inline-block;background:#111;color:#ffd23f;padding:4px 12px;font-weight:900;text-transform:uppercase;transform:rotate(-2deg)}.marq{background:#111;color:#ffd23f;font-weight:900;font-size:22px;padding:14px 0;white-space:nowrap;overflow:hidden;text-transform:uppercase}`,
      `${nav("LOUD", ["Work", "Prices", "Hello"])}
<section class="section"><div class="container"><span class="tag">Design studio · Yerevan</span><h1 style="margin-top:18px">Make it <span style="background:#ff5c8a;padding:0 12px;border:4px solid #111">loud</span>, or don't make it.</h1><p class="lead">Brands, posters and websites for people who hate beige.</p><div class="actions"><a class="btn" href="#work">See the work</a><a class="btn ghost" href="#hello">Hire us</a></div></div></section>
<div class="marq">★ Branding ★ Posters ★ Websites ★ Packaging ★ Motion ★ Branding ★ Posters ★ Websites ★ Packaging ★ Motion</div>
<section class="section" id="work"><div class="container grid cols-3"><div class="card c1"><h3>Pizza Punk</h3><p>Identity and menu for a rock'n'roll pizzeria.</p></div><div class="card c2"><h3>Zine Fest</h3><p>Posters printed on newspaper.</p></div><div class="card c3"><h3>Moon Bikes</h3><p>A shop website with sticker packs.</p></div></div></section>
<section class="section" id="prices" style="background:#ffd23f;border-block:4px solid #111"><div class="container grid cols-3"><div class="card"><h3>Poster</h3><p style="font-size:36px;font-weight:900">$300</p></div><div class="card"><h3>Brand kit</h3><p style="font-size:36px;font-weight:900">$2,400</p></div><div class="card"><h3>Website</h3><p style="font-size:36px;font-weight:900">$4,800</p></div></div></section>
<section class="section center" id="hello"><div class="container"><h2>Say hello</h2><div class="actions"><a class="btn" href="mailto:hello@loud.example">hello@loud.example</a></div></div></section>
<footer style="opacity:1;font-weight:800">© 2026 LOUD STUDIO</footer>`,
    ),
  },
  {
    id: "editorial",
    name: "Editorial magazine",
    desc: "Big serif headlines and a magazine grid",
    category: "Creative",
    html: page(
      "The Quarterly | Ideas worth reading",
      `:root{--accent:#b91c1c}body{background:#faf7f2;color:#1c1917;font-family:Georgia,"Times New Roman",serif}.nav{background:#faf7f2;border-bottom:3px double #1c1917}.nav a,.brand{font-family:Georgia,serif}.brand{font-size:30px;font-style:italic}
h1,h2,h3{font-weight:700}h1{font-size:clamp(40px,7vw,84px);line-height:1}.kicker{font-family:system-ui,sans-serif;font-size:12px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:var(--accent)}
.cover{display:grid;grid-template-columns:1.4fr 1fr;gap:32px;align-items:end}@media(max-width:800px){.cover{grid-template-columns:1fr}}
.cover img{width:100%;border-radius:0}.rule{border:0;border-top:1px solid #1c1917;margin:0}.story{padding:20px 0;border-top:1px solid #1c1917}.story h3{font-size:24px}.drop::first-letter{float:left;font-size:84px;line-height:.8;padding:6px 10px 0 0;font-weight:700;color:var(--accent)}`,
      `${nav("The Quarterly", ["Essays", "Interviews", "Subscribe"])}
<section class="section"><div class="container cover"><div>${pic("peaks", "Cover story", "#fca5a5", "#7f1d1d", 900, 600)}</div><div><span class="kicker">Cover story</span><h1>The slow return of the long read</h1><p class="lead muted">Why readers are choosing depth over speed, and what publishers can learn.</p><p class="kicker">By Hasmik Avetyan · 12 min</p></div></div></section>
<section class="section" id="essays"><div class="container"><hr class="rule"><div class="grid cols-3"><div class="story"><span class="kicker">Essay</span><h3>The quiet architecture of Soviet cinemas</h3><p class="muted">A walk through buildings that taught a country to dream.</p></div><div class="story"><span class="kicker">Interview</span><h3>"I only write when it rains"</h3><p class="muted">A poet on routine, fear and the first draft.</p></div><div class="story"><span class="kicker">Culture</span><h3>Bread, a short history</h3><p class="muted">From the tonir to the supermarket shelf.</p></div></div></div></section>
<section class="section soft" id="interviews"><div class="container" style="max-width:720px"><span class="kicker">Feature</span><h2>A letter to the reader</h2><p class="drop lead">Every issue starts with a simple question: what deserves your attention for an hour? This quarter our answer is curiosity. The stories that follow are long on purpose, patient and a little strange. We hope you read them slowly.</p></div></section>
<section class="section center" id="subscribe"><div class="container"><h2>Four issues a year</h2><p class="lead muted">Printed on paper, delivered to your door.</p><div class="actions"><a class="btn" href="mailto:subscribe@example.com" style="border-radius:0">Subscribe for $48</a></div></div></section>
<footer>© 2026 The Quarterly</footer>`,
    ),
  },
  {
    id: "bento",
    name: "Bento grid",
    desc: "Product page laid out as tidy rounded tiles",
    category: "Creative",
    html: page(
      "Mosaic | Notes that connect",
      `:root{--accent:#2563eb}body{background:#f1f5f9}.bento{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(150px,auto);gap:16px}.bento>div{border-radius:28px;padding:26px;background:#fff;box-shadow:0 1px 0 rgba(15,23,42,.06),0 14px 30px -18px rgba(15,23,42,.25);overflow:hidden;position:relative}
.bento h3{margin:0 0 6px}.w2{grid-column:span 2}.h2{grid-row:span 2}.blue{background:linear-gradient(145deg,#2563eb,#7c3aed)!important;color:#fff}.dark2{background:#0f172a!important;color:#e2e8f0}.lime{background:#d9f99d!important}.pink{background:#fbcfe8!important}
.big{font-size:64px;font-weight:800;line-height:1}@media(max-width:800px){.bento{grid-template-columns:repeat(2,1fr)}.w2{grid-column:span 2}}@media(max-width:480px){.bento{grid-template-columns:1fr}.w2{grid-column:auto}.h2{grid-row:auto}}
.bento img{border-radius:16px;width:100%;margin-top:12px}`,
      `${nav("Mosaic", ["Features", "Pricing", "Download"])}
<section class="section center"><div class="container"><span class="eyebrow">Notes app</span><h1>Every idea finds its place.</h1><p class="lead muted">Mosaic links your notes, tasks and files into one calm workspace.</p><div class="actions"><a class="btn" href="#download">Download free</a></div></div></section>
<section class="section" id="features" style="padding-top:0"><div class="container bento"><div class="w2 h2 blue"><h3>Linked notes</h3><p>Connect any two ideas with a single keystroke and watch your graph grow.</p>${pic("circles", "Graph", "#818cf8", "#c084fc", 520, 300)}</div><div class="lime"><div class="big">3×</div><p>faster search</p></div><div><h3>Offline first</h3><p class="muted">Works on a plane.</p></div><div class="w2 dark2"><h3>Private by default</h3><p>End-to-end encrypted. Not even we can read your notes.</p></div><div class="pink"><h3>Templates</h3><p>40 starters.</p></div><div><h3>Everywhere</h3><p class="muted">Mac, Windows, phone.</p></div><div class="w2"><h3>Loved by writers</h3><p class="muted">“Mosaic quietly replaced four other apps for me.” · Nare, novelist</p></div></div></section>
<section class="section soft center" id="pricing"><div class="container"><h2>Free for personal use</h2><p class="lead muted">Mosaic Plus is $6 a month with sync and sharing.</p></div></section>
<section class="section center" id="download"><div class="container"><div class="actions"><a class="btn" href="#">Download for Mac</a><a class="btn ghost" href="#">Windows and mobile</a></div></div></section>
<footer>© 2026 Mosaic</footer>`,
    ),
  },
  {
    id: "terminal",
    name: "Terminal",
    desc: "Developer homepage styled like a command line",
    category: "Creative",
    html: page(
      "sam@dev: ~",
      `:root{--accent:#4ade80}body{background:#050a06;color:#bbf7d0;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;line-height:1.7}.nav{background:#050a06;border-color:#14532d}.nav a,.brand{color:#4ade80}
.win{max-width:860px;margin:40px auto;border:1px solid #166534;border-radius:10px;overflow:hidden;box-shadow:0 0 50px rgba(74,222,128,.12)}.bar{display:flex;gap:7px;padding:10px 14px;background:#0a1a0e;border-bottom:1px solid #166534}.bar i{width:11px;height:11px;border-radius:50%;background:#166534}
.body{padding:22px 26px}.p{color:#4ade80}.c{color:#6b8f75}.k{color:#fde68a}.cur{display:inline-block;width:9px;height:18px;background:#4ade80;vertical-align:text-bottom;animation:blink 1s steps(2) infinite}@keyframes blink{50%{opacity:0}}
.btn{border-radius:4px;color:#052e16;background:#4ade80;border-color:#4ade80}.btn.ghost{color:#4ade80}a{color:#67e8f9}`,
      `${nav("~/sam", ["about", "projects", "contact"])}
<div class="win"><div class="bar"><i></i><i></i><i></i></div><div class="body"><p><span class="p">sam@dev</span>:<span class="k">~</span>$ whoami</p><p>Sam Karapetyan, backend engineer. I like databases, small tools and long walks.</p><p><span class="p">sam@dev</span>:<span class="k">~</span>$ cat skills.txt</p><p class="c"># things I use daily</p><p>Go · Rust · PostgreSQL · Linux · Docker · a bit of TypeScript</p><p id="projects"><span class="p">sam@dev</span>:<span class="k">~</span>$ ls projects/</p><p><a href="#">tinydb/</a> &nbsp; <a href="#">pingr/</a> &nbsp; <a href="#">dotfiles/</a> &nbsp; <a href="#">blog-engine/</a></p><p><span class="p">sam@dev</span>:<span class="k">~</span>$ cat contact.txt</p><p>email: <a href="mailto:sam@example.com">sam@example.com</a><br>github: <a href="#">github.com/sam</a></p><p><span class="p">sam@dev</span>:<span class="k">~</span>$ <span class="cur"></span></p></div></div>
<footer style="color:#4ade80">© 2026 sam · built with a text editor</footer>`,
    ),
  },
  {
    id: "newspaper",
    name: "Newspaper",
    desc: "Front page with columns, rules and a serif masthead",
    category: "Creative",
    html: page(
      "The Daily Ledger",
      `:root{--accent:#111}body{background:#f4efe3;color:#1a1a1a;font-family:Georgia,"Times New Roman",serif}.mast{text-align:center;border-bottom:4px double #1a1a1a;padding:26px 0 10px}.mast h1{font-family:"Palatino Linotype",Palatino,serif;font-size:clamp(40px,9vw,92px);margin:0;font-weight:900;letter-spacing:-.01em}
.dateline{display:flex;justify-content:space-between;font-size:13px;border-bottom:1px solid #1a1a1a;padding:6px 0;margin-bottom:24px;font-family:system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em}
.cols{column-count:3;column-gap:28px;column-rule:1px solid #1a1a1a;text-align:justify}@media(max-width:800px){.cols{column-count:1}}.cols p{margin-bottom:14px}.cols h3{margin:0 0 6px;break-after:avoid}
.lead-story h2{font-size:clamp(30px,5vw,54px);line-height:1.05}.lead-story{display:grid;grid-template-columns:2fr 1fr;gap:28px;padding-bottom:22px;border-bottom:1px solid #1a1a1a;margin-bottom:22px}@media(max-width:800px){.lead-story{grid-template-columns:1fr}}.lead-story img{filter:grayscale(1) contrast(1.1);border-radius:0;width:100%}`,
      `<header class="container mast"><h1>The Daily Ledger</h1></header>
<div class="container"><div class="dateline"><span>Tuesday, 9 December 2026</span><span>Yerevan · Edition 214</span><span>Price: one coin</span></div>
<section class="lead-story"><div><h2>City opens its first car-free quarter after ten years of talk</h2><p class="lead">Cafés spill onto the street, children claim the tarmac, and shopkeepers cautiously agree it was worth it.</p><p class="muted">By the City Desk · 6 min read</p></div><div>${pic("hills", "Street", "#9ca3af", "#374151", 520, 420)}</div></section>
<section class="cols"><h3>Markets steady as winter nears</h3><p>Traders reported a calm week as energy prices held and the local currency edged up against the dollar. Analysts expect the quiet to last until the new year.</p><h3>School lunch goes local</h3><p>A pilot programme now buys vegetables from farms within fifty kilometres. Early results suggest fewer wasted meals and happier students.</p><h3>New bridge, old debate</h3><p>The council has approved plans for a footbridge across the river gorge. Residents are divided on whether the view will survive the steel.</p><h3>Weather</h3><p>Cold mornings, clear afternoons. Snow possible in the hills by Friday.</p><h3>Sport: league leaders drop points</h3><p>A late equaliser kept the title race alive after Sunday's derby ended two goals apiece.</p></section>
<section class="section center"><a class="btn" href="mailto:subscribe@example.com" style="border-radius:0;background:#1a1a1a;border-color:#1a1a1a">Subscribe to the Ledger</a></section></div>
<footer>© 2026 The Daily Ledger</footer>`,
    ),
  },
  {
    id: "playful",
    name: "Playful pastel",
    desc: "Rounded shapes and bright pastel colours for kids",
    category: "Creative",
    html: page(
      "Doodle School | Learn by playing",
      `:root{--accent:#ff7ab6}body{background:#fffbea;color:#3b2f63;font-family:"Trebuchet MS","Comic Sans MS",system-ui,sans-serif}h1,h2,h3{font-weight:800}.nav{background:#fffbea}.btn{border-radius:99px;background:#ff7ab6;border-color:#ff7ab6;box-shadow:0 6px 0 #d94e90}.btn.ghost{color:#3b2f63;box-shadow:none}
.blob{position:absolute;border-radius:50%;z-index:0;opacity:.8}.hero{position:relative;overflow:hidden}.hero .container{position:relative;z-index:1}
.card{border-radius:36px;border:3px solid #3b2f63;box-shadow:8px 8px 0 #3b2f63}.a{background:#ffe27a}.b{background:#a7f3d0}.c{background:#bfdbfe}.d{background:#fbcfe8}.emoji{font-size:54px;display:block;margin-bottom:8px}.wiggle{display:inline-block;animation:wig 3s ease-in-out infinite}@keyframes wig{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}`,
      `${nav("Doodle", ["Classes", "Parents", "Join"])}
<section class="section hero"><div class="blob" style="width:260px;height:260px;background:#bfdbfe;right:-60px;top:-40px"></div><div class="blob" style="width:160px;height:160px;background:#fbcfe8;left:-40px;bottom:20px"></div><div class="container grid cols-2"><div><span class="eyebrow">Ages 4 to 9</span><h1>Learning is <span class="wiggle" style="color:#ff7ab6">more fun</span> when you play.</h1><p class="lead">Short lessons in reading, maths and art, made with teachers and loved by kids.</p><div class="actions"><a class="btn" href="#join">Try a free class</a><a class="btn ghost" href="#classes">See classes</a></div></div><div>${pic("circles", "Kids drawing", "#fde68a", "#f9a8d4", 560, 460, "rounded")}</div></div></section>
<section class="section" id="classes"><div class="container grid cols-4"><div class="card a"><span class="emoji">🔤</span><h3>Letters</h3><p>Sounds, stories and rhymes.</p></div><div class="card b"><span class="emoji">➕</span><h3>Numbers</h3><p>Counting games that stick.</p></div><div class="card c"><span class="emoji">🎨</span><h3>Art</h3><p>Paint, cut and create.</p></div><div class="card d"><span class="emoji">🌍</span><h3>World</h3><p>Animals, maps and science.</p></div></div></section>
<section class="section center" id="parents"><div class="container" style="max-width:700px"><h2>Parents love it too</h2><p class="lead">No ads, no screens full of noise. Just calm progress you can see every week.</p></div></section>
<section class="section center" id="join" style="background:#ffe27a"><div class="container"><h2>First class is free</h2><div class="actions"><a class="btn" href="mailto:hello@doodle.example">Join Doodle</a></div></div></section>
<footer>© 2026 Doodle School</footer>`,
    ),
  },
  {
    id: "swiss",
    name: "Minimal Swiss",
    desc: "Strict grid, black and white, one red accent",
    category: "Creative",
    html: page(
      "Studio Nord | Architecture",
      `:root{--accent:#e11d21}body{background:#fff;color:#111;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;line-height:1.5}h1,h2,h3{font-weight:700;letter-spacing:-.03em}h1{font-size:clamp(46px,10vw,132px);line-height:.92;margin:0}
.nav{background:#fff;border-bottom:2px solid #111;backdrop-filter:none}.nav a{font-weight:600}.brand{letter-spacing:-.04em}.btn{border-radius:0;background:#111;border-color:#111}.btn.ghost{background:#fff;color:#111}
.g12{display:grid;grid-template-columns:repeat(12,1fr);gap:20px}.s4{grid-column:span 4}.s8{grid-column:span 8}.s6{grid-column:span 6}@media(max-width:800px){.s4,.s6,.s8{grid-column:span 12}}
.num{font-size:13px;font-weight:700;color:var(--accent)}.project{border-top:2px solid #111;padding-top:14px}.project img{width:100%;border-radius:0;margin-bottom:12px;filter:grayscale(1)}.red{background:var(--accent);color:#fff}`,
      `${nav("Studio Nord", ["Projects", "Studio", "Contact"])}
<section class="section"><div class="container"><div class="g12"><div class="s8"><h1>Buildings that listen to the land.</h1></div><div class="s4"><p class="num">01 — Architecture</p><p class="lead">Studio Nord designs houses, schools and public spaces in the Caucasus.</p></div></div></div></section>
<section class="section" id="projects" style="padding-top:0"><div class="container g12">${(
        [
          ["02", "Hillside House", "Residential · 2025", "peaks"],
          ["03", "Valley School", "Education · 2024", "stripes"],
          ["04", "River Pavilion", "Public · 2023", "waves"],
        ] as const
      )
        .map(([n, t, m, k]) => `<div class="project s4"><span class="num">${n}</span>${pic(k, t, "#d1d5db", "#6b7280", 520, 620)}<h3>${t}</h3><p>${m}</p></div>`)
        .join("")}</div></section>
<section class="section red" id="studio"><div class="container g12"><div class="s6"><h2 style="font-size:clamp(32px,5vw,60px)">Fewer things, made well.</h2></div><div class="s6"><p class="lead">Twelve architects, one workshop and a long list of rules we never break: local material, honest structure and plenty of daylight.</p></div></div></section>
<section class="section" id="contact"><div class="container g12"><div class="s4"><p class="num">05 — Contact</p></div><div class="s8"><h2><a href="mailto:studio@nord.example" style="text-decoration:none">studio@nord.example</a></h2><p>Komitas Ave 14, Yerevan</p></div></div></section>
<footer>© 2026 Studio Nord</footer>`,
    ),
  },
  {
    id: "noir",
    name: "Noir hotel",
    desc: "Moody dark boutique hotel with warm gold details",
    category: "Creative",
    html: page(
      "Hotel Ararat | Boutique stay",
      `:root{--accent:#c9a45c}body{background:#0d0c0b;color:#e8e2d6;font-family:Georgia,"Times New Roman",serif}.nav{background:rgba(13,12,11,.85);border-color:rgba(201,164,92,.25)}.nav a,.brand{color:#e8e2d6}.brand{letter-spacing:.34em;text-transform:uppercase;font-size:15px;font-weight:400}
h1,h2{font-weight:400}h1{font-size:clamp(40px,7vw,86px)}.hero{min-height:640px;display:grid;align-items:end;background:linear-gradient(180deg,rgba(13,12,11,.1),#0d0c0b),radial-gradient(900px 600px at 70% 20%,#4a3a1c,transparent),#1a1510}
.btn{background:transparent;color:#c9a45c;border-radius:0;letter-spacing:.16em;text-transform:uppercase;font-size:13px}.btn:hover{background:#c9a45c;color:#0d0c0b}.btn.ghost{color:#e8e2d6;border-color:#6b6253}
.card{background:#16140f;color:#e8e2d6;border:1px solid rgba(201,164,92,.25);border-radius:0;box-shadow:none}.card img{border-radius:0}.gold{color:#c9a45c}.rule{width:60px;height:1px;background:#c9a45c;margin:18px 0}.soft{background:#12100d}`,
      `${nav("Hotel Ararat", ["Rooms", "Dining", "Reserve"])}
<section class="hero"><div class="container" style="padding-bottom:80px"><span class="eyebrow">Yerevan · since 1957</span><h1>A quiet room with a view of the mountain.</h1><div class="rule"></div><p class="lead" style="opacity:.8">Thirty-two rooms, one restaurant and the best sunrise in the city.</p><div class="actions"><a class="btn" href="#reserve">Reserve a room</a><a class="btn ghost" href="#rooms">View rooms</a></div></div></section>
<section class="section" id="rooms"><div class="container"><h2 class="center">Rooms</h2><div class="grid cols-3" style="margin-top:34px">${(
        [
          ["Classic", "From $140", "hills", "#4a3a1c", "#1a1510"],
          ["Suite", "From $260", "sun", "#7c5a1a", "#1c1408"],
          ["Ararat Penthouse", "From $520", "peaks", "#5b4a2b", "#0d0c0b"],
        ] as const
      )
        .map(([n, p, k, a, b]) => `<div class="card">${pic(k, n, a, b, 480, 340)}<h3 style="margin-top:14px">${n}</h3><p class="gold">${p} per night</p></div>`)
        .join("")}</div></div></section>
<section class="section soft center" id="dining"><div class="container" style="max-width:700px"><h2>Dining</h2><div class="rule" style="margin:18px auto"></div><p class="lead" style="opacity:.8">Seasonal Armenian cooking, a long wine list and a terrace that stays open until the last guest leaves.</p></div></section>
<section class="section center" id="reserve"><div class="container"><h2>Reserve your stay</h2><p class="lead" style="opacity:.8">+374 00 000 000 · stay@ararat.example</p><div class="actions"><a class="btn" href="mailto:stay@ararat.example">Request a booking</a></div></div></section>
<footer>© 2026 Hotel Ararat</footer>`,
    ),
  },
];
