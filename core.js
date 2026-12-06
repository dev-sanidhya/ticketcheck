function day(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) : NaN; }
function check(ev) {
  var f = [], tiers = ev.tiers || [], sold = ev.sold || {}, add = function (sev, rule, msg) { f.push({ sev: sev, rule: rule, msg: msg }); };
  var total = tiers.reduce(function (a, t) { return a + t.quantity; }, 0);
  if (ev.capacity && total > ev.capacity) add('high', 'Oversell risk', 'Tier quantities add up to ' + total + ' but capacity is ' + ev.capacity + ' (' + (total - ev.capacity) + ' too many).');
  tiers.forEach(function (t) {
    var s = day(t.saleStart), e = day(t.saleEnd);
    if (isNaN(s) || isNaN(e)) add('high', 'Bad dates', t.name + ' needs saleStart and saleEnd as YYYY-MM-DD.');
    else if (e < s) add('high', 'Window ends before it starts', t.name + ' ends ' + t.saleEnd + ' before it starts ' + t.saleStart + '.');
    if ((sold[t.name] || 0) > t.quantity) add('high', 'Sold past quantity', t.name + ' has sold ' + sold[t.name] + ' of ' + t.quantity + '.');
    if (t.price === 0) add('low', 'Free tier', t.name + ' is free. Confirm that is intended.');
  });
  var gen = tiers.filter(function (t) { return !/vip/i.test(t.name) && !isNaN(day(t.saleStart)) && !isNaN(day(t.saleEnd)); }).sort(function (a, b) { return day(a.saleStart) - day(b.saleStart); });
  for (var i = 1; i < gen.length; i++) {
    var p = gen[i - 1], c = gen[i];
    if (day(c.saleStart) <= day(p.saleEnd)) add('medium', 'Overlapping windows', p.name + ' and ' + c.name + ' overlap by ' + (day(p.saleEnd) - day(c.saleStart) + 1) + ' day(s).');
    else if (day(c.saleStart) - day(p.saleEnd) > 1) add('low', 'Gap in sales', 'No tier is on sale between ' + p.saleEnd + ' and ' + c.saleStart + '.');
    if (c.price < p.price) add('medium', 'Later tier is cheaper', c.name + ' (' + c.price + ') costs less than ' + p.name + ' (' + p.price + '), which punishes early buyers.');
  }
  tiers.forEach(function (t) { if (t.quantity && (sold[t.name] || 0) >= t.quantity && (sold[t.name] || 0) === t.quantity) add('low', 'Sold out', t.name + ' is sold out. Consider whether to release more.'); });
  var potential = tiers.reduce(function (a, t) { return a + t.price * t.quantity; }, 0), revenue = tiers.reduce(function (a, t) { return a + t.price * (sold[t.name] || 0); }, 0);
  var order = { high: 0, medium: 1, low: 2 }; f.sort(function (a, b) { return order[a.sev] - order[b.sev]; });
  return { findings: f, total: total, potential: potential, revenue: revenue, soldTotal: Object.keys(sold).reduce(function (a, k) { return a + sold[k]; }, 0) };
}
function run(inputs) {
  var ev; try { ev = JSON.parse(inputs[0]); } catch (e) { return { error: 'The event setup must be valid JSON: ' + e.message }; }
  if (!ev || !Array.isArray(ev.tiers) || !ev.tiers.length) return { error: 'Expected {"capacity": n, "tiers": [...], "sold": {...}}.' };
  var r = check(ev);
  return {
    stats: [['tickets sold', r.soldTotal], ['capacity', ev.capacity || 'not set'], ['revenue so far', r.revenue], ['potential revenue', r.potential]],
    table: { head: ['Tier', 'Price', 'Quantity', 'Sold', 'Sell-through'], rows: ev.tiers.map(function (t) { var s = (ev.sold || {})[t.name] || 0; return [t.name, t.price, t.quantity, s, Math.round(s / t.quantity * 100) + '%']; }) },
    items: r.findings.length ? r.findings.map(function (x) { return { sev: x.sev, title: x.rule, text: x.msg }; }) : [{ sev: 'ok', title: 'The tiers are consistent', text: 'No overselling, overlaps or price-order problems.' }]
  };
}
var SAMPLE_INPUTS = [JSON.stringify({ capacity: 500, tiers: [{ name: 'Early bird', price: 20, quantity: 150, saleStart: '2026-12-01', saleEnd: '2026-12-10' }, { name: 'Regular', price: 35, quantity: 250, saleStart: '2026-12-08', saleEnd: '2026-12-20' }, { name: 'Late', price: 30, quantity: 150, saleStart: '2026-12-21', saleEnd: '2026-12-25' }, { name: 'VIP', price: 80, quantity: 50, saleStart: '2026-12-01', saleEnd: '2026-12-25' }], sold: { 'Early bird': 150, Regular: 100, Late: 0, VIP: 55 } }, null, 1)];
