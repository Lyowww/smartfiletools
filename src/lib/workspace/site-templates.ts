/**
 * Starter websites and drop-in blocks for the visual site builder. Everything is self-contained (no network
 * assets), responsive, and coloured through --accent so the theme panel can restyle a whole page.
 */
import { CSS3D, art, cards, cubeCss, img, nav, page, stage3d, type SiteTemplate, type TemplateCategory } from "./site-kit";
import { TEMPLATES_3D } from "./site-templates-3d";
import { TEMPLATES_BIZ } from "./site-templates-biz";
import { TEMPLATES_STYLE } from "./site-templates-style";

export { art };
export type { SiteTemplate, TemplateCategory };


const CLASSIC: SiteTemplate[] = [
  {
    id: "saas",
    name: "SaaS landing",
    desc: "Hero, features, pricing and call to action",
    html: page(
      "Launchpad | ship faster",
      `:root{--accent:#4f46e5}.hero{background:radial-gradient(900px 500px at 10% -10%,rgba(99,102,241,.18),transparent),radial-gradient(800px 500px at 100% 0,rgba(236,72,153,.16),transparent)}
.price{text-align:center}.amt{font-size:46px;font-weight:800;margin:8px 0}.hot{outline:3px solid var(--accent,#4f46e5)}`,
      `${nav("Launchpad", ["Features", "Pricing", "Questions"])}
<section class="section hero center"><div class="container"><span class="eyebrow">New · version 2.0</span><h1>Build and ship products<br>your customers love</h1><p class="lead muted">One simple place to plan, design and launch. Start free and upgrade when you grow.</p><div class="actions"><a class="btn" href="#pricing">Get started free</a><a class="btn ghost" href="#features">See how it works</a></div></div></section>
<section class="section" id="features"><div class="container"><div class="center"><h2>Everything you need</h2><p class="lead muted">Less setup, more shipping.</p></div><div class="grid cols-3" style="margin-top:40px">${cards([["Fast", "Quick workflows that keep your team moving."], ["Secure", "Privacy and security built in from day one."], ["Insightful", "Clear numbers to guide every decision."]])}</div></div></section>
<section class="section soft" id="pricing"><div class="container"><h2 class="center">Simple pricing</h2><div class="grid cols-3" style="margin-top:40px"><div class="card price"><h3>Starter</h3><div class="amt">$0</div><p class="muted">For individuals</p><a class="btn ghost" href="#">Choose</a></div><div class="card price hot"><h3>Pro</h3><div class="amt">$19</div><p class="muted">For growing teams</p><a class="btn" href="#">Choose</a></div><div class="card price"><h3>Business</h3><div class="amt">$49</div><p class="muted">For companies</p><a class="btn ghost" href="#">Choose</a></div></div></div></section>
<section class="section" id="questions"><div class="container" style="max-width:720px"><h2 class="center">Questions</h2><details class="card" open><summary><b>Is there a free plan?</b></summary><p class="muted">Yes. The Starter plan is free for as long as you like.</p></details><br><details class="card"><summary><b>Can I cancel any time?</b></summary><p class="muted">Yes, with one click. No contracts.</p></details></div></section>
<section class="section dark center"><div class="container"><h2>Ready to get started?</h2><div class="actions"><a class="btn" href="mailto:hello@example.com">Contact us</a></div></div></section>
<footer>© 2026 Launchpad</footer>`,
    ),
  },
  {
    id: "portfolio",
    name: "Portfolio",
    desc: "Personal intro, project cards and contact",
    html: page(
      "Alex Morgan | Designer",
      `:root{--accent:#0ea5e9}`,
      `${nav("Alex Morgan", ["Work", "About", "Contact"])}
<section class="section"><div class="container grid cols-2"><div><span class="eyebrow">Product designer</span><h1>I design clear, friendly digital products.</h1><p class="lead muted">Based in Yerevan. I help startups turn ideas into interfaces people enjoy using.</p><div class="actions"><a class="btn" href="#contact">Say hello</a></div></div><div>${img("Portrait", "#38bdf8", "#818cf8", 560, 600).replace("<img", '<img class="rounded"')}</div></div></section>
<section class="section soft" id="work"><div class="container"><h2>Selected work</h2><div class="grid cols-3"><div class="card">${img("Banking app", "#38bdf8", "#6366f1")}<h3>Banking app</h3><p class="muted">Mobile redesign with more sign-ups.</p></div><div class="card">${img("Travel booking", "#fb7185", "#f59e0b")}<h3>Travel booking</h3><p class="muted">Booking flow and design system.</p></div><div class="card">${img("Health tracker", "#34d399", "#0ea5e9")}<h3>Health tracker</h3><p class="muted">Dashboard and data visualisation.</p></div></div></div></section>
<section class="section dark" id="about"><div class="container"><h2>About me</h2><p class="lead">Ten years across research, UX and visual design. I like simple solutions and good coffee.</p></div></section>
<section class="section center" id="contact"><div class="container"><h2>Let's talk</h2><p class="lead"><a href="mailto:hello@example.com">hello@example.com</a></p></div></section>
<footer>© 2026 Alex Morgan</footer>`,
    ),
  },
  {
    id: "restaurant",
    name: "Restaurant",
    desc: "Menu, opening hours and reservation call to action",
    html: page(
      "Olive & Fire | Restaurant",
      `:root{--accent:#b45309}body{font-family:Georgia,"Times New Roman",serif;background:#fffbeb}.nav{background:rgba(255,251,235,.94)}
.hero{min-height:520px;display:grid;place-items:center;text-align:center;color:#fff;background:radial-gradient(circle at 30% 20%,#d97706,#7c2d12 70%)}
.item{display:flex;justify-content:space-between;gap:16px;border-bottom:1px dashed #d6c7a1;padding:16px 0}.item b{font-size:19px}.item>span{color:var(--accent);font-weight:700;white-space:nowrap}
.info{background:#78350f;color:#fef3c7}`,
      `${nav("Olive &amp; Fire", ["Menu", "Gallery", "Visit"])}
<section class="hero"><div class="container"><h1>Olive &amp; Fire</h1><p class="lead" style="margin:0 auto">Wood-fired cooking with seasonal ingredients</p><div class="actions" style="justify-content:center"><a class="btn" href="#visit">Reserve a table</a></div></div></section>
<section class="section" id="menu"><div class="container" style="max-width:740px"><h2 class="center">Menu</h2><div class="item"><div><b>Margherita</b><br>Tomato, mozzarella, basil</div><span>$12</span></div><div class="item"><div><b>Grilled lamb</b><br>Herb crust, roasted vegetables</div><span>$24</span></div><div class="item"><div><b>Burrata salad</b><br>Heirloom tomato, olive oil</div><span>$14</span></div><div class="item"><div><b>Tiramisu</b><br>House recipe</div><span>$8</span></div></div></section>
<section class="section" id="gallery"><div class="container grid cols-3">${img("Dish", "#f59e0b", "#b91c1c").replace("<img", '<img class="rounded"')}${img("Dining room", "#a16207", "#431407").replace("<img", '<img class="rounded"')}${img("Terrace", "#65a30d", "#854d0e").replace("<img", '<img class="rounded"')}</div></section>
<section class="section info center" id="visit"><div class="container"><h2>Visit us</h2><p class="lead">Mon–Fri 12:00–23:00 · Sat–Sun 11:00–00:00<br>Call <strong>+374 00 000 000</strong> to reserve</p></div></section>
<footer>© 2026 Olive &amp; Fire</footer>`,
    ),
  },
  {
    id: "agency",
    name: "Business / agency",
    desc: "Services, numbers and contact section",
    html: page(
      "Northwind Studio",
      `:root{--accent:#16a34a}.hero{background:#052e16;color:#fff}.stats b{display:block;font-size:48px;color:var(--accent)}`,
      `${nav("Northwind", ["Services", "Results", "Contact"])}
<section class="section hero"><div class="container grid cols-2"><div><h1>Strategy, design and engineering under one roof.</h1><p class="lead">We partner with ambitious companies to build products and brands that grow.</p><div class="actions"><a class="btn" href="#contact">Book a call</a></div></div><div>${img("Team at work", "#22c55e", "#0f766e").replace("<img", '<img class="rounded"')}</div></div></section>
<section class="section center stats" id="results"><div class="container grid cols-3"><div><b>120+</b>projects shipped</div><div><b>12</b>countries served</div><div><b>98%</b>client satisfaction</div></div></section>
<section class="section soft" id="services"><div class="container"><h2 class="center">What we do</h2><div class="grid cols-3" style="margin-top:40px">${cards([["Brand identity", "Logos, guidelines and visual language."], ["Web and apps", "Fast, accessible, maintainable software."], ["Growth", "Content, search and campaigns that perform."]])}</div></div></section>
<section class="section center" id="contact"><div class="container"><h2>Let's build something great</h2><p class="lead muted">hello@northwind.example · +1 000 000 0000</p></div></section>
<footer>© 2026 Northwind Studio</footer>`,
    ),
  },
  {
    id: "shop",
    name: "Online shop",
    desc: "Product grid with prices and a promo banner",
    html: page(
      "Clay & Co. | Handmade ceramics",
      `:root{--accent:#be123c}.price{font-weight:800;font-size:20px}.banner{background:linear-gradient(120deg,rgba(244,63,94,.1),rgba(245,158,11,.18))}`,
      `${nav("Clay &amp; Co.", ["Shop", "Story", "Contact"])}
<section class="section banner"><div class="container grid cols-2"><div><span class="eyebrow">Autumn collection</span><h1>Handmade pieces for everyday tables</h1><div class="actions"><a class="btn" href="#shop">Shop now</a></div></div><div>${img("New collection", "#fda4af", "#fbbf24").replace("<img", '<img class="rounded"')}</div></div></section>
<section class="section" id="shop"><div class="container"><h2>Best sellers</h2><div class="grid cols-4">${(
        [
          ["Morning mug", "$18", "#fca5a5", "#9f1239"],
          ["Serving bowl", "$42", "#93c5fd", "#1e3a8a"],
          ["Tall vase", "$56", "#86efac", "#14532d"],
          ["Dinner plate", "$24", "#fcd34d", "#92400e"],
        ] as const
      )
        .map(([n, p, a, b]) => `<div class="card">${img(n, a, b, 420, 420)}<h3>${n}</h3><p class="price">${p}</p><a class="btn ghost" href="mailto:shop@example.com?subject=${encodeURIComponent(n)}">Order</a></div>`)
        .join("")}</div></div></section>
<section class="section soft center" id="story"><div class="container"><h2>Our story</h2><p class="lead muted">Every piece is shaped, glazed and fired in our small workshop.</p></div></section>
<footer id="contact">© 2026 Clay &amp; Co. · shop@example.com</footer>`,
    ),
  },
  {
    id: "event",
    name: "Event",
    desc: "Date, schedule, speakers and registration",
    html: page(
      "Future Days 2026",
      `:root{--accent:#7c3aed}.hero{background:linear-gradient(135deg,#1e1b4b,#6d28d9 60%,#db2777);color:#fff}
.slot{display:grid;grid-template-columns:90px 1fr;gap:16px;padding:16px 0;border-bottom:1px solid #e5e7eb}.slot time{font-weight:800;color:var(--accent)}
.face{width:120px;border-radius:50%;margin:0 auto 12px}`,
      `${nav("Future Days", ["Schedule", "Speakers", "Register"])}
<section class="section hero center"><div class="container"><p class="lead">14 March 2026 · Yerevan</p><h1>One day of ideas for people who build things</h1><div class="actions"><a class="btn" href="#register">Get your ticket</a></div></div></section>
<section class="section" id="schedule"><div class="container" style="max-width:720px"><h2>Schedule</h2><div class="slot"><time>10:00</time><div><b>Doors open</b><br><span class="muted">Coffee and registration</span></div></div><div class="slot"><time>11:00</time><div><b>Opening talk</b><br><span class="muted">Where our tools are going</span></div></div><div class="slot"><time>14:00</time><div><b>Workshops</b><br><span class="muted">Small groups, hands on</span></div></div></div></section>
<section class="section soft center" id="speakers"><div class="container"><h2>Speakers</h2><div class="grid cols-3">${(
        [
          ["Anna Petrosyan", "Design lead", "#a78bfa", "#db2777"],
          ["David Cole", "Engineer", "#38bdf8", "#4f46e5"],
          ["Mira Sato", "Founder", "#fb923c", "#e11d48"],
        ] as const
      )
        .map(([n, r, a, b]) => `<div><img class="face" alt="${n}" src="${art(a, b, 240, 240)}"><h3>${n}</h3><p class="muted">${r}</p></div>`)
        .join("")}</div></div></section>
<section class="section center" id="register"><div class="container"><h2>Save your seat</h2><div class="actions"><a class="btn" href="mailto:tickets@example.com">Register by email</a></div></div></section>
<footer>© 2026 Future Days</footer>`,
    ),
  },
  {
    id: "resume",
    name: "Résumé / CV",
    desc: "One page with experience, skills and contacts",
    html: page(
      "Narek Hakobyan | CV",
      `:root{--accent:#0f766e}body{background:#f1f5f9}.sheet{max-width:820px;margin:32px auto;background:#fff;padding:clamp(24px,5vw,56px);border-radius:14px;box-shadow:0 10px 40px rgba(15,23,42,.1)}
.sheet h1{font-size:40px;margin-bottom:4px}.sheet h2{font-size:15px;text-transform:uppercase;letter-spacing:.1em;color:var(--accent);border-bottom:2px solid var(--accent);padding-bottom:6px;margin-top:32px}.job{margin-bottom:18px}.job b{font-size:17px}.chips{display:flex;flex-wrap:wrap;gap:8px}.chips span{padding:4px 12px;border-radius:999px;background:#f0fdfa;border:1px solid #99f6e4;font-size:14px}`,
      `<main class="sheet"><h1>Narek Hakobyan</h1><p class="muted">Software engineer · Yerevan · narek@example.com</p><h2>Profile</h2><p>I build fast, friendly web applications and enjoy turning unclear problems into simple ones.</p><h2>Experience</h2><div class="job"><b>Senior developer, Company</b><br><span class="muted">2023 – today</span><p>Led the rebuild of the customer portal.</p></div><div class="job"><b>Developer, Studio</b><br><span class="muted">2020 – 2023</span><p>Shipped websites and mobile apps for twenty clients.</p></div><h2>Skills</h2><div class="chips"><span>TypeScript</span><span>React</span><span>Node.js</span><span>SQL</span><span>Design systems</span></div><h2>Education</h2><p><b>Yerevan State University</b><br><span class="muted">Computer science, 2020</span></p></main>`,
    ),
  },
  {
    id: "links",
    name: "Link in bio",
    desc: "Photo, short bio and your links",
    html: page(
      "@yourname",
      `:root{--accent:#111827}body{min-height:100vh;display:grid;place-items:center;text-align:center;background:linear-gradient(160deg,#fde68a,#f9a8d4 50%,#a5b4fc)}
.me{width:min(420px,100%);padding:32px 24px}.me img{width:112px;border-radius:50%;margin:0 auto 16px;border:4px solid #fff}.me h1{font-size:28px}.me .btn{display:block;margin-bottom:12px;border-radius:999px}`,
      `<main class="me"><img alt="Photo" src="${art("#6366f1", "#ec4899", 240, 240)}"><h1>@yourname</h1><p class="muted">Photographer, traveller, tea person.</p><a class="btn" href="#">My portfolio</a><a class="btn" href="#">Instagram</a><a class="btn" href="#">YouTube</a><a class="btn" href="mailto:hello@example.com">Email me</a></main>`,
    ),
  },
  {
    id: "invite",
    name: "Invitation",
    desc: "Wedding or party invitation with date and place",
    html: page(
      "You're invited",
      `:root{--accent:#9f1239}body{min-height:100vh;display:grid;place-items:center;text-align:center;background:#fdf2f8;font-family:Georgia,"Times New Roman",serif;padding:24px}
.invite{max-width:600px;background:#fff;padding:clamp(32px,6vw,64px);border:1px solid #fbcfe8;outline:8px solid #fff;box-shadow:0 20px 60px rgba(157,23,77,.15)}.names{font-style:italic;color:var(--accent)}.when{border-top:1px solid #fbcfe8;border-bottom:1px solid #fbcfe8;padding:16px 0;margin:28px 0;letter-spacing:.12em;text-transform:uppercase;font-size:14px}`,
      `<main class="invite"><p class="eyebrow">You are invited</p><h1 class="names">Ani &amp; Aram</h1><p>would love to celebrate their wedding with you</p><p class="when">Saturday, 20 June 2026 · 17:00</p><p><b>Garden Hall</b><br>Yerevan, Armenia</p><div class="actions" style="justify-content:center"><a class="btn" href="mailto:rsvp@example.com">RSVP</a></div></main>`,
    ),
  },
  {
    id: "blog",
    name: "Blog / article",
    desc: "Clean reading layout with header and posts",
    html: page(
      "The Notebook | Blog",
      `:root{--accent:#4f46e5}.wrap{max-width:740px;margin:0 auto;padding:56px 24px}.wrap p{font-size:19px}.wrap img{border-radius:16px;margin:24px 0;width:100%}
blockquote{border-left:4px solid var(--accent);margin:24px 0;padding:4px 20px;font-style:italic;opacity:.85}.post{padding:22px 0;border-top:1px solid #e5e7eb}`,
      `${nav("The Notebook", ["Home", "Posts", "About"])}
<article class="wrap"><h1>Writing things down changes how you think</h1><p class="muted">7 December 2026 · 4 min read</p>${img("Cover", "#c7d2fe", "#6366f1", 1200, 600)}<p>Start with a single paragraph. Say what you mean in plain words, then edit until each sentence earns its place.</p><blockquote>Clarity is a kindness to your reader.</blockquote><p>Click any text in the editor to change it, or add blocks from the Insert panel.</p><h2 id="posts">More posts</h2><div class="post"><h3>How I plan a week</h3><p class="muted">A simple routine that survives busy schedules.</p></div><div class="post"><h3>Tools I actually use</h3><p class="muted">Short list, long-term favourites.</p></div></article>
<footer>© 2026 The Notebook</footer>`,
    ),
  },
  {
    id: "soon",
    name: "Coming soon",
    desc: "One-screen announcement with sign-up button",
    html: page(
      "Coming soon",
      `:root{--accent:#f472b6}body{min-height:100vh;display:grid;place-items:center;text-align:center;color:#fff;background:linear-gradient(135deg,#312e81,#be185d)}`,
      `<main class="container"><h1>Something new is coming</h1><p class="lead" style="margin:0 auto">We're working on it. Leave your email and be the first to know.</p><div class="actions" style="justify-content:center"><a class="btn" href="mailto:hello@example.com">Notify me</a></div></main>`,
    ),
  },
  {
    id: "blank",
    name: "Blank page",
    desc: "Empty canvas",
    html: page("Untitled page", `:root{--accent:#4f46e5}.page{padding-top:48px;padding-bottom:48px}`, `<main class="container page"><h1>Untitled page</h1><p>Start building: add blocks from the Insert panel.</p></main>`),
  },
];

const CLASSIC_CATEGORY: Record<string, TemplateCategory> = {
  saas: "Business", agency: "Business", shop: "Business", restaurant: "Business", event: "Business",
  portfolio: "Personal", resume: "Personal", links: "Personal", invite: "Personal", blog: "Personal", soon: "Personal", blank: "Personal",
};

/** 3D designs first, then the other styles and business pages, then the original starters; the blank page is last. */
export const SITE_TEMPLATES: SiteTemplate[] = [
  ...TEMPLATES_3D,
  ...TEMPLATES_STYLE,
  ...TEMPLATES_BIZ,
  ...CLASSIC.filter((t) => t.id !== "blank").map((t) => ({ ...t, category: CLASSIC_CATEGORY[t.id] ?? "Business" })),
  ...CLASSIC.filter((t) => t.id === "blank").map((t) => ({ ...t, category: "Personal" as const })),
];


export interface Block {
  id: string;
  name: string;
  group: "Layout" | "Content" | "Sections" | "Effects";
  html: string;
  /** Needs the 3D model renderer added to the page. */
  needs?: "gl";
}

// Blocks carry their own styles so they look right on any page; --accent follows the page theme.
const ACCENT = "var(--accent,#4f46e5)";
const BUTTON = `display:inline-block;padding:13px 26px;border-radius:12px;background:${ACCENT};color:#fff;text-decoration:none;font-weight:600`;
const BOX = "padding:26px;border-radius:16px;background:#fff;color:#1f2937;box-shadow:0 8px 30px rgba(15,23,42,.09)";
const AUTO = (min: number) => `display:grid;grid-template-columns:repeat(auto-fit,minmax(${min}px,1fr));gap:24px;max-width:1060px;margin:0 auto`;
const H2 = `style="text-align:center;font-size:34px;margin:0 0 32px"`;

export const BLOCKS: Block[] = [
  { id: "heading", name: "Heading", group: "Content", html: `<h2>New heading</h2>` },
  { id: "text", name: "Paragraph", group: "Content", html: `<p>Write something here. Click the text again to edit it.</p>` },
  { id: "button", name: "Button", group: "Content", html: `<a href="#" style="${BUTTON}">Button</a>` },
  { id: "image", name: "Image", group: "Content", html: `<img alt="Image" style="max-width:100%;height:auto;border-radius:14px;display:block" src="${art("#c7d2fe", "#818cf8")}">` },
  { id: "list", name: "List", group: "Content", html: `<ul><li>First item</li><li>Second item</li><li>Third item</li></ul>` },
  { id: "quote", name: "Quote", group: "Content", html: `<blockquote style="border-left:4px solid ${ACCENT};margin:16px 0;padding:4px 20px;font-style:italic">A memorable quote goes here.</blockquote>` },
  { id: "table", name: "Table", group: "Content", html: `<table style="width:100%;border-collapse:collapse"><tbody>${["Name,Plan,Price", "Basic,Monthly,$9", "Pro,Monthly,$29"].map((r, i) => `<tr>${r.split(",").map((c) => `<${i ? "td" : "th"} style="border:1px solid #e5e7eb;padding:10px 14px;text-align:left">${c}</${i ? "td" : "th"}>`).join("")}</tr>`).join("")}</tbody></table>` },
  { id: "divider", name: "Divider", group: "Layout", html: `<hr style="border:0;border-top:1px solid #e5e7eb;margin:32px 0">` },
  { id: "spacer", name: "Spacer", group: "Layout", html: `<div style="height:48px"></div>` },
  { id: "container", name: "Container", group: "Layout", html: `<div style="max-width:900px;margin:0 auto;padding:32px 24px"><p>Drop blocks next to this text.</p></div>` },
  { id: "cols2", name: "2 columns", group: "Layout", html: `<div style="${AUTO(260)};padding:24px"><div><h3>Column one</h3><p>Content goes here.</p></div><div><h3>Column two</h3><p>Content goes here.</p></div></div>` },
  { id: "cols3", name: "3 columns", group: "Layout", html: `<div style="${AUTO(220)};padding:24px"><div><h3>One</h3><p>Content.</p></div><div><h3>Two</h3><p>Content.</p></div><div><h3>Three</h3><p>Content.</p></div></div>` },
  { id: "card", name: "Card", group: "Layout", html: `<div style="${BOX};max-width:360px"><h3 style="margin-top:0">Card title</h3><p>Short description for this card.</p></div>` },
  { id: "navbar", name: "Navigation bar", group: "Sections", html: `<header style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:16px 32px;border-bottom:1px solid #eee"><strong style="font-size:20px">Brand</strong><nav style="display:flex;gap:24px"><a href="#">Home</a><a href="#">About</a><a href="#">Contact</a></nav></header>` },
  { id: "hero", name: "Hero", group: "Sections", html: `<section style="padding:96px 24px;text-align:center;background:linear-gradient(135deg,rgba(99,102,241,.1),rgba(236,72,153,.1))"><h1 style="font-size:clamp(34px,6vw,56px);margin:0 0 16px;line-height:1.1">A headline that grabs attention</h1><p style="font-size:20px;max-width:620px;margin:0 auto 28px">A short supporting sentence that explains the value.</p><a href="#" style="${BUTTON}">Get started</a></section>` },
  { id: "split", name: "Image and text", group: "Sections", html: `<section style="padding:64px 24px"><div style="${AUTO(300)};align-items:center"><img alt="Illustration" style="width:100%;border-radius:18px" src="${art("#a7f3d0", "#0ea5e9")}"><div><h2 style="margin-top:0">Show, then tell</h2><p>Put a picture beside the point it explains.</p><a href="#" style="${BUTTON}">Learn more</a></div></div></section>` },
  { id: "features", name: "Features", group: "Sections", html: `<section style="padding:64px 24px"><h2 ${H2}>Features</h2><div style="${AUTO(240)}"><div style="${BOX}"><h3>Fast</h3><p>Describe the benefit.</p></div><div style="${BOX}"><h3>Secure</h3><p>Describe the benefit.</p></div><div style="${BOX}"><h3>Scalable</h3><p>Describe the benefit.</p></div></div></section>` },
  { id: "stats", name: "Numbers", group: "Sections", html: `<section style="padding:56px 24px;text-align:center"><div style="${AUTO(180)}">${["10k|happy users", "99.9%|uptime", "24/7|support"].map((x) => `<div><div style="font-size:46px;font-weight:800;color:${ACCENT}">${x.split("|")[0]}</div><p>${x.split("|")[1]}</p></div>`).join("")}</div></section>` },
  { id: "steps", name: "Steps", group: "Sections", html: `<section style="padding:64px 24px"><h2 ${H2}>How it works</h2><div style="${AUTO(240)}">${["Sign up|Create your account in a minute.", "Set up|Add your details and preferences.", "Launch|Share it with the world."].map((x, i) => `<div style="text-align:center"><div style="width:48px;height:48px;border-radius:50%;background:${ACCENT};color:#fff;display:grid;place-items:center;font-weight:800;margin:0 auto 12px">${i + 1}</div><h3>${x.split("|")[0]}</h3><p>${x.split("|")[1]}</p></div>`).join("")}</div></section>` },
  { id: "gallery", name: "Gallery", group: "Sections", html: `<section style="padding:56px 24px"><div style="${AUTO(220)}">${[["#fda4af", "#be123c"], ["#93c5fd", "#1d4ed8"], ["#86efac", "#15803d"], ["#fcd34d", "#b45309"], ["#c4b5fd", "#6d28d9"], ["#67e8f9", "#0e7490"]].map(([a, b], i) => `<img alt="Photo ${i + 1}" style="width:100%;border-radius:14px" src="${art(a!, b!, 480, 360)}">`).join("")}</div></section>` },
  { id: "team", name: "Team", group: "Sections", html: `<section style="padding:64px 24px;text-align:center"><h2 ${H2}>Our team</h2><div style="${AUTO(200)}">${["Anna|Design|#f9a8d4|#9d174d", "David|Engineering|#a5b4fc|#3730a3", "Mira|Marketing|#fdba74|#9a3412"].map((x) => { const [n, r, a, b] = x.split("|"); return `<div><img alt="${n}" style="width:120px;border-radius:50%;margin:0 auto 12px;display:block" src="${art(a!, b!, 240, 240)}"><h3>${n}</h3><p>${r}</p></div>`; }).join("")}</div></section>` },
  { id: "pricing", name: "Pricing", group: "Sections", html: `<section style="padding:64px 24px;background:#f9fafb;color:#1f2937;text-align:center"><h2 ${H2}>Pricing</h2><div style="${AUTO(220)};max-width:900px"><div style="${BOX}"><h3>Basic</h3><p style="font-size:36px;font-weight:800;margin:8px 0">$9</p><p>Per month</p></div><div style="${BOX};outline:3px solid ${ACCENT}"><h3>Pro</h3><p style="font-size:36px;font-weight:800;margin:8px 0">$29</p><p>Per month</p></div></div></section>` },
  { id: "testimonial", name: "Testimonial", group: "Sections", html: `<section style="padding:64px 24px;text-align:center;max-width:720px;margin:0 auto"><p style="font-size:24px;font-style:italic">“This changed how our team works. Highly recommended.”</p><p style="font-weight:700">Happy Customer, Company</p></section>` },
  { id: "faq", name: "Questions and answers", group: "Sections", html: `<section style="padding:64px 24px;max-width:720px;margin:0 auto"><h2 ${H2}>Questions</h2>${["How long does it take?|Most people finish in an afternoon.", "Can I change it later?|Yes, any time."].map((x) => `<details style="${BOX};margin-bottom:12px"><summary style="font-weight:700;cursor:pointer">${x.split("|")[0]}</summary><p>${x.split("|")[1]}</p></details>`).join("")}</section>` },
  { id: "cta", name: "Call to action", group: "Sections", html: `<section style="padding:72px 24px;text-align:center;background:#111827;color:#fff"><h2 style="font-size:34px;margin:0 0 20px">Ready to begin?</h2><a href="#" style="${BUTTON}">Contact us</a></section>` },
  { id: "form", name: "Contact form", group: "Sections", html: `<section style="padding:56px 24px;max-width:520px;margin:0 auto"><h2 style="margin-top:0">Contact us</h2><form onsubmit="return false" style="display:grid;gap:12px"><input placeholder="Your name" style="padding:12px;border:1px solid #d1d5db;border-radius:8px"><input type="email" placeholder="Email" style="padding:12px;border:1px solid #d1d5db;border-radius:8px"><textarea rows="4" placeholder="Message" style="padding:12px;border:1px solid #d1d5db;border-radius:8px"></textarea><button type="submit" style="padding:12px;border:0;border-radius:8px;background:${ACCENT};color:#fff;font-weight:600">Send</button></form><p style="font-size:12px;opacity:.7">This form is a visual placeholder. Connect it to your own backend or form service.</p></section>` },
  { id: "video", name: "Video placeholder", group: "Content", html: `<div style="aspect-ratio:16/9;max-width:860px;margin:24px auto;border-radius:20px;background:linear-gradient(135deg,#111827,#4338ca);display:grid;place-items:center;color:#fff;font-size:56px;box-shadow:0 24px 60px -20px rgba(67,56,202,.6)">▶</div>` },
  { id: "badge", name: "Badge", group: "Content", html: `<span style="display:inline-block;padding:6px 14px;border-radius:999px;background:${ACCENT};color:#fff;font-size:13px;font-weight:700;letter-spacing:.04em">New</span>` },
  { id: "logos", name: "Logo row", group: "Sections", html: `<section style="padding:40px 24px;text-align:center"><p style="opacity:.6;font-size:13px;letter-spacing:.14em;text-transform:uppercase">Trusted by teams at</p><div style="display:flex;flex-wrap:wrap;gap:16px 44px;justify-content:center;opacity:.6;font-weight:800;font-size:20px"><span>Nordlight</span><span>Kiln</span><span>Vantage</span><span>Helix</span><span>Orbit</span></div></section>` },
  { id: "timeline", name: "Timeline", group: "Sections", html: `<section style="padding:56px 24px;max-width:720px;margin:0 auto"><h2 ${H2}>Timeline</h2><div style="border-left:3px solid ${ACCENT};padding-left:26px">${["2023|The idea|A sketch on a napkin.", "2024|First version|We shipped to 100 friends.", "2026|Today|Used by thousands every day."].map((x) => { const [y, t, d] = x.split("|"); return `<div style="margin-bottom:28px;position:relative"><span style="position:absolute;left:-36px;top:4px;width:15px;height:15px;border-radius:50%;background:${ACCENT}"></span><b style="color:${ACCENT}">${y}</b><h3 style="margin:2px 0">${t}</h3><p style="margin:0;opacity:.75">${d}</p></div>`; }).join("")}</div></section>` },
  { id: "gradtext", name: "Gradient heading", group: "Effects", html: `<h2 style="font-size:clamp(34px,6vw,68px);margin:0;background:linear-gradient(90deg,#6366f1,#ec4899);-webkit-background-clip:text;background-clip:text;color:transparent">A heading with a gradient</h2>` },
  { id: "model3d", name: "3D model", group: "Effects", needs: "gl", html: `<section style="padding:40px 24px;text-align:center"><style>${CSS3D}</style>${stage3d("knot", "#8b5cf6", "#f472b6", cubeCss("#8b5cf6", "#f472b6"))}</section>` },
  { id: "cube", name: "Spinning cube", group: "Effects", html: `<div style="display:grid;place-items:center;padding:64px 0;perspective:900px"><style>${CSS3D}</style>${cubeCss("#6366f1", "#ec4899", ["A", "B", "C", "D", "E", "F"], 130)}</div>` },
  { id: "tilt", name: "Tilt card", group: "Effects", html: `<div class="tilt" style="${BOX};max-width:340px"><style>${CSS3D}</style><h3 style="margin-top:0">Hover me</h3><p>This card tilts in 3D when the pointer moves over it.</p></div>` },
  { id: "flipcard", name: "Flip card", group: "Effects", html: `<div class="sft-flip" tabindex="0" style="perspective:1000px;width:min(300px,100%);height:200px"><style>.sft-flip>div{position:relative;width:100%;height:100%;transition:transform .7s;transform-style:preserve-3d}.sft-flip:hover>div,.sft-flip:focus>div{transform:rotateY(180deg)}.sft-flip b{position:absolute;inset:0;display:grid;place-items:center;border-radius:18px;backface-visibility:hidden;color:#fff;font-size:22px;padding:20px;text-align:center}</style><div><b style="background:linear-gradient(135deg,#6366f1,#8b5cf6)">Front side</b><b style="background:linear-gradient(135deg,#ec4899,#f97316);transform:rotateY(180deg)">Back side</b></div></div>` },
  { id: "glass", name: "Glass card", group: "Effects", html: `<div style="padding:40px;border-radius:26px;background:linear-gradient(135deg,#6366f1,#ec4899)"><div style="padding:26px;border-radius:20px;background:rgba(255,255,255,.16);border:1px solid rgba(255,255,255,.35);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:#fff;max-width:360px"><h3 style="margin-top:0">Frosted glass</h3><p style="margin:0">A translucent card that blurs what is behind it.</p></div></div>` },
  { id: "marquee", name: "Scrolling banner", group: "Effects", html: `<div style="overflow:hidden;background:#111827;color:#fff;padding:16px 0;font-weight:800;font-size:22px"><style>@keyframes sft-marquee{to{transform:translateX(-50%)}}@media(prefers-reduced-motion:reduce){.sft-marq{animation:none!important}}</style><div class="sft-marq" style="display:inline-block;white-space:nowrap;animation:sft-marquee 22s linear infinite">${"★ Fresh ideas ★ Fast delivery ★ Friendly team ".repeat(8)}</div></div>` },
  { id: "blobshape", name: "Floating shape", group: "Effects", html: `<div style="display:grid;place-items:center;padding:48px 0"><style>@keyframes sft-float{50%{transform:translateY(-16px)}}</style><div style="width:200px;height:200px;border-radius:58% 42% 55% 45%/48% 56% 44% 52%;background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.7),transparent 34%),linear-gradient(135deg,#6366f1,#ec4899);box-shadow:inset -16px -20px 40px rgba(0,0,0,.3),0 30px 60px -24px #6366f1;animation:sft-float 6s ease-in-out infinite"></div></div>` },
  { id: "footer", name: "Footer", group: "Sections", html: `<footer style="padding:32px 24px;text-align:center;border-top:1px solid #eee">© 2026 Your company. All rights reserved.</footer>` },
];
