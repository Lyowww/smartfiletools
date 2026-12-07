/** Starter website templates and drop-in blocks for the visual site builder. All self-contained (no network assets). */

const page = (title: string, css: string, body: string) =>
  `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>
*{box-sizing:border-box}
body{margin:0;font-family:Inter,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#1f2937;line-height:1.6;background:#fff}
img{max-width:100%}a{color:inherit}
.container{max-width:1080px;margin:0 auto;padding:0 24px}
.btn{display:inline-block;padding:12px 24px;border-radius:10px;background:var(--accent,#4f46e5);color:#fff;text-decoration:none;font-weight:600}
.btn.ghost{background:transparent;color:inherit;border:2px solid currentColor}
.grid{display:grid;gap:24px}.cols-3{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.card{padding:28px;border-radius:16px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.08)}
${css}
</style>
</head>
<body>
${body}
</body>
</html>
`;

const nav = (brand: string, links: string[]) => `<header class="nav"><div class="container nav-in"><strong class="brand">${brand}</strong><nav>${links.map((l) => `<a href="#${l.toLowerCase().replace(/\s+/g, "-")}">${l}</a>`).join("")}</nav></div></header>`;
const NAV_CSS = `.nav{position:sticky;top:0;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);border-bottom:1px solid #eee;z-index:5}.nav-in{display:flex;align-items:center;justify-content:space-between;height:64px}.nav nav a{margin-left:24px;text-decoration:none;font-weight:500}.brand{font-size:20px}`;

export interface SiteTemplate {
  id: string;
  name: string;
  desc: string;
  html: string;
}

export const SITE_TEMPLATES: SiteTemplate[] = [
  {
    id: "saas",
    name: "SaaS landing",
    desc: "Hero, features, pricing and call to action",
    html: page(
      "Launchpad — ship faster",
      `:root{--accent:#4f46e5}${NAV_CSS}
.hero{padding:96px 0;text-align:center;background:linear-gradient(135deg,#eef2ff,#fdf2f8)}.hero h1{font-size:56px;line-height:1.1;margin:0 0 16px}.hero p{font-size:20px;color:#4b5563;max-width:620px;margin:0 auto 32px}
section.block{padding:80px 0}section.block h2{font-size:36px;text-align:center;margin:0 0 40px}
.price{text-align:center}.price .amt{font-size:44px;font-weight:800;margin:12px 0}.price.hot{outline:3px solid var(--accent)}
.cta{background:#111827;color:#fff;text-align:center;padding:80px 0}.cta h2{margin:0 0 20px;font-size:36px}
footer{padding:32px 0;text-align:center;color:#6b7280;font-size:14px}`,
      `${nav("Launchpad", ["Features", "Pricing", "Contact"])}
<section class="hero"><div class="container"><h1>Build and ship products your customers love</h1><p>One simple platform to plan, design and launch. Start free, upgrade when you grow.</p><a class="btn" href="#pricing">Get started</a> <a class="btn ghost" href="#features">Learn more</a></div></section>
<section class="block" id="features"><div class="container"><h2>Everything you need</h2><div class="grid cols-3"><div class="card"><h3>⚡ Fast</h3><p>Lightning-quick workflows that keep your team moving.</p></div><div class="card"><h3>🔒 Secure</h3><p>Privacy and security built in from day one.</p></div><div class="card"><h3>📈 Insightful</h3><p>Clear analytics to guide every decision you make.</p></div></div></div></section>
<section class="block" id="pricing" style="background:#f9fafb"><div class="container"><h2>Simple pricing</h2><div class="grid cols-3"><div class="card price"><h3>Starter</h3><div class="amt">$0</div><p>For individuals</p><a class="btn ghost" href="#contact">Choose</a></div><div class="card price hot"><h3>Pro</h3><div class="amt">$19</div><p>For growing teams</p><a class="btn" href="#contact">Choose</a></div><div class="card price"><h3>Business</h3><div class="amt">$49</div><p>For companies</p><a class="btn ghost" href="#contact">Choose</a></div></div></div></section>
<section class="cta" id="contact"><div class="container"><h2>Ready to get started?</h2><a class="btn" href="mailto:hello@example.com">Contact us</a></div></section>
<footer><div class="container">© 2026 Launchpad. All rights reserved.</div></footer>`,
    ),
  },
  {
    id: "portfolio",
    name: "Portfolio",
    desc: "Personal intro, project cards and contact",
    html: page(
      "Alex Morgan — Designer",
      `:root{--accent:#0ea5e9}${NAV_CSS}
.hero{padding:110px 0 70px}.hero .tag{color:var(--accent);font-weight:700;letter-spacing:.1em;text-transform:uppercase;font-size:13px}.hero h1{font-size:60px;margin:8px 0 16px;line-height:1.05}.hero p{font-size:20px;color:#4b5563;max-width:560px}
.work{padding:40px 0 80px}.work h2{font-size:32px}.thumb{height:180px;border-radius:12px;margin-bottom:16px}
.about{background:#0f172a;color:#e2e8f0;padding:80px 0}.about h2{margin-top:0}
footer{padding:40px 0;text-align:center;color:#6b7280}`,
      `${nav("Alex Morgan", ["Work", "About", "Contact"])}
<section class="hero"><div class="container"><span class="tag">Product designer</span><h1>I design clear, friendly digital products.</h1><p>Based in Yerevan. I help startups turn ideas into interfaces people enjoy using.</p><p><a class="btn" href="#contact">Say hello</a></p></div></section>
<section class="work" id="work"><div class="container"><h2>Selected work</h2><div class="grid cols-3"><div class="card"><div class="thumb" style="background:linear-gradient(135deg,#38bdf8,#818cf8)"></div><h3>Banking app</h3><p>Mobile redesign with 30% more sign-ups.</p></div><div class="card"><div class="thumb" style="background:linear-gradient(135deg,#fb7185,#f59e0b)"></div><h3>Travel booking</h3><p>End-to-end booking flow and design system.</p></div><div class="card"><div class="thumb" style="background:linear-gradient(135deg,#34d399,#0ea5e9)"></div><h3>Health tracker</h3><p>Dashboard and data visualisation.</p></div></div></div></section>
<section class="about" id="about"><div class="container"><h2>About me</h2><p>Ten years of experience across research, UX and visual design. I love simple solutions and good coffee.</p></div></section>
<footer id="contact"><div class="container"><p>Let's talk: <a href="mailto:hello@example.com">hello@example.com</a></p></div></footer>`,
    ),
  },
  {
    id: "restaurant",
    name: "Restaurant",
    desc: "Menu, opening hours and reservation call to action",
    html: page(
      "Olive & Fire — Restaurant",
      `:root{--accent:#b45309}body{font-family:Georgia,"Times New Roman",serif;background:#fffbeb}${NAV_CSS}.nav{background:rgba(255,251,235,.95)}
.hero{min-height:480px;display:grid;place-items:center;text-align:center;color:#fff;background:linear-gradient(rgba(60,30,0,.55),rgba(60,30,0,.55)),linear-gradient(135deg,#b45309,#7c2d12)}.hero h1{font-size:64px;margin:0}.hero p{font-size:22px;margin:12px 0 28px}
.menu{padding:80px 0}.menu h2{text-align:center;font-size:40px;margin:0 0 40px}.item{display:flex;justify-content:space-between;gap:16px;border-bottom:1px dashed #d6c7a1;padding:14px 0}.item b{font-size:18px}.item span{color:#78350f;font-weight:700}
.info{background:#78350f;color:#fef3c7;padding:60px 0;text-align:center}footer{padding:24px;text-align:center;color:#78716c}`,
      `${nav("Olive & Fire", ["Menu", "Hours", "Reserve"])}
<section class="hero"><div><h1>Olive &amp; Fire</h1><p>Wood-fired cooking, seasonal ingredients</p><a class="btn" href="#reserve">Reserve a table</a></div></section>
<section class="menu" id="menu"><div class="container" style="max-width:720px"><h2>Menu</h2><div class="item"><div><b>Margherita</b><br>Tomato, mozzarella, basil</div><span>$12</span></div><div class="item"><div><b>Grilled lamb</b><br>Herb crust, roasted vegetables</div><span>$24</span></div><div class="item"><div><b>Burrata salad</b><br>Heirloom tomato, olive oil</div><span>$14</span></div><div class="item"><div><b>Tiramisu</b><br>House recipe</div><span>$8</span></div></div></section>
<section class="info" id="hours"><div class="container"><h2>Opening hours</h2><p>Mon–Fri 12:00–23:00 · Sat–Sun 11:00–00:00</p><p id="reserve">Call <strong>+374 00 000 000</strong> to reserve</p></div></section>
<footer>© 2026 Olive &amp; Fire</footer>`,
    ),
  },
  {
    id: "agency",
    name: "Business / agency",
    desc: "Services, numbers and contact section",
    html: page(
      "Northwind Studio",
      `:root{--accent:#16a34a}${NAV_CSS}
.hero{padding:100px 0;background:#052e16;color:#fff}.hero h1{font-size:52px;margin:0 0 16px;max-width:720px;line-height:1.1}.hero p{font-size:20px;max-width:560px;color:#bbf7d0;margin-bottom:28px}
.stats{padding:56px 0;text-align:center}.stats b{display:block;font-size:44px;color:var(--accent)}
.services{padding:40px 0 80px}.services h2{font-size:34px;text-align:center;margin-bottom:36px}
.contact{background:#f0fdf4;padding:70px 0;text-align:center}footer{text-align:center;padding:28px;color:#6b7280}`,
      `${nav("Northwind", ["Services", "Results", "Contact"])}
<section class="hero"><div class="container"><h1>Strategy, design and engineering under one roof.</h1><p>We partner with ambitious companies to build products and brands that grow.</p><a class="btn" href="#contact">Book a call</a></div></section>
<section class="stats" id="results"><div class="container grid cols-3"><div><b>120+</b>projects shipped</div><div><b>12</b>countries served</div><div><b>98%</b>client satisfaction</div></div></section>
<section class="services" id="services"><div class="container"><h2>What we do</h2><div class="grid cols-3"><div class="card"><h3>Brand identity</h3><p>Logos, guidelines and visual language.</p></div><div class="card"><h3>Web &amp; apps</h3><p>Fast, accessible, maintainable software.</p></div><div class="card"><h3>Growth</h3><p>Content, SEO and campaigns that perform.</p></div></div></div></section>
<section class="contact" id="contact"><div class="container"><h2>Let's build something great</h2><p>hello@northwind.example · +1 000 000 0000</p></div></section>
<footer>© 2026 Northwind Studio</footer>`,
    ),
  },
  {
    id: "blog",
    name: "Blog / article",
    desc: "Clean reading layout with header and posts",
    html: page(
      "The Notebook — Blog",
      `${NAV_CSS}
.wrap{max-width:720px;margin:0 auto;padding:56px 24px}.wrap h1{font-size:44px;line-height:1.15;margin:0 0 8px}.meta{color:#6b7280;margin-bottom:32px}
.wrap p{font-size:19px}blockquote{border-left:4px solid #4f46e5;margin:24px 0;padding:4px 20px;color:#374151;font-style:italic}
.post{padding:20px 0;border-top:1px solid #eee}.post h3{margin:0}footer{text-align:center;padding:40px;color:#6b7280}`,
      `${nav("The Notebook", ["Home", "Archive", "About"])}
<article class="wrap"><h1>Writing things down changes how you think</h1><div class="meta">December 7, 2026 · 4 min read</div><p>Start with a single paragraph. Say what you mean in plain words, then edit until each sentence earns its place.</p><blockquote>Clarity is a kindness to your reader.</blockquote><p>Click any text in the editor to change it, or add blocks from the Insert panel to build your own layout.</p>
<h2>More posts</h2><div class="post"><h3>How I plan a week</h3><p>A simple routine that survives busy schedules.</p></div><div class="post"><h3>Tools I actually use</h3><p>Short list, long-term favourites.</p></div></article>
<footer>© 2026 The Notebook</footer>`,
    ),
  },
  {
    id: "soon",
    name: "Coming soon",
    desc: "One-screen announcement with sign-up button",
    html: page(
      "Coming soon",
      `body{min-height:100vh;display:grid;place-items:center;text-align:center;color:#fff;background:linear-gradient(135deg,#312e81,#be185d)}.box{padding:32px}.box h1{font-size:64px;margin:0 0 12px}.box p{font-size:20px;opacity:.85;margin-bottom:28px}.btn{background:#fff;color:#312e81}`,
      `<main class="box"><h1>Something new is coming</h1><p>We're working on it. Leave your email and be the first to know.</p><a class="btn" href="mailto:hello@example.com">Notify me</a></main>`,
    ),
  },
  {
    id: "blank",
    name: "Blank page",
    desc: "Empty canvas",
    html: page("Untitled page", `.container{padding-top:48px}`, `<main class="container"><h1>Untitled page</h1><p>Start building: add blocks from the Insert panel.</p></main>`),
  },
];

export interface Block {
  id: string;
  name: string;
  group: "Layout" | "Content" | "Sections";
  html: string;
}

export const BLOCKS: Block[] = [
  { id: "heading", name: "Heading", group: "Content", html: `<h2>New heading</h2>` },
  { id: "text", name: "Paragraph", group: "Content", html: `<p>Write something here. Double-click to edit this text.</p>` },
  { id: "button", name: "Button", group: "Content", html: `<a class="btn" href="#" style="display:inline-block;padding:12px 24px;border-radius:10px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600">Button</a>` },
  { id: "image", name: "Image", group: "Content", html: `<img alt="Image" width="480" height="270" style="max-width:100%;height:auto;border-radius:12px;background:#e5e7eb;display:block" src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='270'%3E%3Crect width='480' height='270' fill='%23e5e7eb'/%3E%3Ctext x='240' y='140' text-anchor='middle' font-family='sans-serif' font-size='20' fill='%236b7280'%3EReplace this image%3C/text%3E%3C/svg%3E">` },
  { id: "list", name: "List", group: "Content", html: `<ul><li>First item</li><li>Second item</li><li>Third item</li></ul>` },
  { id: "quote", name: "Quote", group: "Content", html: `<blockquote style="border-left:4px solid #4f46e5;margin:16px 0;padding:4px 20px;font-style:italic">A memorable quote goes here.</blockquote>` },
  { id: "divider", name: "Divider", group: "Layout", html: `<hr style="border:0;border-top:1px solid #e5e7eb;margin:32px 0">` },
  { id: "spacer", name: "Spacer", group: "Layout", html: `<div style="height:48px"></div>` },
  { id: "cols2", name: "2 columns", group: "Layout", html: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:24px;padding:24px 0"><div><h3>Column one</h3><p>Content goes here.</p></div><div><h3>Column two</h3><p>Content goes here.</p></div></div>` },
  { id: "cols3", name: "3 columns", group: "Layout", html: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px;padding:24px 0"><div><h3>One</h3><p>Content.</p></div><div><h3>Two</h3><p>Content.</p></div><div><h3>Three</h3><p>Content.</p></div></div>` },
  { id: "card", name: "Card", group: "Layout", html: `<div style="padding:28px;border-radius:16px;background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.1);max-width:360px"><h3 style="margin-top:0">Card title</h3><p>Short description for this card.</p></div>` },
  { id: "navbar", name: "Navigation bar", group: "Sections", html: `<header style="display:flex;align-items:center;justify-content:space-between;padding:16px 32px;border-bottom:1px solid #eee"><strong style="font-size:20px">Brand</strong><nav style="display:flex;gap:24px"><a href="#">Home</a><a href="#">About</a><a href="#">Contact</a></nav></header>` },
  { id: "hero", name: "Hero", group: "Sections", html: `<section style="padding:96px 24px;text-align:center;background:linear-gradient(135deg,#eef2ff,#fdf2f8)"><h1 style="font-size:52px;margin:0 0 16px;line-height:1.1">A headline that grabs attention</h1><p style="font-size:20px;color:#4b5563;max-width:620px;margin:0 auto 28px">A short supporting sentence that explains the value.</p><a href="#" style="display:inline-block;padding:12px 24px;border-radius:10px;background:#4f46e5;color:#fff;text-decoration:none;font-weight:600">Get started</a></section>` },
  { id: "features", name: "Features", group: "Sections", html: `<section style="padding:64px 24px"><h2 style="text-align:center;font-size:34px;margin:0 0 32px">Features</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px;max-width:1000px;margin:0 auto"><div style="padding:24px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.08)"><h3>⚡ Fast</h3><p>Describe the benefit.</p></div><div style="padding:24px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.08)"><h3>🔒 Secure</h3><p>Describe the benefit.</p></div><div style="padding:24px;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.08)"><h3>📈 Scalable</h3><p>Describe the benefit.</p></div></div></section>` },
  { id: "pricing", name: "Pricing", group: "Sections", html: `<section style="padding:64px 24px;background:#f9fafb;text-align:center"><h2 style="font-size:34px;margin:0 0 32px">Pricing</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:24px;max-width:900px;margin:0 auto"><div style="background:#fff;padding:28px;border-radius:14px"><h3>Basic</h3><p style="font-size:36px;font-weight:800;margin:8px 0">$9</p><p>Per month</p></div><div style="background:#fff;padding:28px;border-radius:14px;outline:3px solid #4f46e5"><h3>Pro</h3><p style="font-size:36px;font-weight:800;margin:8px 0">$29</p><p>Per month</p></div></div></section>` },
  { id: "testimonial", name: "Testimonial", group: "Sections", html: `<section style="padding:64px 24px;text-align:center;max-width:720px;margin:0 auto"><p style="font-size:24px;font-style:italic">“This changed how our team works. Highly recommended.”</p><p style="font-weight:700">— Happy Customer, Company</p></section>` },
  { id: "cta", name: "Call to action", group: "Sections", html: `<section style="padding:72px 24px;text-align:center;background:#111827;color:#fff"><h2 style="font-size:34px;margin:0 0 20px">Ready to begin?</h2><a href="#" style="display:inline-block;padding:12px 24px;border-radius:10px;background:#fff;color:#111827;text-decoration:none;font-weight:700">Contact us</a></section>` },
  { id: "form", name: "Contact form", group: "Sections", html: `<section style="padding:56px 24px;max-width:520px;margin:0 auto"><h2 style="margin-top:0">Contact us</h2><form onsubmit="return false" style="display:grid;gap:12px"><input placeholder="Your name" style="padding:12px;border:1px solid #d1d5db;border-radius:8px"><input type="email" placeholder="Email" style="padding:12px;border:1px solid #d1d5db;border-radius:8px"><textarea rows="4" placeholder="Message" style="padding:12px;border:1px solid #d1d5db;border-radius:8px"></textarea><button type="submit" style="padding:12px;border:0;border-radius:8px;background:#4f46e5;color:#fff;font-weight:600">Send</button></form><p style="font-size:12px;color:#6b7280">This form is a visual placeholder — connect it to your own backend or form service.</p></section>` },
  { id: "footer", name: "Footer", group: "Sections", html: `<footer style="padding:32px 24px;text-align:center;color:#6b7280;border-top:1px solid #eee">© 2026 Your company. All rights reserved.</footer>` },
];
