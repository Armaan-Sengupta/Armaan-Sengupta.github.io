// Builds a plain, crawlable page for every project at its own root path (pagePath in data.js), the redirects for
// every old address (the old Wix site's pages and the earlier /work/<id>/ pages), 404.html, sitemap.xml and the
// Cloudflare Bulk Redirect list, all from the same data the interactive site uses. The home page stays the
// interactive version; these pages exist so search engines and link previews see the actual content.
// It runs inside the build output folder; use tools/build.mjs, which copies the site there first.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { pathToFileURL } from 'url';

const ORIGIN = 'https://www.armaansengupta.ca';   // the host the old site was indexed under
const NAME = 'Armaan Sengupta';
const SAME_AS = [
  'https://github.com/Armaan-Sengupta',
  'https://www.linkedin.com/in/armaan--sengupta/',
  'https://x.com/SenguptaArmaan',
  'https://www.youtube.com/channel/UC0JpjMYjJV05mBJDoYKje1Q',
  'https://armaansengupta.com/'
];
const tmp = join(tmpdir(), `site-data-${process.pid}.mjs`);
copyFileSync('data.js', tmp);
const { chapters, cards, details, skills, pagePath } = await import(pathToFileURL(tmp).href);
const story = JSON.parse(readFileSync('story.json', 'utf8'));
const content = new Map(JSON.parse(readFileSync('content.json', 'utf8')).projects.map((p) => [p.id, p]));

// Hand-tuned titles (<= 62 chars) and complete descriptions (120-160 chars, no mid-sentence clipping) grounded
// strictly in data.js, content.json and story.json, aligned with Search Console query language.
const SEO = {
  platform: {
    title: '3RRS Stewart Platform Ball Balancer · Armaan Sengupta',
    desc: 'Ball-balancing 3RRS Stewart platform using a force-torque sensor for a 538 g steel ball, with topology-optimized plate, inverse kinematics and PID control.',
    teaser: '3RRS ball-balancing platform using a force-torque sensor, topology-optimized plate and PID control.'
  },
  airbrakes: {
    title: 'Rocket Airbrakes · Waterloo Rocketry · Armaan Sengupta',
    desc: 'Active drag rocket airbrakes for Waterloo Rocketry\'s Borealis: cam-slot mechanism, Ansys CFD model, STM32 FreeRTOS apogee control and 4-layer avionics PCB.',
    teaser: 'Active drag airbrakes for Borealis: cam-slot mechanism, Ansys CFD and STM32 apogee control.'
  },
  measurement: {
    title: 'Automated Measurement System · ESP32 · Armaan Sengupta',
    desc: 'Automated quality-assurance measurement station accurate to 0.3 mm using OpenCV orientation tracking, an ESP32 and a custom 2-wire VEX V5 protocol.',
    teaser: 'Tolerance-inspection rig accurate to 0.3 mm with OpenCV, ESP32 and a custom 2-wire protocol.'
  },
  neuralink: {
    title: 'Neuralink · Blindsight Implant Firmware · Armaan Sengupta',
    desc: 'Implant firmware internship at Neuralink: Rust and C stimulation firmware for thousands of electrodes and the app-to-ASIC stack for the Blindsight prosthesis.',
    teaser: 'Rust and C stimulation implant firmware and app-to-ASIC stack for Blindsight.'
  },
  tesla: {
    title: 'Tesla · Vehicle Lighting Firmware Intern · Armaan Sengupta',
    desc: 'Vehicle lighting firmware internship at Tesla Body Controls: exterior lighting bring-up on Semi, Cybercab ADC self-tests and Cybertruck headlamp fixes.',
    teaser: 'Exterior lighting bring-up on Tesla Semi, Cybercab ADC self-tests and Cybertruck fixes.'
  },
  ixana: {
    title: 'Ixana · Wi-R Wearable Video Firmware · Armaan Sengupta',
    desc: 'Embedded firmware internship at Ixana: bare-metal C++ video streaming from smart glasses to a smartwatch through the body over Wi-R silicon and MIPI-DSI.',
    teaser: 'Bare-metal C++ wearable video streaming through the body over Wi-R silicon and MIPI-DSI.'
  },
  magna: {
    title: 'Magna Stamping Die Crack Detection Project · Armaan Sengupta',
    desc: 'Magna R&D engineering project: real-time in-die crack detection for a hydraulic press using strain gauges, MQTT, PostgreSQL and a 500 Hz PLC buffer.',
    teaser: 'Real-time stamping die crack detection with strain gauges, MQTT, PostgreSQL and a 500 Hz PLC buffer.'
  },
  fyelabs: {
    title: 'FYELABS LiDAR Safety & Enclosure Project · Armaan Sengupta',
    desc: 'FYELABS robotics and embedded internship: garbage truck safety with C++ LiDAR dust filtering, LoRa HMI PCB and 100+ part enclosure design and build photos.',
    teaser: 'Garbage truck safety system with C++ LiDAR dust filtering, LoRa HMI PCB and 100+ part enclosure.'
  },
  trashminator: {
    title: 'The Trashminator · Aquatic Cleaning Robot · Armaan Sengupta',
    desc: 'Grade 12 technological design project: autonomous surface aquatic robot designed to collect floating trash and operate in swarms, built with Arduino.',
    teaser: 'Autonomous surface aquatic robot designed to collect floating trash and work in swarms.'
  },
  'radial-engine': {
    title: '6-Cylinder Radial Engine CAD Project · Armaan Sengupta',
    desc: 'Grade 11 CAD project: modelled 20+ parts from orthographic drawings in Inventor and Fusion 360 and assembled a working six-cylinder radial engine.',
    teaser: 'Grade 11 CAD assembly of 20+ parts into a working six-cylinder radial engine linkage.'
  },
  'clamping-hub': {
    title: 'Low-Profile Clamping Shaft Hub · Studica · Armaan Sengupta',
    desc: 'Designed and FEA-tested an ultra-low-profile split clamping shaft hub that grips without marring shafts, now sold commercially by Studica.',
    teaser: 'FEA-tested ultra-low-profile split clamping shaft hub sold commercially by Studica.'
  },
  ripl: {
    title: 'Contact Localization (RIPL) · MuJoCo & ROS 2 · Armaan Sengupta',
    desc: 'Robotics research at RIPL: built a MuJoCo to ROS 2 bridge for the Franka Emika Panda with external force injection to benchmark contact localization.',
    teaser: 'MuJoCo to ROS 2 bridge for the Franka Panda with force injection for contact localization.'
  },
  'beam-balancer': {
    title: 'Ball and Beam Balancer · PID Control · Armaan Sengupta',
    desc: '1-D ball-on-beam balancer built from four-bar linkage CAD to embedded C servo firmware, OpenCV ball tracking and PID control in two weeks.',
    teaser: '1-D ball balancer with four-bar linkage CAD, OpenCV tracking, PID control and C firmware.'
  },
  segway: {
    title: 'Segway Dynamics & Simulink Modelling · Armaan Sengupta',
    desc: 'Derived nonlinear equations of motion for a human transporter, linearized in MATLAB and Simulink, and cross-checked against acausal SimulationX.',
    teaser: 'Hand-derived equations of motion for a human transporter verified in Simulink and SimulationX.'
  },
  gantry: {
    title: 'Two-Axis Gantry STM32 Firmware · Armaan Sengupta',
    desc: 'STM32 embedded C firmware for a two-axis gantry with interrupt-driven endstops, homing, UART PC positioning and an ADC-characterized potentiometer.',
    teaser: 'STM32 C firmware for a two-axis gantry with interrupt endstops, homing and UART control.'
  },
  lidar: {
    title: 'LiDAR Point Cloud Processing · Python · Armaan Sengupta',
    desc: 'Python LiDAR point cloud pipeline using laspy, Open3D and NumPy for voxel downsampling, outlier removal, building extraction and furthest-pair search.',
    teaser: 'Python LiDAR pipeline for voxel downsampling, outlier filtering and furthest-pair search.'
  },
  ftc: {
    title: 'FTC 16397 & Competitive Robotics · Armaan Sengupta',
    desc: 'Competitive robotics across FTC 16397, FRC 3560 and VEX: solo Java robot software, PIDF control, TensorFlow vision and Asia Pacific Control Award.',
    teaser: 'Solo Java software, PIDF control and TensorFlow vision across FTC 16397, FRC 3560 and VEX.'
  },
  ri3d: {
    title: 'UW REACT FRC Robot in 3 Days · Armaan Sengupta',
    desc: 'Led UW REACT\'s 48-hour FRC Robot in 3 Days build, organizing the event and building a ring-launching reference robot with five people.',
    teaser: 'Organized and led UW REACT\'s 48-hour FRC ring-launching robot build with five people.'
  },
  'tank-tread': {
    title: 'Off-Road Tank Tread CAD Design · Armaan Sengupta',
    desc: 'Off-road tracked tank-tread drive concept designed in CAD for rough terrain as part of mechanical design work with Studica.',
    teaser: 'Off-road tracked drive concept designed in CAD for rough terrain with Studica.'
  },
  gooseminator: {
    title: 'The Gooseminator · Mechatronics Robot · Armaan Sengupta',
    desc: 'First-year University of Waterloo MTE 100 mechatronics team project: a robot that sweeps an area and sorts invasive vs protected bird eggs.',
    teaser: 'First-year MTE 100 robot that sweeps an area and sorts invasive vs protected bird eggs.'
  },
  'robotic-arm': {
    title: '3-DOF Robotic Arm · Rapid Prototype · Armaan Sengupta',
    desc: '3-degree-of-freedom robotic arm built in under 8 hours from a Tetrix kit to pick up oddly shaped bones and sort them into containers.',
    teaser: '3-DOF Tetrix robotic arm built in under 8 hours to pick and sort irregular objects.'
  }
};

// Direct factual relationships supported by repo content (precursor projects, shared orgs/domains)
const RELATED_HINTS = {
  platform: ['beam-balancer', 'segway', 'ripl'],
  'beam-balancer': ['platform', 'gantry', 'measurement'],
  airbrakes: ['platform', 'neuralink', 'tesla'],
  fyelabs: ['lidar', 'magna', 'ixana'],
  lidar: ['fyelabs', 'magna', 'ripl'],
  'clamping-hub': ['tank-tread', 'radial-engine', 'platform'],
  'tank-tread': ['clamping-hub', 'radial-engine', 'trashminator'],
  ftc: ['ri3d', 'gooseminator', 'robotic-arm'],
  ri3d: ['ftc', 'robotic-arm', 'gooseminator'],
  trashminator: ['radial-engine', 'gooseminator', 'robotic-arm'],
  'radial-engine': ['clamping-hub', 'trashminator', 'tank-tread'],
  gooseminator: ['robotic-arm', 'measurement', 'ftc'],
  'robotic-arm': ['gooseminator', 'ri3d', 'ftc']
};

// Reads pixel dimensions directly from local PNG, JPEG or WebP headers without external dependencies.
const dimCache = new Map();
function imgDims(src) {
  if (!src || /^https?:/.test(src)) return null;
  const rel = src.replace(/^\/+/, '');
  if (dimCache.has(rel)) return dimCache.get(rel);
  let res = null;
  if (existsSync(rel)) {
    const b = readFileSync(rel);
    if (b.length >= 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) {
      res = { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
    } else if (b.length >= 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = b.toString('ascii', 12, 16);
      if (chunk === 'VP8X') {
        res = { w: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), h: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) };
      } else if (chunk === 'VP8 ') {
        res = { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
      } else if (chunk === 'VP8L') {
        const bits = b.readUInt32LE(21);
        res = { w: (bits & 0x3fff) + 1, h: ((bits >> 14) & 0x3fff) + 1 };
      }
    } else if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
      let i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xff) break;
        const marker = b[i + 1];
        if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
          res = { h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
          break;
        }
        const len = b.readUInt16BE(i + 2);
        if (!len) break;
        i += 2 + len;
      }
    }
  }
  dimCache.set(rel, res);
  return res;
}

// A project's details as its popup on the home page shows them: data.js first, then the galleries and links
// gathered from the old site (content.json), without duplicates; the first video becomes the lead video.
function detailsFor(id) {
  const d = details[id] || {}, c = content.get(id) || {};
  const gallery = [...(d.gallery || []), ...(c.gallery || [])].filter((g, i, a) => a.findIndex((x) => x.src === g.src) === i);
  const links = [...(d.links || []), ...(c.links || []).map((l) => [l.label, l.href])].filter((l, i, a) => a.findIndex((x) => x[1] === l[1]) === i);
  const hero = d.hero || gallery.find((g) => g.type === 'youtube')?.src;
  // the old site's one-line summary stands in for a body only where there is no story to tell it already
  return { ...d, hero, body: d.body || (c.summary && !story[id] ? [c.summary] : []), gallery: gallery.filter((g) => !(g.type === 'youtube' && g.src === hero)), links };
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const abs = (src) => (/^https?:/.test(src) ? src : '/' + src.replace(/^\/+/, ''));
const full = (src) => (/^https?:/.test(src) ? src : ORIGIN + abs(src));
const clip = (s, n = 158) => { s = s.replace(/\s+/g, ' ').trim(); if (s.length <= n) return s; const c = s.slice(0, n - 1); return c.slice(0, c.lastIndexOf(' ')).replace(/[,;:·–-]$/, '') + '...'; };

// Pick a social preview image with a clean landscape aspect ratio when available (avoids extreme wide banners).
function pickOgImage(d, cd) {
  const images = (d.gallery || []).filter((g) => g.type === 'image').map((g) => g.src);
  const landscape = images.find((src) => {
    const dim = imgDims(src);
    if (!dim || dim.w < 600) return false;
    const ratio = dim.w / dim.h;
    return ratio >= 1.1 && ratio <= 2.2;
  });
  return landscape || images[0] || cd?.media?.img || (d.gallery || []).find((g) => g.poster)?.poster || 'media/og.png';
}

// Height of a project's live section, in viewport heights, mirroring how chapters.js lays it out (each pinned
// section is 1 + the sum of its views' scroll lengths). Written into the page so the text below does not jump
// when the section mounts.
const sectionVH = (views) => 1 + views.reduce((s, v) => s + (v.len ?? 0.5), 0);
function liveVH(id) {
  const ch = chapters.find((c) => c.id === id), m = cards.find((c) => c.id === id)?.media;
  if (ch?.seq) {
    const groups = [];
    ch.views.forEach((v) => { const g = groups[groups.length - 1]; if (g && v.el && g[0].el && g[0].el.tag === v.el.tag) g.push(v); else groups.push([v]); });
    return groups.reduce((s, g) => s + sectionVH(g), 0);
  }
  if (ch?.intro) return sectionVH(ch.views.slice(0, ch.intro)) + sectionVH(ch.views.slice(ch.intro));
  if (ch) return sectionVH(ch.views);
  if (m && (m.el || m.lottie || m.scrub || m.video)) return 1 + (m.progress ? 1.2 : 0.4);
  return 0;
}

// Build a skill set per project from data.js so related projects are derived from shared skills and domains.
const projectSkills = new Map();
for (const group of Object.values(skills)) {
  for (const [skill, ids] of Object.entries(group)) {
    for (const id of ids) {
      if (!projectSkills.has(id)) projectSkills.set(id, new Set());
      projectSkills.get(id).add(skill);
    }
  }
}

// one entry per id; a chapter wins over its grid card but borrows the card's blurb
const order = [...chapters.map((c) => c.id), ...cards.map((c) => c.id)].filter((id, i, a) => a.indexOf(id) === i);
const items = order.map((id) => {
  const ch = chapters.find((c) => c.id === id), cd = cards.find((c) => c.id === id), d = detailsFor(id), c = content.get(id) || {};
  const pro = ch?.flow === 'professional';
  const meta = ch ? (pro ? [ch.role, ch.org, ch.dates] : [ch.role, ch.dates]) : [cd.kicker, cd.date];
  const summary = cd?.blurb || d.body?.[0] || ch?.points?.join('. ') || '';
  const img = pickOgImage(d, cd);
  const seo = SEO[id] || {};
  return {
    id, title: ch?.title || cd.title, pro, meta: meta.filter(Boolean), points: ch?.points || [], summary,
    seoTitle: seo.title || `${ch?.title || cd.title} · ${NAME}`,
    seoDesc: seo.desc || clip(summary),
    teaser: seo.teaser || clip(summary, 110),
    start: c.start || '',
    d, story: story[id] || [], img, imgDim: imgDims(img)
  };
});
const itemById = new Map(items.map((it) => [it.id, it]));

function relatedFor(it) {
  const picked = [];
  for (const rid of RELATED_HINTS[it.id] || []) {
    if (rid !== it.id && itemById.has(rid) && !picked.includes(rid)) picked.push(rid);
  }
  const mySkills = projectSkills.get(it.id) || new Set();
  const scored = items
    .filter((o) => o.id !== it.id && !picked.includes(o.id))
    .map((o) => {
      const os = projectSkills.get(o.id) || new Set();
      let shared = 0;
      for (const s of mySkills) if (os.has(s)) shared++;
      if (o.pro === it.pro) shared += 0.5;
      return { id: o.id, score: shared };
    })
    .sort((a, b) => b.score - a.score);
  for (const s of scored) {
    if (picked.length >= 3) break;
    picked.push(s.id);
  }
  return picked.slice(0, 3).map((id) => itemById.get(id));
}

const head = ({ title, desc, url, image, imgDim, imgAlt, ld }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<base href="/">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta name="author" content="${NAME}">
<meta name="theme-color" content="#08080a">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${NAME}">
<meta property="og:locale" content="en_CA">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(image)}">
${imgDim ? `<meta property="og:image:width" content="${imgDim.w}">\n<meta property="og:image:height" content="${imgDim.h}">\n` : ''}<meta property="og:image:alt" content="${esc(imgAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<meta name="twitter:image" content="${esc(image)}">
<meta name="twitter:image:alt" content="${esc(imgAlt)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;500;600&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@300;500;600&family=Inter:wght@400;500&family=JetBrains+Mono:wght@400&display=swap"></noscript>
<link rel="stylesheet" href="/style.css">
<link rel="stylesheet" href="/project.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-6RHLJPBEQP"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-6RHLJPBEQP');
</script>
</head>
<body>
<header class="top"><a class="brand" href="/"><span class="dot"></span>${NAME}</a><nav aria-label="Primary"><a href="/#projects">All projects</a><a href="/#contact">Contact</a></nav></header>
`;
const foot = `<footer><a href="/">armaansengupta.ca</a><span>© ${new Date().getFullYear()} ${NAME}</span></footer>
<script>document.addEventListener('click', (e) => { const b = e.target.closest('.yt-play'); if (!b) return;
  b.outerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.yt + '?autoplay=1" title="' + b.getAttribute('aria-label').replace('Play the ', '') + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>'; });</script>
</body>
</html>
`;
const person = { '@type': 'Person', '@id': `${ORIGIN}/#me`, name: NAME, url: ORIGIN + '/', sameAs: SAME_AS };

function captionHTML(g) {
  let html = esc(g.caption || '');
  for (const [text, href] of g.captionLinks || []) html = html.replace(esc(text), `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`);
  return html;
}
function imageAlt(g, title) {
  const cap = (g.caption || '').trim();
  if (!cap) return title;
  if (cap.length < 32 && !cap.toLowerCase().includes(title.toLowerCase())) return `${title}: ${cap}`;
  return cap;
}
function media(g, title) {
  const cap = g.caption ? `<figcaption>${captionHTML(g)}</figcaption>` : '';
  if (g.type === 'image') {
    const dim = (g.w && g.h) ? { w: g.w, h: g.h } : imgDims(g.src);
    const wh = dim ? ` width="${dim.w}" height="${dim.h}"` : '';
    return `<figure><img loading="lazy" decoding="async"${wh} src="${abs(g.src)}" alt="${esc(imageAlt(g, title))}">${cap}</figure>`;
  }
  if (g.type === 'video') return `<figure><video controls muted playsinline preload="none"${g.poster ? ` poster="${abs(g.poster)}"` : ''} src="${abs(g.src)}"></video>${cap}</figure>`;
  if (g.type === 'youtube') return `<figure><a class="yt" href="https://www.youtube.com/watch?v=${esc(g.src)}" target="_blank" rel="noopener"><img loading="lazy" decoding="async" width="480" height="360" src="https://i.ytimg.com/vi/${esc(g.src)}/hqdefault.jpg" alt="${esc(imageAlt(g, title))} (YouTube)"><span>▶</span></a>${cap}</figure>`;
  if (g.type === 'pdf') return `<p class="doc"><a href="${abs(g.src)}" target="_blank" rel="noopener">${esc(g.caption || 'Document')} (PDF)</a></p>`;
  return '';
}

function page(it, i) {
  const url = ORIGIN + pagePath(it.id), d = it.d;
  const title = it.seoTitle;
  const desc = it.seoDesc;
  const imgUrl = full(it.img);
  const imgEntry = (d.gallery || []).find((g) => g.src === it.img || g.poster === it.img);
  const imgAlt = imgEntry?.caption ? imageAlt(imgEntry, it.title) : `${it.title} by ${NAME}`;
  const prev = items[(i - 1 + items.length) % items.length], next = items[(i + 1) % items.length];
  const related = relatedFor(it);
  const vh = liveVH(it.id), hasLive = vh > 0;
  const imageSchema = it.imgDim ? { '@type': 'ImageObject', url: imgUrl, width: it.imgDim.w, height: it.imgDim.h } : imgUrl;
  const work = {
    '@type': 'CreativeWork',
    '@id': `${url}#work`,
    name: it.title,
    headline: title,
    description: desc,
    url,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    inLanguage: 'en-CA',
    image: imageSchema,
    author: { '@id': `${ORIGIN}/#me` },
    isPartOf: { '@type': 'WebSite', '@id': `${ORIGIN}/#site`, name: NAME, url: ORIGIN + '/' },
    ...(it.start ? { dateCreated: it.start } : {}),
    ...((d.chips || []).length ? { keywords: d.chips.join(', ') } : {})
  };
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      work,
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN + '/' },
          { '@type': 'ListItem', position: 2, name: 'Projects', item: ORIGIN + '/#projects' },
          { '@type': 'ListItem', position: 3, name: it.title, item: url }
        ]
      }
    ]
  };
  const heroImgAttrs = hasLive ? 'loading="lazy" decoding="async"' : 'fetchpriority="high" decoding="async"';
  const liveBlock = hasLive
    ? `<div class="live" id="live" style="min-height:${Math.round(vh * 100)}vh"></div>\n<script type="module">import { mountProject } from '/chapters.js'; const h = document.getElementById('live'); if (!mountProject(h, '${it.id}')) h.remove();</script>`
    : '';
  const body = [
    `<main>`,
    `<div class="wrap head-wrap">`,
    `<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/#projects">Projects</a> / <span aria-current="page">${esc(it.title)}</span></nav>`,
    `<h1>${esc(it.title)}</h1>`,
    it.meta.length ? `<p class="meta">${it.meta.map(esc).join(' · ')}</p>` : '',
    `<p class="lede">${esc(it.summary)}</p>`,
    it.points.length ? `<ul class="points">${it.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : '',
    `</div>`,
    liveBlock,
    `<div class="wrap rest">`,
    d.hero ? `<div class="video-hero"><button class="yt-play" data-yt="${esc(d.hero)}" aria-label="Play the ${esc(it.title)} video"><img src="https://i.ytimg.com/vi/${esc(d.hero)}/hqdefault.jpg" alt="" width="480" height="360" ${heroImgAttrs}><span aria-hidden="true">▶</span></button></div>` : '',
    ...(d.body || []).slice(it.summary === d.body?.[0] ? 1 : 0).map((p) => `<p>${esc(p)}</p>`),
    ...it.story.map(([h, ps, list, after]) => `<section><h2>${esc(h)}</h2>${(ps || []).map((p) => `<p>${esc(p)}</p>`).join('')}${list ? `<ul>${list.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}${(after || []).map((p) => `<p>${esc(p)}</p>`).join('')}</section>`),
    d.chips?.length ? `<ul class="chips" aria-label="Skills">${d.chips.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : '',
    (d.gallery || []).length ? `<section class="gallery"><h2>Media</h2>${d.gallery.map((g) => media(g, it.title)).join('')}</section>` : '',
    `<p class="actions"><a class="btn" href="/#${it.id}">See it on the interactive site</a>${(d.links || []).map(([l, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a>`).join('')}</p>`,
    `<section class="related" aria-labelledby="related-heading"><h2 id="related-heading">Related projects</h2><ul class="related-grid">${related.map((r) => `<li><a href="${pagePath(r.id)}"><strong>${esc(r.title)}</strong><span>${esc(r.teaser)}</span></a></li>`).join('')}</ul></section>`,
    `<nav class="pn" aria-label="Adjacent projects"><a href="${pagePath(prev.id)}">← ${esc(prev.title)}</a><a href="${pagePath(next.id)}">${esc(next.title)} →</a></nav>`,
    `</div>`,
    `</main>`
  ].filter(Boolean).join('\n');
  writeFileSync(`${pagePath(it.id).slice(1)}.html`, head({ title, desc, url, image: imgUrl, imgDim: it.imgDim, imgAlt, ld }) + body + '\n' + foot);
}
items.forEach(page);

// The home page's chapters and cards are built by script, so its HTML alone linked to none of these pages. The grid
// starts out holding a plain link to each one, which main.js replaces with the real cards as soon as it runs.
// Also enrich the home page JSON-LD graph with an ItemList of all canonical project pages.
const GRID = '<div class="grid" id="grid"></div>';
let home = readFileSync('index.html', 'utf8');
if (!home.includes(GRID)) throw new Error('index.html no longer has the empty grid to fill');
home = home.replace(GRID, () => `<div class="grid" id="grid">${items.map((it) => `<a class="card" href="${pagePath(it.id)}"><div class="body"><h3>${esc(it.title)}</h3><p>${esc(it.teaser)}</p></div></a>`).join('')}</div>`);
const ldMatch = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
if (ldMatch) {
  const homeLd = JSON.parse(ldMatch[1]);
  if (Array.isArray(homeLd['@graph'])) {
    homeLd['@graph'].push({
      '@type': 'ItemList',
      '@id': `${ORIGIN}/#projects-list`,
      name: 'Engineering Projects',
      itemListElement: items.map((it, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: it.title,
        url: ORIGIN + pagePath(it.id),
        description: it.teaser
      }))
    });
    home = home.replace(ldMatch[0], () => `<script type="application/ld+json">${JSON.stringify(homeLd).replace(/</g, '\\u003c')}</script>`);
  }
}
writeFileSync('index.html', home);

/* ── redirects ──
   Every old address that is not a page itself: the old Wix site's pages (and the section anchors the résumé
   links into), and the earlier /work/<id>/ pages. Each gets a tiny page that redirects at once, marks itself
   noindex/follow so it is never indexed as a content duplicate (e.g. /home), and names its fragment-free target
   as canonical; 404.html catches other casings; the same table is written out as a Cloudflare Bulk Redirect list
   for true 301s if the domain ever moves behind Cloudflare. */
const P = pagePath;
const OLD = {
  ...Object.fromEntries(['home', 'under-construction', 'about-me', 'education', 'academic-achivment', 'certifications', 'copy-of-activities-and-honors', 'waterloo-class-list'].map((p) => [p, '/'])),
  'contact-me': '/#contact', experience: '/#professional', experiences: '/#professional',
  'first-year': P('gooseminator'), 'second-year': P('measurement'), 'third-year': P('platform'), 'grade-11': P('radial-engine'),
  ...Object.fromEntries(['projects', 'personal-projects', 'school-projects', 'grade-9', 'grade-10'].map((p) => [p, '/#projects'])),
  skills: '/#skills', 'technlogical-skills': '/#skills',
  ...Object.fromEntries(['robotics', 'leadership', 'leadership-and-volunteering', 'clubs', 'gratitude-letters'].map((p) => [p, '/#volunteering'])),
  resume: '/media/Armaan_Sengupta_Resume.pdf',
  work: '/#projects',
  ...Object.fromEntries(items.map((it) => [`work/${it.id}`, P(it.id)]))
};
const pages = new Set(items.map((it) => P(it.id).slice(1)));
for (const k of Object.keys(OLD)) if (pages.has(k)) throw new Error(`old path ${k} is now a page`);
// section anchors from the old site, mapped to the project they described
const ANCHOR = { 'communication-protocol': P('measurement'), 'stewart-platform': P('platform'), 'segway-system-modeling': P('segway'), hmi: P('fyelabs'), visualizer: P('fyelabs') };
const redirectPage = (to) => {
  const canonTo = to.split('#')[0] || '/';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex, follow"><title>Redirecting · ${NAME}</title>
<link rel="canonical" href="${ORIGIN}${canonTo}">
<meta http-equiv="refresh" content="0; url=${ORIGIN}${to}">
<script>var a=${JSON.stringify(ANCHOR)};location.replace(a[location.hash.slice(1)]||'${to}');</script>
<style>body{background:#08080a;color:#f2efe9;font:16px system-ui;padding:40px}a{color:inherit}</style>
</head><body><p>This page has moved. <a href="${to}">Continue to armaansengupta.ca</a>.</p></body></html>
`;
};
// old Wix paths had no trailing slash, so they are <path>.html; the short-lived /work/ pages had one
for (const [from, to] of Object.entries(OLD)) {
  if (from === 'work' || from.startsWith('work/')) { mkdirSync(from, { recursive: true }); writeFileSync(`${from}/index.html`, redirectPage(to)); }
  else writeFileSync(`${from}.html`, redirectPage(to));
}

// 404: old addresses in any casing, with or without the trailing slash
const LOWER = { ...OLD, ...Object.fromEntries([...pages].map((p) => [p, `/${p}`])) };
writeFileSync('404.html', `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Not found · ${NAME}</title>
<script>var M=${JSON.stringify(LOWER)},A=${JSON.stringify(ANCHOR)};
var p=location.pathname.toLowerCase().replace(/^\\/+|\\/+$/g,''),h=location.hash.slice(1);
if(M[p]!==undefined)location.replace(A[h]||M[p]);</script>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#08080a;color:#f2efe9;font:16px Inter,system-ui,sans-serif;text-align:center}
h1{font-weight:500;font-size:28px;margin:0 0 12px}p{color:rgba(242,239,233,.6);margin:0 0 24px}a{color:#f2efe9}</style>
</head><body><div><h1>That page moved</h1><p>The site was rebuilt and this address no longer exists.</p><a href="/">Go to the homepage</a></div></body></html>
`);

// Cloudflare Bulk Redirect list (node tools/build-pages.mjs --csv <file>): source, target, status, preserve query,
// include subdomains, subpath matching, preserve path suffix
const csvAt = process.argv.indexOf('--csv');
if (csvAt > 0) writeFileSync(process.argv[csvAt + 1], Object.entries(OLD).flatMap(([from, to]) => [`www.armaansengupta.ca/${from}`, `www.armaansengupta.ca/${from}/`]
  .map((src) => `${src},${ORIGIN}${to},301,true,true,false,false`)).join('\n') + '\n');

// sitemap
const urls = ['/', ...items.map((it) => P(it.id)), '/media/Armaan_Sengupta_Resume.pdf'];
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${ORIGIN}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${items.length} project pages, ${Object.keys(OLD).length} redirects, sitemap with ${urls.length} urls`);
