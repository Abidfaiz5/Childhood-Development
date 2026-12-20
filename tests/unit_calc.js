// Unit tests for app.js pure logic — run: node tests/unit_calc.js js/app.js
const fs = require("fs"), vm = require("vm"), assert = require("assert");
const src = fs.readFileSync(process.argv[2], "utf8");
const ctx = { document: { addEventListener() {}, getElementById() { return null; } }, window: {}, console };
vm.createContext(ctx);
vm.runInContext(src + "\n;this.__x={mainFee,BENCHMARKS,badgeClass,calcResults,esc,rs,PRESETS,COMPETITORS,SOURCES,SERVICES,LOCATIONS};", ctx);
const { mainFee, BENCHMARKS, badgeClass, calcResults, esc, rs, PRESETS, COMPETITORS, SOURCES, SERVICES, LOCATIONS } = ctx.__x;
let pass = 0, fail = 0;
function t(name, fn) { try { fn(); pass++; console.log("PASS", name); } catch (e) { fail++; console.log("FAIL", name, "—", e.message); } }

t("Standard: revenue 648,000", () => assert.strictEqual(calcResults(PRESETS.standard).revenue, 648000));
t("Standard: cost 810,000", () => assert.strictEqual(calcResults(PRESETS.standard).cost, 810000));
t("Standard: profit -162,000", () => assert.strictEqual(calcResults(PRESETS.standard).profit, -162000));
t("Standard: break-even 324 sessions / 41 children", () => { const r = calcResults(PRESETS.standard); assert.strictEqual(r.beSessions, 324); assert.strictEqual(r.beChildren, 41); });
t("Standard: capacity 432, booked 259", () => { const r = calcResults(PRESETS.standard); assert.strictEqual(r.capacity, 432); assert.strictEqual(r.booked, 259); });
t("Standard: break-even utilisation = 75% (matches index.html card)", () => { const r = calcResults(PRESETS.standard); assert.strictEqual(Math.round(r.beSessions / r.capacity * 100), 75); });
t("Lean: numbers", () => { const r = calcResults(PRESETS.lean); assert.strictEqual(r.revenue, 2*6*24*0.55*2000); assert.strictEqual(r.cost, 120000+200000+150000); });
t("Package: numbers", () => { const r = calcResults(PRESETS.package); assert.strictEqual(r.revenue, 4*5*24*0.7*3000); assert.strictEqual(r.cost, 250000+4*130000+300000); });
t("Payback string when profitable", () => { const s = Object.assign({}, PRESETS.standard, { occupancy: 90 }); const r = calcResults(s); assert.ok(r.profit > 0); assert.strictEqual(r.payback, (s.setup / r.profit).toFixed(1) + " months"); });
t("INFO: which presets are profitable", () => { for (const k in PRESETS) console.log("   ", k, "profit =", calcResults(PRESETS[k]).profit); });
t("Loss -> 'No payback' text", () => assert.strictEqual(calcResults(PRESETS.standard).payback, "No payback at these settings"));
t("Profit exactly 0 -> no payback (no divide-by-zero)", () => { const s = Object.assign({}, PRESETS.standard, { rent: 0, other: 0, salary: 0, occupancy: 0 }); const r = calcResults(s); assert.strictEqual(r.profit, 0); assert.strictEqual(r.payback, "No payback at these settings"); });
t("Slider extremes give finite numbers", () => { const s = { setup: 10000000, rent: 600000, therapists: 10, salary: 250000, other: 800000, fee: 1000, sessionsPerDay: 10, days: 26, occupancy: 100, sessionsPerChild: 4 }; const r = calcResults(s); Object.values(r).forEach(v => { if (typeof v === "number") assert.ok(isFinite(v)); }); });
t("Presets fit inside slider ranges", () => {
  const ranges = { setup:[0,1e7], rent:[50000,600000], therapists:[1,10], salary:[60000,250000], other:[50000,800000], fee:[1000,6000], sessionsPerDay:[2,10], days:[20,26], occupancy:[10,100], sessionsPerChild:[4,16] };
  for (const [k, p] of Object.entries(PRESETS)) for (const [f, [lo, hi]] of Object.entries(ranges)) assert.ok(p[f] >= lo && p[f] <= hi, k + "." + f + "=" + p[f]);
});
t("esc() blocks HTML/XSS", () => { assert.strictEqual(esc('<img src=x onerror="a">'), "&lt;img src&#61;x onerror&#61;&quot;a&quot;&gt;"); assert.ok(!/[<>"]/.test(esc("<script>\"'"))); });
t("rs() formatting", () => assert.ok(/^Rs 648,000$/.test(rs(648000)), rs(648000)));
t("10 competitors (UI says '/ 10')", () => assert.strictEqual(COMPETITORS.length, 10));
t("12 services", () => assert.strictEqual(SERVICES.length, 12));
t("6 locations", () => assert.strictEqual(LOCATIONS.length, 6));
t("List fee never contradicts a 'To verify' badge", () => {
  COMPETITORS.forEach(c => { if (badgeClass(c.badge) === "toverify") assert.strictEqual(mainFee(c), "To verify", c.name); });
  assert.strictEqual(COMPETITORS.filter(c => mainFee(c) !== "To verify").length, 6);
});
t("No Lahore provider or area left in Faisalabad data", () => {
  const blob = JSON.stringify([COMPETITORS, LOCATIONS, SERVICES]);
  assert.ok(!/Lahore|Johar|DHA|Bahria|Gulberg II/.test(blob), "Lahore reference found");
});
t("Every competitor source has a URL in SOURCES", () => {
  const names = new Set(SOURCES.map(s => s.name));
  COMPETITORS.forEach(c => assert.ok(names.has(c.source), "missing source: " + c.source));
});
t("Benchmarks: min <= max and inside chart scale", () => BENCHMARKS.forEach(b => assert.ok(b.min <= b.max && b.max <= 4000, b.item)));
t("All SOURCES urls are https", () => SOURCES.forEach(s => assert.ok(s.url.startsWith("https://"), s.url)));
t("Competitor badges have a report CSS class", () => {
  const known = ["toverify","confirmed","directory","news","assumption"];
  const bad = COMPETITORS.map(c => badgeClass(c.badge)).filter(b => !known.includes(b));
  assert.strictEqual(badgeClass("Fees to verify"), "toverify"); assert.strictEqual(badgeClass("Fee confirmed"), "confirmed"); assert.strictEqual(badgeClass("News report"), "news");
  assert.deepStrictEqual([...new Set(bad)], []);
});
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
