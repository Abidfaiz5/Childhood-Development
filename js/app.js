/* Childhood Development Centre — Consultancy Brain (Phase 1) · Faisalabad
   Chat posts to the live Groq webhook in n8n.
   All figures are from public sources retrieved 20 Dec 2026; every figure
   carries a verification badge. Nothing is invented: when a provider does
   not publish a price it is shown as "To verify". */
"use strict";

var WEBHOOK_URL = "https://n8n.urdubazars.com/webhook/consultancy-demo-chat";
var RESEARCH_DATE = "20 Dec 2026";

/* ---------- Punjab cities (client target: Faisalabad first, then all Punjab) ---------- */
var PUNJAB_CITIES = ["Faisalabad", "Lahore", "Rawalpindi", "Multan", "Gujranwala", "Sialkot", "Bahawalpur", "Sargodha", "Gujrat", "Jhelum", "Sheikhupura", "Kasur", "Okara", "Sahiwal", "Rahim Yar Khan", "Dera Ghazi Khan", "Jhang", "Toba Tek Singh", "Bahawalnagar", "Mianwali", "Attock", "Chakwal", "Vehari", "Khanewal", "Muzaffargarh", "Layyah", "Bhakkar", "Khushab", "Hafizabad", "Mandi Bahauddin", "Narowal", "Pakpattan", "Chiniot", "Lodhran", "Rajanpur"];
var DEFAULT_CITY = "Faisalabad";
function getSelectedCity() {
  var sel = document.getElementById("citySelect");
  return (sel && sel.value) ? sel.value : DEFAULT_CITY;
}

/* ---------- icons (inline SVG, lucide-style) ---------- */
var ICONS = {
  dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
  chart: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  calculator: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M8 6h8M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01M8 10h8"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  chevron: '<path d="m9 18 6-6-6-6"/>',
  sparkles: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
  send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  baby: '<circle cx="12" cy="8" r="4"/><path d="M6 21a6 6 0 0 1 12 0"/>',
  coins: '<circle cx="8" cy="8" r="6"/><path d="M18.09 10.37A6 6 0 1 1 10.34 18"/><path d="M7 6h1v4"/>',
  building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  arrow: '<path d="M5 12h14M12 5l7 7-7 7"/>'
};
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
}
function paintIcons(root) {
  (root || document).querySelectorAll("i[data-icon]").forEach(function (el) {
    if (!el.firstChild) el.innerHTML = icon(el.getAttribute("data-icon"));
  });
}

/* ---------- helpers ---------- */
function esc(s) {
  return String(s).replace(/[&<>"'`=\/]/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;", "/": "&#47;", "`": "&#96;", "=": "&#61;" }[c];
  });
}
function rs(n) {
  return "Rs " + Number(n).toLocaleString("en-PK");
}
/* Map any badge label to one of the shared CSS classes (dashboard + report). */
function badgeClass(label) {
  var l = String(label).toLowerCase();
  if (l.indexOf("verify") !== -1) return "toverify";
  if (l.indexOf("confirmed") !== -1) return "confirmed";
  if (l.indexOf("directory") !== -1) return "directory";
  if (l.indexOf("news") !== -1 || l.indexOf("report") !== -1) return "news";
  return "assumption";
}
function badge(label) {
  return '<span class="badge ' + badgeClass(label) + '">' + esc(label) + "</span>";
}
function cardHead(title, sub, right) {
  return '<div class="card-head"><div><h3 class="card-title">' + esc(title) + "</h3>"
    + (sub ? '<p class="card-sub">' + esc(sub) + "</p>" : "") + "</div>" + (right || "") + "</div>";
}
function intro(text) {
  return '<p class="section-intro">' + esc(text) + "</p>";
}

/* ---------- verified Faisalabad data (research date 20 Dec 2026) ---------- */
var FAISALABAD = {
  district: 9075819,
  city: 3691999,
  under10: 2200114,
  under10Pct: 24.27,
  urbanPct: 48.4,
  division: 16228526
};

var INDICATORS = [
  { value: "9.08M", label: "Faisalabad district population", note: "Census 2023 (PBS) · 48.4% urban", badge: "Confirmed" },
  { value: "2.20M", label: "Children under 10, Faisalabad district", note: "Census 2023 · 24.27% of the population", badge: "Confirmed" },
  { value: "3.69M", label: "Faisalabad City tehsil population", note: "Census 2023 · Pakistan's 3rd-largest city", badge: "Confirmed" },
  { value: "Rs 1,000–3,500", label: "Speech therapy fee range, Faisalabad", note: "Oladoc Faisalabad listing", badge: "Directory" },
  { value: "Rs 500–3,000", label: "Autism specialist fee range, Faisalabad", note: "Marham Faisalabad listing", badge: "Directory" },
  { value: "59.4%", label: "Punjab children 36–59 months developmentally on track (ECDI)", note: "UNICEF MICS, peer-reviewed analysis (MDPI)", badge: "Confirmed" }
];

var ECDI = [
  { province: "Punjab", pct: 59.4 },
  { province: "Khyber Pakhtunkhwa", pct: 54.6 },
  { province: "Sindh", pct: 47.5 },
  { province: "Balochistan", pct: 39.1 }
];

var FAISALABAD_CONTEXT = [
  "Faisalabad division: 16.2 million people (Census 2023)",
  "Red Crescent Hospital Children Development Centre: 200+ children registered, 100+ now on follow-up only (Express Tribune, Jul 2025)",
  "Second autism centre opened at Divisional Public School & College, Faisalabad (APP, Sep 2023)",
  "UNICEF-supported Centre of Excellence for ECD at University of Agriculture Faisalabad takes paediatrician referrals",
  "Punjab Special Education plan: autism units at every divisional headquarters (policy dialogue 2023)",
  "Marham lists no speech therapist in Madina Town, Faisalabad (checked 20 Dec 2026)"
];

var PAKISTAN_CONTEXT = [
  "31,988,331 children under five (13% of population)",
  "34% under-five stunting",
  "Only 18.9% of 3–5-year-olds enrolled in early childhood education",
  "Richest–poorest gap in developmental attainment: 18.8–35.6 percentage points",
  "Specialised autism psychologists charge Rs 2,000–4,000 per session (The News)"
];

/* zone = area group used by the Overview donut */
var COMPETITORS = [
  { name: "Little Voices Rehabilitation Center", area: "Canal Garden, Canal Road", zone: "Canal Road", badge: "Fees to verify",
    services: ["Speech & language", "Auditory-verbal therapy", "ABA-based behaviour", "Occupational therapy", "Sensory integration", "Physiotherapy", "Psychotherapy", "Pre-nursery", "Parent training"],
    fees: [{ label: "Packages / session fees", value: "Not published — call to verify" }, { label: "Therapist slot on Marham", value: "Rs 2,000 (listing)" }],
    notes: "Most complete multidisciplinary centre found in Faisalabad; calls itself the city's first state-of-the-art rehabilitation centre (5 years running). Mon–Fri 9 am–4 pm, appointment by phone. Google rating 4.7 from 64 reviews.",
    source: "littlevoicesrehabilitationcenter.com" },
  { name: "Little Feats Autism Center", area: "Plot 267, C Block, Gulberg", zone: "Gulberg", badge: "Directory listing",
    services: ["Autism support", "Psychology", "CBT"],
    fees: [{ label: "Consultation", value: "Rs 1,000" }],
    notes: "Autism-focused centre with a psychologist listed on Oladoc. Programme fees beyond the consultation are not published.",
    source: "Oladoc — Little Feats Autism Center" },
  { name: "Red Crescent Hospital — Children Development Centre", area: "Faisalabad · hospital-based", zone: "Institutional", badge: "News report",
    services: ["Therapy sessions", "Behaviour & skills plans", "Counselling", "Parent training (planned)"],
    fees: [{ label: "Fees", value: "Not stated — to verify" }],
    notes: "Serves ASD, ADHD, intellectual disability, Down syndrome, cerebral palsy and developmental delays. 200+ children registered; expanding services (Jul 2025).",
    source: "Express Tribune — autism therapy services expanded" },
  { name: "ECD Centre of Excellence, University of Agriculture", area: "UAF campus", zone: "Institutional", badge: "News report",
    services: ["Early learning", "Clinical psychology", "Parenting sessions", "Health & nutrition"],
    fees: [{ label: "Fees", value: "Not stated — to verify" }],
    notes: "UNICEF-supported centre; paediatricians refer children with speech delay and behaviour issues. A referral partner more than a price competitor.",
    source: "UNICEF Pakistan — From Struggles to Strength" },
  { name: "Divisional Public School & College — Autism Centre", area: "DPS main campus", zone: "Institutional", badge: "News report",
    services: ["Autism education & support"],
    fees: [{ label: "Fees", value: "Not stated — to verify" }],
    notes: "Faisalabad's second autism centre, opened Sep 2023 inside a large school system — strong school-age referral channel.",
    source: "Express Tribune / APP — Autism centre opens" },
  { name: "The Originators Inclusive Institute & Clinic", area: "Faisalabad · address to confirm", zone: "To confirm", badge: "Directory listing",
    services: ["Inclusive education", "Physiotherapy", "Clinical psychology"],
    fees: [{ label: "Physiotherapy consult", value: "Rs 700" }],
    notes: "Inclusive school-plus-clinic model; clinical psychologist and physiotherapist on staff (public CV / Oladoc).",
    source: "Oladoc — The Originators (physiotherapist listing)" },
  { name: "Aneela Shaheen Clinic", area: "428 Canal Expy, People's Colony No 1", zone: "People's Colony", badge: "Directory listing",
    services: ["Speech therapy", "Psychology", "Oral-motor therapy"],
    fees: [{ label: "Speech therapist", value: "Rs 2,000" }],
    notes: "Speech therapist / psychologist clinic beside Faisal Hospital — the city's densest medical cluster.",
    source: "Marham — oral motor exercise, Faisalabad" },
  { name: "Asma Liaqat — Speech & Language Pathologist", area: "1256 B, People's Colony No 1", zone: "People's Colony", badge: "Directory listing",
    services: ["Speech therapy", "Autism treatment", "Hearing-loss therapy"],
    fees: [{ label: "Per appointment", value: "Rs 1,500" }],
    notes: "Solo practice, 10 years' experience, 297 verified reviews on Oladoc — shows parents already pay Rs 1,500 per speech session here.",
    source: "Oladoc — Asma Liaqat" },
  { name: "Health360", area: "42 Jinnah Colony", zone: "Satyana Rd / Jinnah Colony", badge: "Directory listing",
    services: ["Paediatric physiotherapy", "CP child rehabilitation"],
    fees: [{ label: "Physiotherapy (in clinic)", value: "Rs 1,500" }, { label: "Online", value: "Rs 300" }],
    notes: "Physiotherapy clinic listing cerebral-palsy children among its services.",
    source: "Oladoc — Abdul Hannan (Health360)" },
  { name: "Irfan Medical Citi", area: "Satyana Road", zone: "Satyana Rd / Jinnah Colony", badge: "Directory listing",
    services: ["Speech therapy", "Stammering", "Autism"],
    fees: [{ label: "Speech therapist", value: "Rs 1,000" }],
    notes: "Lowest listed in-clinic speech fee found in Faisalabad — sets the value end of the market.",
    source: "Marham — speech therapists, Garden Town Faisalabad" }
];

/* min/max in Rs for the fee chart (max === min for a single price) */
var BENCHMARKS = [
  { item: "Speech therapy · Faisalabad range", min: 1000, max: 3500, value: "Rs 1,000–3,500", badge: "Directory", src: "Oladoc" },
  { item: "Autism specialists · Faisalabad range", min: 500, max: 3000, value: "Rs 500–3,000", badge: "Directory", src: "Marham" },
  { item: "Special-children physio · Madina Town", min: 800, max: 2000, value: "Rs 800–2,000", badge: "Directory", src: "Marham" },
  { item: "Speech therapist · Aneela Shaheen Clinic", min: 2000, max: 2000, value: "Rs 2,000", badge: "Directory", src: "Marham" },
  { item: "SLP · Asma Liaqat, People's Colony", min: 1500, max: 1500, value: "Rs 1,500", badge: "Directory", src: "Oladoc" },
  { item: "CP physiotherapy · Health360", min: 1500, max: 1500, value: "Rs 1,500", badge: "Directory", src: "Oladoc" },
  { item: "Consultation · Little Feats Autism Center", min: 1000, max: 1000, value: "Rs 1,000", badge: "Directory", src: "Oladoc" },
  { item: "Speech therapist · Irfan Medical Citi", min: 1000, max: 1000, value: "Rs 1,000", badge: "Directory", src: "Marham" },
  { item: "Autism psychologist · Pakistan (specialised)", min: 2000, max: 4000, value: "Rs 2,000–4,000", badge: "News report", src: "The News" }
];

var LOCATIONS = [
  { area: "Madina Town", mapped: "Mujahid Hospital & The Canal Hospital (special-children physio); no speech therapist listed", verdict: "Open gap — Recommended first", go: true,
    detail: "Hospitals here already see special-needs children (physio Rs 800–2,000), yet Marham lists no speech therapist in the area. A speech + behaviour + OT centre can take referrals without a direct incumbent. Hypothesis — test with 10 parent interviews." },
  { area: "People's Colony No 1 / D Ground", mapped: "Aneela Shaheen Clinic, Asma Liaqat SLP, Faisal Hospital physio", verdict: "Proven · crowded",
    detail: "Densest cluster of listed speech therapists and paediatric physios; demand is proven but per-session prices already sit at Rs 1,500–2,000." },
  { area: "Canal Road / Canal Garden", mapped: "Little Voices Rehabilitation Center", verdict: "Strong incumbent",
    detail: "Home of the most complete multidisciplinary centre in the city (weekdays 9–4 only). A new entrant nearby needs evenings / Saturdays or transparent packages to win." },
  { area: "Gulberg", mapped: "Little Feats Autism Center", verdict: "Specialist presence",
    detail: "Autism-specialist centre at Rs 1,000 consultation. Central and affluent; suits an assessment-led model." },
  { area: "Satyana Road / Jinnah Colony", mapped: "Irfan Medical Citi, Health360", verdict: "Value segment",
    detail: "Lowest listed fees (speech Rs 1,000, CP physio Rs 1,500). Price-sensitive families; volume model only." },
  { area: "Wapda Town / Muslim Town", mapped: "Home-based special-children physio (Rs 1,000)", verdict: "Underserved · price-test",
    detail: "Only home-based physio found; no centre-based speech or ABA listed. Willingness to pay is unproven." }
];

var SERVICES = [
  { name: "Developmental screening & assessment", type: "Clinical", pro: "Clinical / developmental psychologist", seen: "Little Feats, Red Crescent CDC, UAF ECD Centre" },
  { name: "Early intervention program (0–6)", type: "Clinical", pro: "Multidisciplinary team lead", seen: "Little Voices, UAF ECD Centre" },
  { name: "Speech & language therapy", type: "Clinical", pro: "Speech-language pathologist", seen: "Little Voices, Aneela Shaheen, Asma Liaqat, Irfan Medical Citi" },
  { name: "Occupational therapy & sensory integration", type: "Clinical", pro: "Occupational therapist", seen: "Little Voices (few OTs listed city-wide)" },
  { name: "ABA / behaviour therapy", type: "Clinical", pro: "BCBA / behaviour therapist under supervision", seen: "Little Voices, Red Crescent CDC" },
  { name: "Physiotherapy (paediatric / CP)", type: "Clinical", pro: "Physiotherapist (DPT)", seen: "Health360, Originators, Madina Town hospitals" },
  { name: "Child psychology & behaviour support", type: "Clinical", pro: "Clinical psychologist", seen: "Little Feats, Originators, Aneela Shaheen" },
  { name: "ECD / early learning program", type: "Developmental", pro: "Early-childhood educator", seen: "UAF ECD Centre, Little Voices pre-nursery" },
  { name: "School readiness program (3–6)", type: "Developmental", pro: "Educator + therapist input", seen: "Originators (inclusive school), DPS autism centre" },
  { name: "Social skills groups", type: "Developmental", pro: "Psychologist / behaviour therapist", seen: "Not published by any mapped provider — gap" },
  { name: "Parent training & coaching", type: "Developmental", pro: "Psychologist / senior therapist", seen: "Little Voices, UAF ECD Centre parenting sessions" },
  { name: "Special education support / IEP", type: "Developmental", pro: "Special educator + psychologist", seen: "Originators, DPS autism centre" }
];

var SOURCES = [
  { name: "littlevoicesrehabilitationcenter.com", url: "https://littlevoicesrehabilitationcenter.com/" },
  { name: "Oladoc — Little Feats Autism Center", url: "https://oladoc.com/pakistan/faisalabad/h/little-feats-autism-center/19937" },
  { name: "Express Tribune — autism therapy services expanded", url: "https://tribune.com.pk/story/2555731/autism-therapy-services-expanded" },
  { name: "UNICEF Pakistan — From Struggles to Strength", url: "https://www.unicef.org/pakistan/stories/struggles-strength" },
  { name: "Express Tribune / APP — Autism centre opens", url: "https://tribune.com.pk/story/2436768/entertainment" },
  { name: "Oladoc — The Originators (physiotherapist listing)", url: "https://oladoc.com/pakistan/faisalabad/dr/physiotherapist/nimra-ijaz/1134320" },
  { name: "Marham — oral motor exercise, Faisalabad", url: "https://www.marham.pk/all-services/oral-motor-exercise/faisalabad" },
  { name: "Oladoc — Asma Liaqat", url: "https://oladoc.com/pakistan/faisalabad/dr/speech-and-language-pathologist/asma-liaqat/1083310" },
  { name: "Oladoc — Abdul Hannan (Health360)", url: "https://oladoc.com/pakistan/faisalabad/dr/physiotherapist/abdul-hannan-dpt/3713010" },
  { name: "Marham — speech therapists, Garden Town Faisalabad", url: "https://www.marham.pk/doctors/faisalabad/speech-therapist/area-garden-town" },
  { name: "Oladoc — speech therapy, Faisalabad", url: "https://oladoc.com/pakistan/faisalabad/treatment/speech-therapy" },
  { name: "Marham — autism, Faisalabad", url: "https://www.marham.pk/diseases/autism/faisalabad" },
  { name: "Marham — special-children physio, Madina Town", url: "https://www.marham.pk/all-services/special-children-physiotherapy/faisalabad/area-madina-town" },
  { name: "Marham — speech therapists, Madina Town (none listed)", url: "https://www.marham.pk/doctors/faisalabad/speech-therapist/area-madina-town" },
  { name: "Marham — special-children physio, Wapda Town", url: "https://www.marham.pk/all-services/special-children-physiotherapy/faisalabad/area-wapda-town" },
  { name: "Wikipedia — Faisalabad District (Census 2023, PBS)", url: "https://en.wikipedia.org/wiki/Faisalabad_District" },
  { name: "Wikipedia — Faisalabad Division (Census 2023)", url: "https://en.wikipedia.org/wiki/Faisalabad_Division" },
  { name: "Punjab Special Education — policy dialogue 2023 (PDF)", url: "https://sed.punjab.gov.pk/system/files/final%20policy%20Dialogue%202023.pdf" },
  { name: "The News — autism stigma & fees", url: "https://thenews.com.pk/print/1239586-autism-stigma-misinformation" },
  { name: "MDPI Children — developmental disparities (ECDI)", url: "https://www.mdpi.com/2227-9067/13/10/1314" },
  { name: "UNICEF Pakistan COAR 2023", url: "https://www.unicef.org/pakistan" }
];

/* Feasibility presets. Fees sit inside the Faisalabad speech-therapy range
   (Rs 1,000–3,500). Rent, salary and other costs are ASSUMPTIONS — replace
   with verified Faisalabad figures. */
var PRESETS = {
  lean: { label: "Lean start · 2 therapists", setup: 1800000, rent: 120000, therapists: 2, salary: 100000, other: 150000, fee: 2000, sessionsPerDay: 6, days: 24, occupancy: 55, sessionsPerChild: 8 },
  standard: { label: "Standard · 3 therapists", setup: 3000000, rent: 200000, therapists: 3, salary: 120000, other: 250000, fee: 2500, sessionsPerDay: 6, days: 24, occupancy: 60, sessionsPerChild: 8 },
  package: { label: "Package model · 4 therapists", setup: 3500000, rent: 250000, therapists: 4, salary: 130000, other: 300000, fee: 3000, sessionsPerDay: 5, days: 24, occupancy: 70, sessionsPerChild: 10 }
};

/* ---------- feasibility maths ---------- */
var calc = Object.assign({}, PRESETS.standard);
var calcPreset = "standard";

function calcResults(s) {
  var capacity = s.therapists * s.sessionsPerDay * s.days;
  var booked = Math.round(capacity * s.occupancy / 100);
  /* revenue uses the exact product (no intermediate rounding):
     3 x 6 x 24 x 60% x 2500 = 648,000. booked is display-only. */
  var revenue = s.therapists * s.sessionsPerDay * s.days * (s.occupancy / 100) * s.fee;
  var cost = s.rent + s.therapists * s.salary + s.other;
  var profit = revenue - cost;
  var beSessions = Math.ceil(cost / s.fee);
  var beChildren = Math.ceil(beSessions / s.sessionsPerChild);
  var payback = profit > 0 ? (s.setup / profit).toFixed(1) + " months" : "No payback at these settings";
  return { capacity: capacity, booked: booked, revenue: revenue, cost: cost, profit: profit, beSessions: beSessions, beChildren: beChildren, payback: payback };
}
function breakEvenUtil(s) {
  var r = calcResults(s);
  return Math.round(r.beSessions / r.capacity * 100);
}

/* ---------- source link ---------- */
function sourceLink(source) {
  var found = null;
  SOURCES.forEach(function (s) { if (s.name === source) found = s; });
  if (found) return '<span class="src">Source: <a href="' + esc(found.url) + '" target="_blank" rel="noopener">' + esc(source) + "</a></span>";
  return '<span class="src">Source: ' + esc(source) + "</span>";
}

/* ---------- Overview ---------- */
function kpiCard(label, value, iconName, foot) {
  return '<div class="card kpi"><div class="kpi-top"><span class="kpi-label">' + esc(label) + '</span><span class="kpi-icon">' + icon(iconName) + "</span></div>"
    + '<div class="kpi-value">' + esc(value) + "</div>"
    + '<div class="kpi-foot">' + foot + "</div></div>";
}

function feeChart(items, scaleMax) {
  var h = "";
  items.forEach(function (b) {
    var left = b.min === b.max ? 0 : (b.min / scaleMax * 100);
    var width = b.min === b.max ? (b.max / scaleMax * 100) : ((b.max - b.min) / scaleMax * 100);
    h += '<div class="hbar"><span class="hbar-label" title="' + esc(b.item) + '">' + esc(b.item) + "</span>"
      + '<div class="hbar-track"><div class="hbar-fill' + (b.min === b.max ? "" : " range") + '" style="left:' + left.toFixed(2) + "%;width:" + Math.max(width, 1.5).toFixed(2) + '%"></div></div>'
      + '<span class="hbar-value">' + esc(b.value) + "</span></div>";
  });
  return h;
}

var ZONE_COLORS = ["#09090b", "#0f766e", "#52525b", "#5eead4", "#a1a1aa", "#d4d4d8", "#14b8a6"];
function zoneCounts() {
  var order = [], counts = {};
  COMPETITORS.forEach(function (c) {
    if (!(c.zone in counts)) { counts[c.zone] = 0; order.push(c.zone); }
    counts[c.zone]++;
  });
  order.sort(function (a, b) { return counts[b] - counts[a]; });
  return order.map(function (z) { return { zone: z, n: counts[z] }; });
}

function renderOverview() {
  var util = breakEvenUtil(PRESETS.standard);
  document.getElementById("kpiRow").innerHTML =
    kpiCard("Children under 10", "2.20M", "baby", badge("Confirmed") + "<span>Faisalabad district · Census 2023</span>") +
    kpiCard("Speech therapy fee", "Rs 1,000–3,500", "coins", badge("Directory") + "<span>per session · Oladoc</span>") +
    kpiCard("Providers mapped", String(COMPETITORS.length), "building", badge("Directory") + "<span>centres, clinics &amp; public programmes</span>") +
    kpiCard("Break-even utilisation", util + "%", "target", badge("Assumption") + "<span>Standard model · 3 therapists</span>");

  document.getElementById("feeChartCard").innerHTML =
    cardHead("Session fee benchmark — Faisalabad", "Published per-session / consultation fees · striped = range", '<button type="button" class="btn" data-goto="competitors">All providers</button>')
    + '<div class="rows">' + feeChart(BENCHMARKS.slice(0, 8), 4000) + "</div>"
    + '<div class="axis"><span>Rs 0</span><span>1,000</span><span>2,000</span><span>3,000</span><span>4,000</span></div>'
    + '<p class="note">No mapped centre publishes monthly package prices; figures come from Marham / Oladoc listings. Faisalabad fees run below Lahore (Rs 1,500–5,000).</p>';

  var zones = zoneCounts(), total = COMPETITORS.length, acc = 0, stops = [];
  zones.forEach(function (z, i) {
    var from = acc / total * 360; acc += z.n; var to = acc / total * 360;
    stops.push(ZONE_COLORS[i % ZONE_COLORS.length] + " " + from.toFixed(1) + "deg " + to.toFixed(1) + "deg");
  });
  document.getElementById("areaCard").innerHTML =
    cardHead("Providers by area", "10 mapped in Faisalabad")
    + '<div class="donut-wrap"><div class="donut" style="background:conic-gradient(' + stops.join(",") + ')"><div class="donut-center">' + total + "<small>providers</small></div></div>"
    + '<div class="legend">' + zones.map(function (z, i) {
        return '<div class="legend-item"><span class="sw" style="background:' + ZONE_COLORS[i % ZONE_COLORS.length] + '"></span><span>' + esc(z.zone) + "</span><b>" + z.n + "</b></div>";
      }).join("") + "</div></div>"
    + '<p class="note">Madina Town: no speech therapist listed — the recommended gap.</p>';

  var r = calcResults(PRESETS.standard), maxv = Math.max(r.revenue, r.cost);
  document.getElementById("snapshotCard").innerHTML =
    cardHead("Feasibility snapshot", "Standard model · monthly", badge("Assumption"))
    + '<div class="compare"><div class="compare-col"><div class="compare-bar" style="height:' + Math.round(r.revenue / maxv * 92) + 'px"></div><span>Revenue</span></div>'
    + '<div class="compare-col"><div class="compare-bar cost" style="height:' + Math.round(r.cost / maxv * 92) + 'px"></div><span>Cost</span></div></div>'
    + '<div class="rows"><div class="row"><span class="muted">Revenue</span><span class="row-value">' + rs(r.revenue) + "</span></div>"
    + '<div class="row"><span class="muted">Operating cost</span><span class="row-value">' + rs(r.cost) + "</span></div>"
    + '<div class="row"><span class="muted">Profit / (loss)</span><span class="row-value ' + (r.profit >= 0 ? "text-good" : "text-bad") + '">' + rs(r.profit) + "</span></div></div>"
    + '<button type="button" class="btn btn-dark" data-goto="feasibility">Adjust in calculator</button>';
}

/* ---------- Market ---------- */
function renderMarket() {
  var h = intro("Verified Faisalabad baseline, " + RESEARCH_DATE + ". No Faisalabad ECD market-size figure exists — it is not invented. Figures nobody publishes are labelled To verify, never estimated.");
  h += '<div class="grid-3">';
  INDICATORS.forEach(function (k) {
    h += '<div class="card kpi"><div class="kpi-top"><span class="kpi-label">' + esc(k.label) + "</span>" + badge(k.badge) + "</div>"
      + '<div class="kpi-value">' + esc(k.value) + "</div>"
      + '<div class="kpi-foot"><span>' + esc(k.note) + "</span></div></div>";
  });
  h += "</div>";
  h += '<div class="grid-2">';
  h += '<div class="card">' + cardHead("ECDI on-track — children aged 36–59 months", "UNICEF MICS, n = 46,067 · peer-reviewed analysis (MDPI Children)")
    + '<div class="rows">' + ECDI.map(function (r) {
        return '<div class="hbar"><span class="hbar-label">' + esc(r.province) + '</span><div class="hbar-track"><div class="hbar-fill" style="left:0;width:' + r.pct + '%"></div></div><span class="hbar-value">' + r.pct + "%</span></div>";
      }).join("") + "</div>"
    + '<p class="note">Faisalabad is in Punjab: roughly 4 in 10 children aged 3–5 are not developmentally on track. Literacy–numeracy is the weakest domain everywhere.</p></div>';
  h += '<div class="card">' + cardHead("Faisalabad context", "Census 2023 · news & public programmes")
    + '<div class="rows">' + FAISALABAD_CONTEXT.map(function (t) { return '<div class="row"><span>' + esc(t) + "</span></div>"; }).join("") + "</div></div>";
  h += "</div>";
  h += '<div class="grid-2">';
  h += '<div class="card">' + cardHead("Pakistan context", "UNICEF ECD Country Profile; UNICEF Pakistan COAR 2023; The News")
    + '<div class="rows">' + PAKISTAN_CONTEXT.map(function (t) { return '<div class="row"><span>' + esc(t) + "</span></div>"; }).join("") + "</div></div>";
  h += '<div class="card">' + cardHead("Still to research", "Open items, not data")
    + '<div class="chips"><span class="chip">10+ parent interviews (Madina Town, People\'s Colony)</span><span class="chip">Call Little Voices &amp; Little Feats for package prices</span><span class="chip">Red Crescent CDC fee policy</span><span class="chip">Paediatrician referral patterns (Allied, Children\'s Hospital)</span><span class="chip">Faisalabad therapist salaries</span><span class="chip">Commercial rent, Madina Town</span></div></div>';
  h += "</div>";
  document.getElementById("marketView").innerHTML = h;
}

/* ---------- Competitors ---------- */
function renderCompetitors() {
  var priced = COMPETITORS.filter(function (c) { return c.fees.some(function (f) { return /Rs\s?\d/.test(f.value); }); }).length;
  var h = intro(COMPETITORS.length + " Faisalabad centres, clinics and public programmes mapped, " + RESEARCH_DATE + ". " + priced + " of " + COMPETITORS.length + " have a listed fee (directory, not their own price list). Fees nobody publishes are shown as To verify — never as confirmed prices.");
  h += '<div class="grid-2">';
  COMPETITORS.forEach(function (c, i) {
    h += '<div class="card comp-card">'
      + '<div class="comp-head"><div><span class="comp-index">' + (i + 1) + " / " + COMPETITORS.length + '</span><div class="comp-name">' + esc(c.name) + '</div><div class="comp-area">' + esc(c.area) + "</div></div>" + badge(c.badge) + "</div>"
      + '<div class="chips">' + c.services.map(function (s) { return '<span class="chip">' + esc(s) + "</span>"; }).join("") + "</div>"
      + '<div class="fees">' + c.fees.map(function (f) { return '<div class="fee-row"><span class="muted">' + esc(f.label) + "</span><b>" + esc(f.value) + "</b></div>"; }).join("") + "</div>"
      + '<p class="note">' + esc(c.notes) + "</p>"
      + sourceLink(c.source) + "</div>";
  });
  h += "</div>";
  h += '<div class="card">' + cardHead("Pricing benchmark — published only", "Seen " + RESEARCH_DATE)
    + '<div class="rows">' + BENCHMARKS.map(function (b) {
        return '<div class="row"><span class="row-label">' + esc(b.item) + ' <span class="muted small">· ' + esc(b.src) + '</span></span><span class="row-value">' + esc(b.value) + badge(b.badge) + "</span></div>";
      }).join("") + "</div></div>";
  document.getElementById("competitorsView").innerHTML = h;
}

/* ---------- Location ---------- */
function renderLocation() {
  var h = intro("6 Faisalabad areas compared from mapped providers. Rent is deliberately NOT scored — no verified rent figure is used. The recommendation is a hypothesis to test, not a verdict.");
  h += '<div class="card reco">' + cardHead("Recommendation", "Hypothesis to test")
    + '<p style="margin:0;font-size:16px"><b>Madina Town first</b>, People\'s Colony No 1 as the proven-demand alternative; avoid opening next to Little Voices on Canal Road.</p>'
    + '<p class="note">Rent check: 5+ live listings per shortlisted area on Zameen.com / OLX (8–12 marla houses or commercial floors); call two estate agents per area; visit the top 2 sites for parking, school proximity and legal operation.</p></div>';
  h += '<div class="grid-2">';
  LOCATIONS.forEach(function (l) {
    h += '<div class="card"><div class="card-head"><h3 class="card-title">' + esc(l.area) + '</h3><span class="verdict' + (l.go ? " go" : "") + '">' + esc(l.verdict) + "</span></div>"
      + '<p class="note">Mapped: ' + esc(l.mapped) + "</p>"
      + '<p style="margin:0">' + esc(l.detail) + "</p></div>";
  });
  h += "</div>";
  document.getElementById("locationView").innerHTML = h;
}

/* ---------- Services ---------- */
function renderServices() {
  var h = intro("12-service blueprint. Clinical boundary: never recommend diagnosing or treating a child without qualified professionals; individual treatment plans require approval by qualified specialists.");
  var n = 0;
  h += '<div class="grid-2">';
  ["Clinical", "Developmental"].forEach(function (type) {
    h += '<div class="card">' + cardHead(type + " services", type === "Clinical" ? "Delivered by licensed therapists" : "Education & family programmes") + '<div class="rows">';
    SERVICES.filter(function (s) { return s.type === type; }).forEach(function (s) {
      n++;
      h += '<div class="row"><div class="svc"><span class="svc-num">' + n + '</span><div><b>' + esc(s.name) + '</b><div class="muted small">Professional: ' + esc(s.pro) + '</div><div class="muted small">Seen in Faisalabad: ' + esc(s.seen) + "</div></div></div></div>";
    });
    h += "</div></div>";
  });
  h += "</div>";
  document.getElementById("servicesView").innerHTML = h;
}

/* ---------- Reports ---------- */
var REVENUE_LINES = [
  ["Individual therapy sessions", "Rs 1,000–3,500 / session", "Directory range — Oladoc"],
  ["Developmental assessment + report", "Not published in Faisalabad", "To verify — call Little Feats / Little Voices"],
  ["Monthly therapy package", "Not published in Faisalabad", "To price-test"],
  ["Pre-nursery / ECD program", "Offered by Little Voices; price not published", "To verify"],
  ["Parent training & workshops", "Offered by Little Voices & UAF; price not published", "To price-test"],
  ["School screening / liaison contracts", "DPS & inclusive schools are referral partners", "To verify"]
];

function renderReports() {
  var h = intro("Every report carries its source name, source URL, data collection date, verification status, estimated vs confirmed figures, and research limitations.");
  h += '<div class="grid-2">';
  h += '<div class="card card-dark">' + cardHead("Full feasibility report", "Executive summary, market, competitors, location, feasibility (your current calculator settings), services and sources.")
    + '<p class="note" style="color:#a1a1aa">Opens in any browser — use Print → Save as PDF for a PDF copy.</p>'
    + '<div><button id="downloadReportBtn" type="button" class="btn">' + icon("download") + "Download full report (.html)</button></div>"
    + '<span class="small" id="reportStatus" style="color:#5eead4"></span></div>';
  h += '<div class="card">' + cardHead("Revenue lines a full model would add", "Upside beyond per-session therapy")
    + '<div class="rows">' + REVENUE_LINES.map(function (r) {
        return '<div class="row"><span class="row-label">' + esc(r[0]) + '<div class="muted small">' + esc(r[1]) + "</div></span>" + badge(r[2]) + "</div>";
      }).join("") + "</div></div>";
  h += "</div>";
  h += '<div class="card">' + cardHead("Sources — all retrieved " + RESEARCH_DATE, "Public websites / directories / news only — no site visits, calls or review-mining yet.")
    + '<div class="rows">' + SOURCES.map(function (s) {
        return '<div class="row"><a href="' + esc(s.url) + '" target="_blank" rel="noopener" style="color:var(--accent);font-weight:600;text-decoration:none">' + esc(s.name) + "</a></div>";
      }).join("") + "</div></div>";
  document.getElementById("reportsView").innerHTML = h;
  var dlBtn = document.getElementById("downloadReportBtn");
  if (dlBtn) dlBtn.addEventListener("click", generateReport);
}

/* ---------- Feasibility calculator ---------- */
var SLIDERS = [
  ["cSetup", "setup", "One-time setup (Rs)", 0, 10000000, 50000, rs],
  ["cRent", "rent", "Monthly rent (Rs) — placeholder", 50000, 600000, 10000, rs],
  ["cTherapists", "therapists", "Therapists", 1, 10, 1, String],
  ["cSalary", "salary", "Salary per therapist / month (Rs)", 60000, 250000, 5000, rs],
  ["cOther", "other", "Other monthly costs (Rs)", 50000, 800000, 10000, rs],
  ["cFee", "fee", "Fee per session (Rs)", 1000, 6000, 100, rs],
  ["cSessions", "sessionsPerDay", "Sessions / therapist / day", 2, 10, 1, String],
  ["cDays", "days", "Working days / month", 20, 26, 1, String],
  ["cOcc", "occupancy", "Occupancy (%)", 10, 100, 5, function (v) { return v + "%"; }],
  ["cPerChild", "sessionsPerChild", "Sessions / child / month", 4, 16, 1, String]
];

function renderFeasibility() {
  var h = intro("Revenue = therapists × sessions/day × days × occupancy × fee. Cost = rent + therapists × salary + other monthly costs. Assessments, packages and pre-nursery income are EXCLUDED from the base case (upside only).");
  h += '<div class="card">' + cardHead("Model", "Start from a preset, then move the sliders")
    + '<div class="seg" id="presetRow">' + Object.keys(PRESETS).map(function (k) {
        return '<button type="button" data-preset="' + k + '" class="preset-btn' + (k === calcPreset ? " active" : "") + '">' + esc(PRESETS[k].label) + "</button>";
      }).join("") + "</div>"
    + '<div class="metrics" id="calcResults"></div>'
    + '<hr class="divider"/>'
    + '<div class="sliders" id="calcInputs"></div>'
    + '<p class="note">Fees sit inside the Faisalabad speech-therapy range (Rs 1,000–3,500). Rent is a placeholder; salary and other costs are assumptions, not Faisalabad market figures — verify before deciding.</p></div>';
  document.getElementById("feasibilityView").innerHTML = h;
  bindCalculator();
}

function bindCalculator() {
  document.getElementById("calcInputs").innerHTML = SLIDERS.map(function (s) {
    return '<div class="slider"><label for="' + s[0] + '">' + esc(s[2]) + '<span id="' + s[0] + 'Val">' + esc(s[6](calc[s[1]])) + "</span></label>"
      + '<input type="range" id="' + s[0] + '" min="' + s[3] + '" max="' + s[4] + '" step="' + s[5] + '" value="' + calc[s[1]] + '"/></div>';
  }).join("");
  SLIDERS.forEach(function (s) {
    document.getElementById(s[0]).addEventListener("input", function (e) {
      calc[s[1]] = Number(e.target.value);
      calcPreset = "custom";
      updateCalcLabels();
      updateCalcResults();
    });
  });
  document.querySelectorAll(".preset-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      calcPreset = btn.getAttribute("data-preset");
      calc = Object.assign({}, PRESETS[calcPreset]);
      renderFeasibility();
    });
  });
  updateCalcLabels();
  updateCalcResults();
}

function updateCalcLabels() {
  SLIDERS.forEach(function (s) {
    var el = document.getElementById(s[0]), lab = document.getElementById(s[0] + "Val");
    if (el) el.value = calc[s[1]];
    if (lab) lab.textContent = s[6](calc[s[1]]);
  });
  document.querySelectorAll(".preset-btn").forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-preset") === calcPreset);
  });
}

function metricTile(label, value, note, valueCls, dark) {
  return '<div class="metric' + (dark ? " dark" : "") + '"><span class="metric-label">' + esc(label) + '</span><span class="metric-value ' + (valueCls || "") + '">' + esc(value) + '</span><span class="metric-note">' + esc(note) + "</span></div>";
}

function updateCalcResults() {
  var r = calcResults(calc);
  document.getElementById("calcResults").innerHTML =
    metricTile("Monthly revenue", rs(r.revenue), r.booked + " / " + r.capacity + " sessions booked") +
    metricTile("Monthly operating cost", rs(r.cost), "Rent + salaries + other") +
    metricTile("Monthly profit / (loss)", rs(r.profit), r.profit >= 0 ? "Profitable" : "Loss-making", r.profit >= 0 ? "text-good" : "text-bad", true) +
    metricTile("Break-even", r.beSessions + " sessions · " + r.beChildren + " children", "Payback: " + r.payback);
}

/* ---------- navigation ---------- */
var VIEW_MAP = { "chat": "view-chat", "market-research": "view-market", "competitors": "view-competitors", "feasibility": "view-feasibility", "location": "view-location", "services": "view-services", "reports": "view-reports" };
var VIEW_TITLES = { "chat": "Overview", "market-research": "Market Research", "competitors": "Competitors", "feasibility": "Feasibility", "location": "Location", "services": "Services", "reports": "Reports" };

function showView(path) {
  if (!VIEW_MAP[path]) path = "chat";
  var target = VIEW_MAP[path];
  Object.keys(VIEW_MAP).forEach(function (p) {
    var el = document.getElementById(VIEW_MAP[p]);
    if (el) el.classList.toggle("hidden", VIEW_MAP[p] !== target);
  });
  document.querySelectorAll("a[data-path]").forEach(function (a) {
    var on = a.getAttribute("data-path") === path;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  var t = document.getElementById("pageTitle"), c = document.getElementById("crumbTitle");
  if (t) t.textContent = VIEW_TITLES[path];
  if (c) c.textContent = VIEW_TITLES[path];
  var tab = document.querySelector('.tabs a[data-path="' + path + '"]');
  if (tab && tab.scrollIntoView) tab.scrollIntoView({ block: "nearest", inline: "center" });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ---------- mobile menu ---------- */
function buildMobileMenu() {
  var btn = document.getElementById("menuToggle");
  var aside = document.getElementById("appSidebar");
  var overlay = document.querySelector(".sidebar-overlay");
  if (!btn || !aside) return;
  function setOpen(open) {
    document.body.classList.toggle("sidebar-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  btn.addEventListener("click", function () { setOpen(!document.body.classList.contains("sidebar-open")); });
  if (overlay) overlay.addEventListener("click", function () { setOpen(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
  aside.addEventListener("click", function (e) { if (e.target.closest("a[data-path], li")) setOpen(false); });
}

/* ---------- city selector, suggestions, framework ---------- */
function buildCitySelector() {
  var sel = document.getElementById("citySelect");
  if (!sel) return;
  sel.innerHTML = PUNJAB_CITIES.map(function (c) {
    return '<option value="' + esc(c) + '"' + (c === DEFAULT_CITY ? " selected" : "") + ">" + esc(c) + "</option>";
  }).join("");
  sel.addEventListener("change", renderSuggested);
}

function renderSuggested() {
  var row = document.getElementById("suggestedRow");
  if (!row) return;
  var city = getSelectedCity();
  var qs = [city === "Faisalabad" ? "Is Madina Town, Faisalabad a good location for a centre?" : "Is " + city + " a good location for a centre?",
            "What are therapy fees in " + city + "?",
            "Calculate break-even for 4 therapists"];
  row.innerHTML = qs.map(function (q) { return '<button type="button" data-q="' + esc(q) + '">' + esc(q) + "</button>"; }).join("");
  row.querySelectorAll("button[data-q]").forEach(function (b) {
    b.addEventListener("click", function () { injectPrompt(b.getAttribute("data-q")); });
  });
}

var FRAMEWORK_GOTO = ["chat", "market-research", "competitors", "feasibility", "location", "reports", "reports"];
function activateFrameworkSteps() {
  document.querySelectorAll("aside ol li").forEach(function (li, i) {
    var path = FRAMEWORK_GOTO[i] || "chat";
    li.classList.add("framework-step");
    li.setAttribute("role", "button");
    li.setAttribute("tabindex", "0");
    li.setAttribute("title", "Open " + VIEW_TITLES[path]);
    li.addEventListener("click", function () { showView(path); });
    li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showView(path); } });
  });
}

/* ---------- live chat (Groq via n8n webhook) ---------- */
function injectPrompt(text) {
  var input = document.getElementById("userQueryInput");
  if (!input) return;
  input.value = text;
  input.focus();
  document.getElementById("chatForm").requestSubmit();
}

function appendBubble(html, who) {
  var stream = document.getElementById("chatStream");
  var row = document.createElement("div");
  row.className = "msg " + (who === "user" ? "msg-user" : "msg-ai");
  row.innerHTML = '<div class="bubble">' + html + "</div>";
  stream.appendChild(row);
  stream.scrollTop = stream.scrollHeight;
  return row;
}

function formatReply(text) {
  return esc(text).replace(/\n/g, "<br/>");
}

function handleQuerySubmit(event) {
  event.preventDefault();
  var input = document.getElementById("userQueryInput");
  var stream = document.getElementById("chatStream");
  if (!input || !stream) return;
  var query = input.value.trim();
  if (!query) return;
  appendBubble(esc(query), "user");
  input.value = "";
  var typing = appendBubble('<span class="dim">Thinking…</span>', "ai");
  fetch(WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message: query, city: getSelectedCity() })
  })
    .then(function (res) { return res.json(); })
    .then(function (data) {
      typing.remove();
      var reply = (data && data.reply) ? String(data.reply) : "";
      if (reply) appendBubble(formatReply(reply), "ai");
      else appendBubble('<span class="dim">The AI returned an empty reply. Please try again.</span>', "ai");
    })
    .catch(function () {
      typing.remove();
      appendBubble('<span class="dim">Could not reach the AI right now. Please check the connection and try again — no answer was generated.</span>', "ai");
    });
}

/* ---------- init ---------- */
document.addEventListener("DOMContentLoaded", function () {
  renderOverview();
  renderMarket();
  renderCompetitors();
  renderFeasibility();
  renderLocation();
  renderServices();
  renderReports();
  paintIcons();
  document.querySelectorAll("a[data-path]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); showView(a.getAttribute("data-path")); });
  });
  /* buttons that jump to a view (rendered inside cards) */
  document.addEventListener("click", function (e) {
    var g = e.target.closest("[data-goto]");
    if (g) showView(g.getAttribute("data-goto"));
  });
  var hdr = document.getElementById("headerReportBtn");
  if (hdr) hdr.addEventListener("click", generateReport);
  document.getElementById("chatForm").addEventListener("submit", handleQuerySubmit);
  buildMobileMenu();
  buildCitySelector();
  renderSuggested();
  activateFrameworkSteps();
  showView("chat");
});

/* ---------- report generation ---------- */
function reportRow(label, value) {
  return '<tr><td style="padding:8px 10px;border-bottom:1px solid #e4e4e7;font-weight:600;width:38%">' + esc(label) + '</td><td style="padding:8px 10px;border-bottom:1px solid #e4e4e7">' + esc(value) + "</td></tr>";
}

function buildReportHtml() {
  var r = calcResults(calc);
  var today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  var modelName = calcPreset === "custom" ? "custom settings" : PRESETS[calcPreset].label + " model";
  var css = "body{font-family:Inter,system-ui,sans-serif;color:#09090b;max-width:840px;margin:0 auto;padding:32px 24px;line-height:1.6}"
    + "h1{font-size:28px;margin:0 0 4px;letter-spacing:-.02em}h2{font-size:19px;border-bottom:2px solid #09090b;padding-bottom:6px;margin-top:36px}"
    + "h3{font-size:15px;margin:20px 0 6px}.sub{color:#71717a;font-size:13.5px}"
    + "table{width:100%;border-collapse:collapse;font-size:13.5px;margin:10px 0}"
    + "th{text-align:left;background:#f4f4f5;padding:8px 10px;border-bottom:2px solid #e4e4e7}"
    + "td{padding:8px 10px;border-bottom:1px solid #e4e4e7;vertical-align:top}"
    + ".badge{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;white-space:nowrap}"
    + ".badge.toverify{background:#fee2e2;color:#b91c1c}.badge.confirmed{background:#ccfbf1;color:#0f766e}"
    + ".badge.directory{background:#e0e7ff;color:#3730a3}.badge.news{background:#fce7f3;color:#9d174d}"
    + ".badge.assumption{background:#f4f4f5;color:#71717a}"
    + ".kpi{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}"
    + ".kpi div{border:1px solid #e4e4e7;border-radius:12px;padding:12px}"
    + ".kpi b{font-size:20px;display:block}.note{background:#fafafa;border-left:3px solid #09090b;padding:10px 14px;font-size:13.5px;margin:12px 0}"
    + "@media print{body{padding:0}}";
  function b(label) { return "<span class='badge " + badgeClass(label) + "'>" + esc(label) + "</span>"; }
  var h = "<!DOCTYPE html><html><head><meta charset='utf-8'><title>Childhood Development Centre Faisalabad — Feasibility Report</title><style>" + css + "</style></head><body>";
  h += "<h1>Childhood Development Centre, Faisalabad — Feasibility Report</h1>";
  h += '<p class="sub">Early Childhood Development &amp; Early Intervention Centre · Phase 1: Research &amp; Business Planning</p>';
  h += '<p class="sub">Report date: ' + esc(today) + " · Research date: " + esc(RESEARCH_DATE) + " · Sources: public websites, directories and news only — no site visits, calls, or review-mining yet.</p>";
  h += '<p class="note"><strong>How to read this report.</strong> Every figure carries a verification badge. <strong>Confirmed</strong> = official statistics or the provider itself. <strong>Directory</strong> = Marham / Oladoc listing. <strong>News report</strong> = press coverage. <strong>To verify</strong> = not published — needs a call or visit. Calculator inputs are <strong>Assumptions</strong>. No Faisalabad ECD market-size figure exists — it is not invented.</p>';

  h += "<h2>1. Executive Summary</h2>";
  h += '<div class="kpi">'
    + "<div><b>2.20 million</b> children under 10 in Faisalabad district " + b("Confirmed") + "</div>"
    + "<div><b>Rs 1,000–3,500</b> speech therapy fee range, Faisalabad " + b("Directory") + "</div>"
    + "<div><b>" + COMPETITORS.length + "</b> providers mapped (centres, clinics, public programmes) " + b("Directory") + "</div>"
    + "<div><b>59.4%</b> Punjab children aged 36–59 months developmentally on track " + b("Confirmed") + "</div></div>";
  h += "<p>No mapped provider publishes monthly package prices. The recommended first location is <strong>Madina Town</strong> (no speech therapist listed, hospitals already treat special-needs children), with People's Colony No 1 as the proven-demand alternative. "
    + "On the " + esc(modelName) + " (" + calc.therapists + " therapists, fee Rs " + calc.fee.toLocaleString("en-PK") + ", " + calc.occupancy + "% occupancy), monthly revenue is <strong>" + rs(r.revenue) + "</strong> against operating cost <strong>" + rs(r.cost) + "</strong> — a monthly <strong>" + (r.profit >= 0 ? "profit" : "loss") + " of " + rs(r.profit) + "</strong>. Break-even is <strong>" + r.beSessions + " sessions / month (" + r.beChildren + " active children)</strong>.</p>";

  h += "<h2>2. Market Research</h2>";
  h += "<h3>Key indicators</h3><table><tr><th>Indicator</th><th>Value</th><th>Status</th></tr>";
  INDICATORS.forEach(function (k) {
    h += "<tr><td>" + esc(k.label) + "<br><span class='sub'>" + esc(k.note) + "</span></td><td><strong>" + esc(k.value) + "</strong></td><td>" + b(k.badge) + "</td></tr>";
  });
  h += "</table>";
  h += "<h3>ECDI on-track — children aged 36–59 months</h3><table><tr><th>Province</th><th>On track</th></tr>";
  ECDI.forEach(function (x) { h += "<tr><td>" + esc(x.province) + "</td><td>" + x.pct + "%</td></tr>"; });
  h += "</table><p class='sub'>UNICEF MICS, n = 46,067 children, peer-reviewed analysis (MDPI Children). In Punjab roughly 4 in 10 children are NOT on track.</p>";
  h += "<h3>Faisalabad context</h3><ul>";
  FAISALABAD_CONTEXT.forEach(function (t) { h += "<li>" + esc(t) + "</li>"; });
  h += "</ul><h3>Pakistan context</h3><ul>";
  PAKISTAN_CONTEXT.forEach(function (t) { h += "<li>" + esc(t) + "</li>"; });
  h += "</ul><p><strong>Still to research:</strong> parent interviews · package prices from Little Voices &amp; Little Feats · Red Crescent CDC fee policy · paediatrician referral patterns · Faisalabad therapist salaries · commercial rent in Madina Town.</p>";

  h += "<h2>3. Competitor Analysis — " + COMPETITORS.length + " Faisalabad providers</h2>";
  h += "<table><tr><th>#</th><th>Provider</th><th>Area</th><th>Services</th><th>Fees</th><th>Status</th></tr>";
  COMPETITORS.forEach(function (c, i) {
    var fees = c.fees.map(function (f) { return esc(f.label) + ": <strong>" + esc(f.value) + "</strong>"; }).join("<br>");
    h += "<tr><td>" + (i + 1) + "</td><td><strong>" + esc(c.name) + "</strong><br><span class='sub'>" + esc(c.notes) + "<br>Source: " + esc(c.source) + "</span></td><td>" + esc(c.area) + "</td><td>" + c.services.map(esc).join(", ") + "</td><td>" + fees + "</td><td>" + b(c.badge) + "</td></tr>";
  });
  h += "</table>";
  h += "<h3>Pricing benchmark — published only, seen " + esc(RESEARCH_DATE) + "</h3><table><tr><th>Item</th><th>Value</th><th>Status</th></tr>";
  BENCHMARKS.forEach(function (x) {
    h += "<tr><td>" + esc(x.item) + " <span class='sub'>(" + esc(x.src) + ")</span></td><td><strong>" + esc(x.value) + "</strong></td><td>" + b(x.badge) + "</td></tr>";
  });
  h += "</table>";

  h += "<h2>4. Location Intelligence — 6 Faisalabad areas</h2>";
  h += "<p><strong>Recommendation (hypothesis to test): Madina Town first, People's Colony No 1 as alternative.</strong> Rent is deliberately NOT scored — no verified rent figure is used.</p>";
  h += "<table><tr><th>Area</th><th>Verdict</th><th>Mapped providers</th><th>Detail</th></tr>";
  LOCATIONS.forEach(function (l) {
    h += "<tr><td><strong>" + esc(l.area) + "</strong></td><td>" + esc(l.verdict) + "</td><td>" + esc(l.mapped) + "</td><td>" + esc(l.detail) + "</td></tr>";
  });
  h += "</table>";

  h += "<h2>5. Financial Feasibility</h2>";
  h += "<p>Model used at report time: <strong>" + (calcPreset === "custom" ? "Custom" : esc(PRESETS[calcPreset].label)) + "</strong>. Revenue = therapists × sessions/day × days × occupancy × fee. Cost = rent + therapists × salary + other monthly costs.</p>";
  h += "<table>"
    + reportRow("One-time setup", rs(calc.setup))
    + reportRow("Monthly rent (placeholder — replace with a verified figure)", rs(calc.rent))
    + reportRow("Therapists", String(calc.therapists))
    + reportRow("Salary per therapist / month (assumption)", rs(calc.salary))
    + reportRow("Other monthly costs (assumption)", rs(calc.other))
    + reportRow("Fee per session", rs(calc.fee))
    + reportRow("Sessions / therapist / day", String(calc.sessionsPerDay))
    + reportRow("Working days / month", String(calc.days))
    + reportRow("Occupancy", calc.occupancy + "%")
    + reportRow("Sessions / child / month", String(calc.sessionsPerChild))
    + "</table>";
  h += "<table>"
    + reportRow("Monthly revenue", rs(r.revenue) + "  (" + r.booked + " / " + r.capacity + " sessions booked)")
    + reportRow("Monthly operating cost", rs(r.cost))
    + reportRow("Monthly profit / (loss)", rs(r.profit))
    + reportRow("Break-even", r.beSessions + " sessions / month · " + r.beChildren + " active children")
    + reportRow("Payback", r.payback)
    + "</table>";
  h += "<h3>Revenue lines a full model would add</h3><table><tr><th>Line</th><th>Indicative figure</th><th>Status</th></tr>";
  REVENUE_LINES.forEach(function (x) { h += "<tr><td>" + esc(x[0]) + "</td><td>" + esc(x[1]) + "</td><td>" + esc(x[2]) + "</td></tr>"; });
  h += "</table>";

  h += "<h2>6. Services Blueprint — 12 services</h2>";
  h += "<p><strong>Clinical boundary:</strong> never recommend diagnosing or treating a child without qualified professionals; individual treatment plans require approval by qualified specialists.</p>";
  h += "<table><tr><th>Service</th><th>Type</th><th>Professional</th><th>Seen in Faisalabad</th></tr>";
  SERVICES.forEach(function (s) {
    h += "<tr><td><strong>" + esc(s.name) + "</strong></td><td>" + esc(s.type) + "</td><td>" + esc(s.pro) + "</td><td>" + esc(s.seen) + "</td></tr>";
  });
  h += "</table>";

  h += "<h2>7. Sources &amp; Limitations</h2>";
  h += "<p>All sources retrieved " + esc(RESEARCH_DATE) + ".</p><ul>";
  SOURCES.forEach(function (s) { h += "<li><a href='" + esc(s.url) + "'>" + esc(s.name) + "</a> — " + esc(s.url) + "</li>"; });
  h += "</ul>";
  h += "<p class='sub'>Limitations: no Faisalabad ECD market-size figure exists; no verified rent or salary figures; directory fees are per consultation and may differ from therapy-programme fees; parent interviews not yet done. Figures labelled To verify need a call or visit before they are used in a decision.</p>";
  h += "<hr><p class='sub'>Generated from the Childhood Development Centre — Consultancy Brain dashboard (Phase 1, Faisalabad).</p>";
  h += "</body></html>";
  return h;
}

function generateReport() {
  var status = document.getElementById("reportStatus");
  try {
    var html = buildReportHtml();
    var blob = new Blob([html], { type: "text/html;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "CDC-Faisalabad-Feasibility-Report.html";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
    if (status) status.textContent = "Report downloaded. Open it in a browser and use Print → Save as PDF for a PDF copy.";
  } catch (e) {
    if (status) status.textContent = "Could not generate the report: " + e.message;
  }
}
