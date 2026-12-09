/** Starter websites for common businesses, causes and projects. */
import { nav, page, pic, type SiteTemplate } from "./site-kit";

const facts = (items: [string, string][], cls = "") => `<div class="grid cols-4 center ${cls}">${items.map(([n, l]) => `<div><b style="display:block;font-size:42px;color:var(--accent)">${n}</b><span class="muted">${l}</span></div>`).join("")}</div>`;

export const TEMPLATES_BIZ: SiteTemplate[] = [
  {
    id: "realestate",
    name: "Real estate",
    desc: "Property listings with prices, details and a viewing form",
    category: "Business",
    html: page(
      "Keystone Homes | Find your place",
      `:root{--accent:#0f766e}.hero{background:linear-gradient(120deg,#ccfbf1,#e0f2fe)}.listing{overflow:hidden;padding:0}.listing img{border-radius:0;margin:0}.listing .in{padding:20px}.price{font-size:24px;font-weight:800;color:var(--accent)}.meta{display:flex;gap:16px;font-size:14px;opacity:.75;flex-wrap:wrap}.tag{position:absolute;top:12px;left:12px;background:var(--accent);color:#fff;padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700}.wrapimg{position:relative}
.search{display:flex;flex-wrap:wrap;gap:10px;background:#fff;padding:14px;border-radius:18px;box-shadow:0 14px 40px rgba(15,118,110,.18);margin-top:26px}.search input,.search select{flex:1;min-width:130px;padding:12px;border:1px solid #d1d5db;border-radius:10px;font:inherit}`,
      `${nav("Keystone Homes", ["Listings", "Services", "Visit"])}
<section class="section hero"><div class="container"><span class="eyebrow">Yerevan · Tbilisi · Batumi</span><h1>Find the place you'll call home.</h1><p class="lead muted">Apartments, houses and land, shown honestly with real prices.</p><form class="search" onsubmit="return false"><input placeholder="District or street"><select><option>Buy</option><option>Rent</option></select><select><option>Any price</option><option>Up to $100k</option><option>$100k–250k</option></select><a class="btn" href="#listings">Search</a></form></div></section>
<section class="section" id="listings"><div class="container"><h2>New listings</h2><div class="grid cols-3" style="margin-top:28px">${(
        [
          ["Sunny 3-room flat", "$128,000", "3 rooms · 86 m² · Kentron", "hills", "#5eead4", "#0f766e", "For sale"],
          ["Family house with garden", "$245,000", "5 rooms · 190 m² · Arabkir", "sun", "#fcd34d", "#b45309", "For sale"],
          ["Studio near the park", "$480 / month", "1 room · 38 m² · Center", "waves", "#93c5fd", "#1d4ed8", "For rent"],
        ] as const
      )
        .map(([t, p, m, k, a, b, tag]) => `<div class="card listing"><div class="wrapimg">${pic(k, t, a, b, 520, 340)}<span class="tag">${tag}</span></div><div class="in"><h3>${t}</h3><p class="price">${p}</p><p class="meta">${m}</p></div></div>`)
        .join("")}</div></div></section>
<section class="section soft" id="services"><div class="container">${facts([["1,200+", "homes sold"], ["15", "years"], ["24h", "average reply"], ["0%", "hidden fees"]])}</div></section>
<section class="section center" id="visit"><div class="container"><h2>Book a viewing</h2><p class="lead muted">Call +374 00 000 000 or write to viewings@keystone.example</p><div class="actions"><a class="btn" href="mailto:viewings@keystone.example">Request a viewing</a></div></div></section>
<footer>© 2026 Keystone Homes</footer>`,
    ),
  },
  {
    id: "gym",
    name: "Gym & fitness",
    desc: "High-energy training club with classes and memberships",
    category: "Business",
    html: page(
      "IRON & OAK | Training club",
      `:root{--accent:#f97316}body{background:#0a0a0a;color:#f5f5f5}.nav{background:rgba(10,10,10,.85);border-color:#262626}.nav a,.brand{color:#fff}.brand{letter-spacing:.1em}h1,h2{text-transform:uppercase;font-weight:900;letter-spacing:-.01em}h1{font-size:clamp(46px,9vw,110px);line-height:.95}
.hero{min-height:600px;display:grid;align-items:center;background:linear-gradient(90deg,#0a0a0a 30%,rgba(10,10,10,.2)),repeating-linear-gradient(135deg,#1c1c1c 0 14px,#141414 14px 28px)}.btn{border-radius:0;text-transform:uppercase;font-weight:900;color:#111}.btn.ghost{color:#fff}
.card{background:#161616;color:#f5f5f5;border:1px solid #262626;border-radius:0;box-shadow:none}.card h3{text-transform:uppercase}.plan{border-top:4px solid var(--accent)}.big{font-size:54px;font-weight:900;color:var(--accent)}.soft{background:#111}`,
      `${nav("IRON & OAK", ["Classes", "Coaches", "Join"])}
<section class="hero"><div class="container"><span class="eyebrow">Open 6:00 – 23:00</span><h1>Stronger than<br>yesterday.</h1><p class="lead" style="opacity:.8">Strength, conditioning and boxing in one big room with real coaches.</p><div class="actions"><a class="btn" href="#join">Free trial week</a><a class="btn ghost" href="#classes">See classes</a></div></div></section>
<section class="section" id="classes"><div class="container"><h2>Classes</h2><div class="grid cols-4" style="margin-top:28px">${[["Strength", "Barbell basics to heavy days."], ["HIIT", "30 minutes, no excuses."], ["Boxing", "Pads, bags and footwork."], ["Mobility", "Move well, stay injury free."]].map(([n, d]) => `<div class="card"><h3>${n}</h3><p style="opacity:.75">${d}</p></div>`).join("")}</div></div></section>
<section class="section soft center" id="coaches"><div class="container">${facts([["12", "coaches"], ["60+", "classes a week"], ["3,400", "members"], ["7", "days a week"]])}</div></section>
<section class="section" id="join"><div class="container"><h2 class="center">Membership</h2><div class="grid cols-3" style="margin-top:28px"><div class="card plan center"><h3>Day pass</h3><div class="big">$9</div><a class="btn ghost" href="#">Choose</a></div><div class="card plan center" style="border-color:var(--accent)"><h3>Monthly</h3><div class="big">$49</div><a class="btn" href="#">Choose</a></div><div class="card plan center"><h3>Annual</h3><div class="big">$420</div><a class="btn ghost" href="#">Choose</a></div></div></div></section>
<footer>© 2026 Iron &amp; Oak Training Club</footer>`,
    ),
  },
  {
    id: "band",
    name: "Band / artist",
    desc: "Music page with tour dates, releases and merch",
    category: "Business",
    html: page(
      "Paper Satellites | Official site",
      `:root{--accent:#f43f5e}body{background:#14091f;color:#f3e8ff}.nav{background:rgba(20,9,31,.85);border-color:rgba(255,255,255,.1)}.nav a,.brand{color:#f3e8ff}.hero{min-height:560px;display:grid;align-items:center;text-align:center;background:radial-gradient(700px 500px at 50% 0,rgba(244,63,94,.35),transparent),radial-gradient(700px 500px at 0 100%,rgba(99,102,241,.3),transparent)}
h1{font-size:clamp(46px,10vw,120px);line-height:.95;text-transform:uppercase}.card{background:rgba(255,255,255,.06);color:#f3e8ff;border:1px solid rgba(255,255,255,.12);box-shadow:none}.card img{border-radius:10px}.gig{display:grid;grid-template-columns:90px 1fr auto;gap:16px;align-items:center;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.14)}.gig b{font-size:20px;color:var(--accent)}.soft{background:#1c0f2b}.btn.ghost{color:#f3e8ff}`,
      `${nav("Paper Satellites", ["Music", "Tour", "Shop"])}
<section class="hero"><div class="container"><span class="eyebrow">New album · Orbits</span><h1>Paper<br>Satellites</h1><p class="lead" style="margin:0 auto;opacity:.8">Dreamy guitars and big choruses from Yerevan.</p><div class="actions" style="justify-content:center"><a class="btn" href="#music">Listen now</a><a class="btn ghost" href="#tour">Tour dates</a></div></div></section>
<section class="section" id="music"><div class="container"><h2>Releases</h2><div class="grid cols-3" style="margin-top:28px">${(
        [
          ["Orbits", "Album · 2026", "circles", "#f43f5e", "#4c1d95"],
          ["Low Light", "Single · 2025", "sun", "#fb923c", "#7f1d1d"],
          ["Static Bloom", "EP · 2024", "waves", "#6366f1", "#0f172a"],
        ] as const
      )
        .map(([n, m, k, a, b]) => `<div class="card tilt">${pic(k, n, a, b, 420, 420)}<h3 style="margin-top:12px">${n}</h3><p style="opacity:.7">${m}</p></div>`)
        .join("")}</div></div></section>
<section class="section soft" id="tour"><div class="container" style="max-width:780px"><h2>Tour</h2>${[["14 FEB", "Mirzoyan Hall, Yerevan"], ["02 MAR", "Fabrika, Tbilisi"], ["19 MAR", "Kulturhaus, Berlin"], ["28 MAR", "The Garage, London"]].map(([d, v]) => `<div class="gig"><b>${d}</b><span>${v}</span><a class="btn ghost" href="#">Tickets</a></div>`).join("")}</div></section>
<section class="section center" id="shop"><div class="container"><h2>Merch</h2><p class="lead" style="opacity:.8">Vinyl, tees and tote bags, shipped worldwide.</p><div class="actions"><a class="btn" href="#">Visit the shop</a></div></div></section>
<footer>© 2026 Paper Satellites</footer>`,
    ),
  },
  {
    id: "course",
    name: "Online course",
    desc: "Sales page for a course with lessons, teacher and enrolment",
    category: "Business",
    html: page(
      "Learn UX in 6 weeks | Pixel Academy",
      `:root{--accent:#2563eb}.hero{background:linear-gradient(135deg,#eff6ff,#e0e7ff)}.lesson{display:flex;gap:16px;align-items:center;padding:16px 0;border-bottom:1px solid #e5e7eb}.lesson>b{width:40px;height:40px;border-radius:50%;background:var(--accent);color:#fff;display:grid;place-items:center;flex:none}.price{font-size:48px;font-weight:800}.badge{display:inline-block;background:#fef3c7;color:#92400e;padding:4px 12px;border-radius:99px;font-size:13px;font-weight:700}.face{width:180px;border-radius:50%;margin:0 auto}`,
      `${nav("Pixel Academy", ["Program", "Teacher", "Enrol"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="badge">Next cohort starts 5 January</span><h1 style="margin-top:14px">Learn UX design in six weeks.</h1><p class="lead muted">Live classes, real projects and a portfolio you are proud of. No experience needed.</p><div class="actions"><a class="btn" href="#enrol">Enrol now</a><a class="btn ghost" href="#program">View the program</a></div></div><div>${pic("grid", "Course preview", "#93c5fd", "#4338ca", 560, 420, "rounded")}</div></div></section>
<section class="section" id="program"><div class="container" style="max-width:760px"><h2>What you will learn</h2>${["Research|Talk to users and find real problems.", "Structure|Flows, wireframes and information design.", "Interface|Layout, type, colour and components.", "Prototype|Make it clickable and test it.", "Systems|Build a design system that scales.", "Portfolio|Present your work and get hired."].map((x, i) => `<div class="lesson"><b>${i + 1}</b><div><b style="display:block">${x.split("|")[0]}</b><span class="muted">${x.split("|")[1]}</span></div></div>`).join("")}</div></section>
<section class="section soft" id="teacher"><div class="container grid cols-2"><div class="center">${pic("circles", "Teacher", "#a5b4fc", "#6366f1", 360, 360, "face")}</div><div><h2>Your teacher: Elen Mkrtchyan</h2><p class="lead muted">Ten years leading product design at fast-growing startups, now helping new designers get their first role.</p></div></div></section>
<section class="section center" id="enrol"><div class="container" style="max-width:520px"><div class="card"><h3>Full course</h3><div class="price">$390</div><p class="muted">Six weeks · live classes · lifetime access · certificate</p><a class="btn" href="mailto:enrol@pixel.example">Reserve a seat</a></div></div></section>
<footer>© 2026 Pixel Academy</footer>`,
    ),
  },
  {
    id: "charity",
    name: "Charity / non-profit",
    desc: "A cause page with impact numbers and a donate button",
    category: "Business",
    html: page(
      "Open Door | Help families in need",
      `:root{--accent:#e11d48}.hero{background:linear-gradient(120deg,#fff1f2,#fef3c7)}.donate{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}.donate a{flex:1;min-width:84px;text-align:center;padding:14px;border-radius:12px;border:2px solid var(--accent);font-weight:800;text-decoration:none;color:var(--accent)}.donate a:first-child{background:var(--accent);color:#fff}.meter{height:14px;border-radius:99px;background:#fecdd3;overflow:hidden;margin:12px 0}.meter i{display:block;height:100%;width:72%;background:var(--accent)}`,
      `${nav("Open Door", ["Our work", "Impact", "Give"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="eyebrow">Since 2011</span><h1>Every family deserves a warm home.</h1><p class="lead muted">We repair homes, deliver food and help families get back on their feet.</p><div class="donate"><a href="#give">$10</a><a href="#give">$25</a><a href="#give">$50</a><a href="#give">Other</a></div></div><div>${pic("hills", "Family home", "#fda4af", "#f59e0b", 580, 440, "rounded")}</div></div></section>
<section class="section" id="work"><div class="container grid cols-3"><div class="card"><h3>Home repairs</h3><p class="muted">Roofs, heating and windows fixed before winter.</p></div><div class="card"><h3>Food boxes</h3><p class="muted">Weekly boxes for 800 families.</p></div><div class="card"><h3>Back to school</h3><p class="muted">Backpacks and books for every child.</p></div></div></section>
<section class="section soft" id="impact"><div class="container">${facts([["2,300", "homes repaired"], ["41,000", "meals shared"], ["900", "volunteers"], ["94%", "goes to programs"]])}</div></section>
<section class="section center" id="give"><div class="container" style="max-width:640px"><h2>Winter fund</h2><div class="meter"><i></i></div><p class="muted">$36,000 raised of $50,000 goal</p><div class="actions"><a class="btn" href="mailto:give@opendoor.example">Donate now</a></div></div></section>
<footer>© 2026 Open Door Foundation</footer>`,
    ),
  },
  {
    id: "travel",
    name: "Travel agency",
    desc: "Destinations, trip packages and a booking call to action",
    category: "Business",
    html: page(
      "Wanderly | Trips worth taking",
      `:root{--accent:#0891b2}.hero{min-height:560px;display:grid;align-items:center;color:#fff;background:linear-gradient(90deg,rgba(7,89,133,.85),rgba(8,145,178,.35)),linear-gradient(135deg,#0891b2,#f59e0b)}.hero .container{padding-top:40px;padding-bottom:40px}.dest{position:relative;overflow:hidden;border-radius:22px;color:#fff}.dest img{width:100%;border-radius:0;margin:0}.dest div{position:absolute;left:0;right:0;bottom:0;padding:20px;background:linear-gradient(transparent,rgba(0,0,0,.7))}.dest h3{margin:0}.btn.light{background:#fff;color:#0e7490;border-color:#fff}.btn.ghost{color:#fff}`,
      `${nav("Wanderly", ["Destinations", "Packages", "Book"])}
<section class="hero"><div class="container"><span class="eyebrow" style="color:#fde68a">Small groups · local guides</span><h1>Go where the map gets interesting.</h1><p class="lead">Hand-built trips across the Caucasus, Central Asia and beyond.</p><div class="actions"><a class="btn light" href="#book">Plan my trip</a><a class="btn ghost" href="#destinations">Browse trips</a></div></div></section>
<section class="section" id="destinations"><div class="container"><h2>Popular destinations</h2><div class="grid cols-3" style="margin-top:28px">${(
        [
          ["Georgia", "7 days · from $890", "peaks", "#34d399", "#065f46"],
          ["Armenia", "6 days · from $760", "hills", "#fbbf24", "#9a3412"],
          ["Uzbekistan", "9 days · from $1,240", "sun", "#fb7185", "#7c2d12"],
        ] as const
      )
        .map(([n, m, k, a, b]) => `<div class="dest tilt">${pic(k, n, a, b, 520, 400)}<div><h3>${n}</h3><span>${m}</span></div></div>`)
        .join("")}</div></div></section>
<section class="section soft" id="packages"><div class="container grid cols-3"><div class="card"><h3>Flights &amp; stays</h3><p class="muted">We book everything, you just pack.</p></div><div class="card"><h3>Local guides</h3><p class="muted">People who live where you are going.</p></div><div class="card"><h3>Flexible plans</h3><p class="muted">Free changes up to 14 days before.</p></div></div></section>
<section class="section center" id="book"><div class="container"><h2>Tell us where you want to go</h2><p class="lead muted">trips@wanderly.example · +374 00 000 000</p><div class="actions"><a class="btn" href="mailto:trips@wanderly.example">Start planning</a></div></div></section>
<footer>© 2026 Wanderly Travel</footer>`,
    ),
  },
  {
    id: "clinic",
    name: "Clinic / dentist",
    desc: "Calm medical site with services, doctors and appointment button",
    category: "Business",
    html: page(
      "Bright Smile Dental Clinic",
      `:root{--accent:#0ea5a4}.hero{background:linear-gradient(135deg,#ecfeff,#f0fdfa)}.svc{text-align:center}.svc span{display:grid;place-items:center;width:62px;height:62px;border-radius:18px;background:#ccfbf1;font-size:28px;margin:0 auto 14px}.doc img{border-radius:50%;width:140px;margin:0 auto 12px}.hours{background:var(--accent);color:#fff;border-radius:20px;padding:28px}.hours .btn{background:#fff;color:#0f766e;border-color:#fff}`,
      `${nav("Bright Smile", ["Services", "Doctors", "Visit"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="eyebrow">Family dentistry · Yerevan</span><h1>Gentle care for every smile.</h1><p class="lead muted">Modern equipment, no-rush appointments and prices explained before we start.</p><div class="actions"><a class="btn" href="#visit">Book a visit</a><a class="btn ghost" href="#services">Our services</a></div></div><div>${pic("circles", "Clinic", "#99f6e4", "#0ea5e9", 560, 420, "rounded")}</div></div></section>
<section class="section" id="services"><div class="container grid cols-4">${[["🦷", "Check-ups", "Exam and cleaning"], ["✨", "Whitening", "Safe, lasting results"], ["🛠", "Fillings", "Natural-looking"], ["😁", "Braces", "For kids and adults"]].map(([i, t, d]) => `<div class="card svc"><span>${i}</span><h3>${t}</h3><p class="muted">${d}</p></div>`).join("")}</div></section>
<section class="section soft center" id="doctors"><div class="container"><h2>Meet the doctors</h2><div class="grid cols-3 doc" style="margin-top:28px">${(
        [
          ["Dr. Anna Vardanyan", "Head dentist", "#99f6e4", "#0d9488"],
          ["Dr. Karen Melikyan", "Orthodontist", "#a5f3fc", "#0284c7"],
          ["Dr. Lilit Sargsyan", "Children's dentist", "#bbf7d0", "#16a34a"],
        ] as const
      )
        .map(([n, r, a, b]) => `<div class="card">${pic("circles", n, a, b, 280, 280)}<h3>${n}</h3><p class="muted">${r}</p></div>`)
        .join("")}</div></div></section>
<section class="section" id="visit"><div class="container" style="max-width:640px"><div class="hours center"><h2>Open every day</h2><p class="lead">Mon–Sat 09:00–20:00 · Sun 10:00–16:00</p><a class="btn" href="tel:+37400000000">Call +374 00 000 000</a></div></div></section>
<footer>© 2026 Bright Smile Dental Clinic</footer>`,
    ),
  },
  {
    id: "podcast",
    name: "Podcast",
    desc: "Show page with latest episodes and listen links",
    category: "Business",
    html: page(
      "Late Night Radio | Podcast",
      `:root{--accent:#a855f7}body{background:#120a1f;color:#ede9fe}.nav{background:rgba(18,10,31,.85);border-color:rgba(255,255,255,.1)}.nav a,.brand{color:#ede9fe}.hero{background:radial-gradient(800px 500px at 20% 0,rgba(168,85,247,.35),transparent)}
.card{background:rgba(255,255,255,.06);color:#ede9fe;border:1px solid rgba(255,255,255,.12);box-shadow:none}.ep{display:grid;grid-template-columns:64px 1fr auto;gap:16px;align-items:center;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.12)}.play{width:52px;height:52px;border-radius:50%;background:var(--accent);display:grid;place-items:center;color:#fff;text-decoration:none;font-size:18px}
.wave{display:flex;align-items:center;gap:4px;height:90px}.wave i{flex:1;background:linear-gradient(var(--accent),#ec4899);border-radius:4px;animation:eq 1.2s ease-in-out infinite}${Array.from({ length: 24 }, (_, i) => `.wave i:nth-child(${i + 1}){height:${20 + ((i * 37) % 70)}%;animation-delay:${(i % 8) * 0.12}s}`).join("")}@keyframes eq{50%{transform:scaleY(.45)}}.btn.ghost{color:#ede9fe}.soft{background:#190f2b}`,
      `${nav("Late Night Radio", ["Episodes", "About", "Listen"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="eyebrow">New episode every Thursday</span><h1>Stories for the hours after midnight.</h1><p class="lead" style="opacity:.8">Conversations with insomniacs, night-shift workers and people who just can't sleep.</p><div class="actions"><a class="btn" href="#listen">Listen now</a><a class="btn ghost" href="#episodes">All episodes</a></div></div><div><div class="wave">${"<i></i>".repeat(24)}</div></div></div></section>
<section class="section" id="episodes"><div class="container" style="max-width:800px"><h2>Latest episodes</h2>${[["42", "The baker who starts at 2 a.m.", "38 min"], ["41", "A night at the airport", "51 min"], ["40", "Why we dream about teeth", "29 min"], ["39", "Radio operators of the old Silk Road", "44 min"]].map(([n, t, m]) => `<div class="ep"><a class="play" href="#">▶</a><div><b>${n} · ${t}</b></div><span style="opacity:.7">${m}</span></div>`).join("")}</div></section>
<section class="section soft" id="about"><div class="container grid cols-2"><div>${pic("waves", "Studio", "#a855f7", "#ec4899", 560, 380, "rounded")}</div><div><h2>About the show</h2><p class="lead" style="opacity:.8">Hosted by Mari and Vahe from a tiny studio above a pharmacy. Two microphones, one kettle and a lot of questions.</p></div></div></section>
<section class="section center" id="listen"><div class="container"><h2>Listen anywhere</h2><div class="actions" style="justify-content:center"><a class="btn" href="#">Spotify</a><a class="btn ghost" href="#">Apple Podcasts</a><a class="btn ghost" href="#">RSS</a></div></div></section>
<footer>© 2026 Late Night Radio</footer>`,
    ),
  },
  {
    id: "coffee",
    name: "Coffee shop & bakery",
    desc: "Warm café page with menu highlights and opening hours",
    category: "Business",
    html: page(
      "Grain & Bean | Café and bakery",
      `:root{--accent:#92400e}body{background:#fdf6ec;color:#3b2a1d;font-family:"Palatino Linotype",Palatino,Georgia,serif}.nav{background:rgba(253,246,236,.92)}h1,h2,h3{font-weight:700}.hero{background:linear-gradient(120deg,#fde7c7,#f9c98b)}.menu{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px 56px}.row{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px dotted #a8856a}.row span:last-child{font-weight:700;color:var(--accent)}.stamp{display:inline-block;border:3px double var(--accent);color:var(--accent);padding:6px 16px;border-radius:99px;font-weight:700;transform:rotate(-3deg)}.dark{background:#3b2a1d;color:#fde7c7}`,
      `${nav("Grain &amp; Bean", ["Menu", "Story", "Visit"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="stamp">Baked at 5 a.m.</span><h1 style="margin-top:16px">Coffee, bread and a good seat by the window.</h1><p class="lead">A neighbourhood café with its own roastery and a sourdough that sells out by noon.</p><div class="actions"><a class="btn" href="#menu">See the menu</a></div></div><div>${pic("circles", "Fresh bread", "#fcd34d", "#b45309", 560, 440, "rounded")}</div></div></section>
<section class="section" id="menu"><div class="container"><h2 class="center">Menu</h2><div class="menu" style="margin-top:28px"><div>${[["Espresso", "$2.5"], ["Flat white", "$3.5"], ["Filter coffee", "$3"], ["Cardamom latte", "$4"]].map(([n, p]) => `<div class="row"><span>${n}</span><span>${p}</span></div>`).join("")}</div><div>${[["Sourdough loaf", "$5"], ["Cinnamon roll", "$3.5"], ["Almond croissant", "$3.8"], ["Gata slice", "$2.5"]].map(([n, p]) => `<div class="row"><span>${n}</span><span>${p}</span></div>`).join("")}</div></div></div></section>
<section class="section dark center" id="story"><div class="container" style="max-width:680px"><h2>Our story</h2><p class="lead">We started with one oven and a secondhand roaster. Ten years later, the neighbours still queue for the first batch.</p></div></section>
<section class="section center" id="visit"><div class="container"><h2>Visit us</h2><p class="lead">12 Pushkin St · Daily 8:00–20:00</p></div></section>
<footer>© 2026 Grain &amp; Bean</footer>`,
    ),
  },
  {
    id: "pitch",
    name: "Startup pitch",
    desc: "One-page investor pitch: problem, solution, market, team",
    category: "Business",
    html: page(
      "Fernly | Pitch",
      `:root{--accent:#16a34a}.hero{background:radial-gradient(900px 500px at 90% -10%,rgba(22,163,74,.2),transparent)}.step{counter-increment:s}.step::before{content:counter(s,decimal-leading-zero);display:block;color:var(--accent);font-weight:800;margin-bottom:6px}.kpi{font-size:56px;font-weight:800;color:var(--accent);line-height:1}.bar{height:12px;border-radius:99px;background:#e5e7eb;overflow:hidden;margin-top:8px}.bar i{display:block;height:100%;background:var(--accent)}.grid{counter-reset:s}`,
      `${nav("Fernly", ["Problem", "Solution", "Market", "Team"])}
<section class="section hero"><div class="container"><span class="eyebrow">Seed round · 2026</span><h1>Plants that water themselves.</h1><p class="lead muted">Fernly makes smart pots that keep houseplants alive, so 40 million people stop killing their ferns.</p><div class="actions"><a class="btn" href="#ask">See the ask</a></div></div></section>
<section class="section" id="problem"><div class="container grid cols-2"><div><h2>The problem</h2><p class="lead">Seven out of ten houseplants die within a year, mostly from overwatering.</p></div><div class="card"><div class="kpi">70%</div><p class="muted">of plants die in year one</p></div></div></section>
<section class="section soft" id="solution"><div class="container"><h2 class="center">The solution</h2><div class="grid cols-3" style="margin-top:28px"><div class="card step"><h3>Sense</h3><p class="muted">Soil, light and temperature sensors in the pot.</p></div><div class="card step"><h3>Water</h3><p class="muted">A tiny reservoir that waters only when needed.</p></div><div class="card step"><h3>Tell</h3><p class="muted">An app that tells you what your plant wants.</p></div></div></div></section>
<section class="section" id="market"><div class="container grid cols-3"><div><div class="kpi">$21B</div><p class="muted">houseplant market</p></div><div><div class="kpi">18%</div><p class="muted">yearly growth</p></div><div><div class="kpi">12,000</div><p class="muted">pots sold in beta</p></div></div></section>
<section class="section soft" id="team"><div class="container grid cols-3">${[["Nina", "CEO · ex-IKEA"], ["Arman", "CTO · hardware"], ["Sofia", "Design · ex-Google"]].map(([n, r], i) => `<div class="card center">${pic("circles", n!, ["#86efac", "#bef264", "#6ee7b7"][i]!, "#15803d", 220, 220, "rounded")}<h3 style="margin-top:12px">${n}</h3><p class="muted">${r}</p></div>`).join("")}</div></section>
<section class="section dark center" id="ask"><div class="container"><h2>The ask: $1.5M</h2><p class="lead">To ship 100,000 pots and open the US market.</p><div class="actions"><a class="btn" href="mailto:invest@fernly.example">Talk to us</a></div></div></section>
<footer>© 2026 Fernly</footer>`,
    ),
  },
  {
    id: "law",
    name: "Law firm / consulting",
    desc: "Trustworthy professional services with practice areas",
    category: "Business",
    html: page(
      "Hayrapetyan & Partners | Attorneys",
      `:root{--accent:#1e3a8a}body{font-family:Georgia,"Times New Roman",serif;color:#1f2937}.hero{background:linear-gradient(110deg,#0f1f4d 55%,#1e3a8a);color:#fff}.hero .btn{background:#d6b25e;border-color:#d6b25e;color:#1c1405}.hero .btn.ghost{background:transparent;color:#fff;border-color:#fff}.hero .eyebrow{color:#d6b25e}.card{border-radius:6px;border-top:4px solid var(--accent)}.gold{color:#b48a2a}.quote{border-left:4px solid #d6b25e;padding:6px 22px;font-style:italic;font-size:22px}`,
      `${nav("Hayrapetyan &amp; Partners", ["Practice", "Attorneys", "Contact"])}
<section class="section hero"><div class="container" style="max-width:820px"><span class="eyebrow">Established 1998</span><h1>Clear advice when it matters most.</h1><p class="lead">Corporate, property and family law, explained in plain language by people who pick up the phone.</p><div class="actions"><a class="btn" href="#contact">Free first consultation</a><a class="btn ghost" href="#practice">Our practice</a></div></div></section>
<section class="section" id="practice"><div class="container grid cols-3"><div class="card"><h3>Corporate law</h3><p class="muted">Company formation, contracts and disputes.</p></div><div class="card"><h3>Property</h3><p class="muted">Purchases, leases and development.</p></div><div class="card"><h3>Family</h3><p class="muted">Divorce, custody and inheritance.</p></div></div></section>
<section class="section soft" id="attorneys"><div class="container">${facts([["26", "years of practice"], ["4,000+", "cases handled"], ["9", "attorneys"], ["3", "languages"]])}</div></section>
<section class="section"><div class="container" style="max-width:760px"><p class="quote">“They explained every step and never once made me feel small. I would hire them again tomorrow.”</p><p class="muted">Client, commercial lease dispute</p></div></section>
<section class="section center" id="contact" style="background:#0f1f4d;color:#fff"><div class="container"><h2>Speak to an attorney</h2><p class="lead">+374 00 000 000 · office@hp-law.example</p><div class="actions"><a class="btn" href="mailto:office@hp-law.example" style="background:#d6b25e;border-color:#d6b25e;color:#1c1405">Request a call</a></div></div></section>
<footer>© 2026 Hayrapetyan &amp; Partners</footer>`,
    ),
  },
  {
    id: "yoga",
    name: "Yoga & wellness",
    desc: "Calm studio site with a weekly timetable",
    category: "Business",
    html: page(
      "Still Point | Yoga studio",
      `:root{--accent:#7c9a82}body{background:#f7f5f0;color:#3d4a40;font-family:"Palatino Linotype",Palatino,Georgia,serif}.nav{background:rgba(247,245,240,.92)}h1,h2{font-weight:400}h1{font-size:clamp(38px,7vw,76px)}.hero{background:radial-gradient(700px 480px at 80% 0,#e3ecdf,transparent),radial-gradient(600px 400px at 0 100%,#f1e2d3,transparent)}.btn{border-radius:99px;background:#7c9a82;border-color:#7c9a82}.btn.ghost{color:#3d4a40;border-color:#7c9a82}
.card{border-radius:26px;box-shadow:none;border:1px solid #e0e5dc;background:#fbfaf6}.slot{display:grid;grid-template-columns:90px 1fr auto;gap:14px;padding:14px 0;border-bottom:1px solid #dfe4da;align-items:center}.slot b{color:#5d7a63}.dot{width:230px;height:230px;border-radius:50%;margin:0 auto;background:radial-gradient(circle at 35% 30%,#fff,#cfe0cf 55%,#9bb59f);box-shadow:0 30px 60px -24px rgba(93,122,99,.55);animation:float 7s ease-in-out infinite}@keyframes float{50%{transform:translateY(-14px)}}`,
      `${nav("Still Point", ["Classes", "Timetable", "Visit"])}
<section class="section hero"><div class="container grid cols-2"><div><span class="eyebrow">Yoga · Breath · Rest</span><h1>Slow down. Come back to yourself.</h1><p class="lead">Small classes in a quiet room, for every level and every body.</p><div class="actions"><a class="btn" href="#timetable">First class free</a><a class="btn ghost" href="#classes">Our classes</a></div></div><div><div class="dot"></div></div></div></section>
<section class="section" id="classes"><div class="container grid cols-3"><div class="card"><h3>Morning flow</h3><p class="muted">Wake up gently with movement and breath.</p></div><div class="card"><h3>Deep stretch</h3><p class="muted">Long holds and soft music for tired bodies.</p></div><div class="card"><h3>Evening nidra</h3><p class="muted">Guided rest for a better night's sleep.</p></div></div></section>
<section class="section" id="timetable" style="background:#eef2ea"><div class="container" style="max-width:720px"><h2>This week</h2>${[["Mon 07:30", "Morning flow", "Mari"], ["Wed 19:00", "Deep stretch", "Tigran"], ["Fri 08:00", "Morning flow", "Mari"], ["Sun 18:00", "Evening nidra", "Lena"]].map(([t, c, w]) => `<div class="slot"><b>${t}</b><span>${c} <span class="muted">· ${w}</span></span><a class="btn ghost" href="#" style="padding:6px 16px">Book</a></div>`).join("")}</div></section>
<section class="section center" id="visit"><div class="container"><h2>Find us</h2><p class="lead">3 Garden Lane, second floor. Mats and blankets provided.</p></div></section>
<footer>© 2026 Still Point Yoga</footer>`,
    ),
  },
];
