const test = require("node:test"), assert = require("node:assert/strict");
const C = require("../core.js");
let n = 0;
const P = (name, o = {}) => ({ id: String(++n), name, alias_list: [], urls: [], stash_ids: [], custom_fields: {}, ...o });
const SDB = "https://stashdb.org/graphql", TPDB = "https://theporndb.net/graphql";
const id = (endpoint, stash_id) => ({ endpoint, stash_id });
const one = (a, b, ...rest) => C.findPairs([a, b, ...rest]).find((p) => p.key === C.pairKey(a.id, b.id));

test("same site id is very likely, whatever the names", () => {
  assert.equal(one(P("Ada Testa", { stash_ids: [id(SDB, "x1")] }), P("Zoe Sample", { stash_ids: [id(SDB, "x1")] })).level, "sure");
});
test("a StashDB address counts as an id", () => {
  const u = "11111111-2222-3333-4444-555555555555";
  const p = one(P("Ada Testa", { stash_ids: [id(SDB, u)] }), P("Zoe Sample", { urls: ["https://stashdb.org/performers/" + u] }));
  assert.equal(p.reasons[0].type, "id");
});
test("two records on one site are two people, even with one name", () => {
  const p = one(P("Ada Testa", { stash_ids: [id(SDB, "x1")] }), P("ada testa", { disambiguation: "2", stash_ids: [id(SDB, "x2")] }));
  assert.equal(p.level, "unlikely");
  assert.ok(p.blocked);
});
test("a different record on one site weighs more than a shared one on the other", () => {
  const p = one(P("Ada Testa", { stash_ids: [id(SDB, "x1"), id(TPDB, "7")] }), P("Ada Testa", { stash_ids: [id(SDB, "x2"), id(TPDB, "7")] }));
  assert.equal(p.level, "unlikely");
});
test("a first name alone never makes a pair", () => {
  assert.equal(one(P("Ada"), P("Ada", { disambiguation: "blonde" })), undefined);
  assert.equal(one(P("Ada Testa", { alias_list: ["Ada"] }), P("Ada Sample", { alias_list: ["ada"] })), undefined);
  assert.equal(one(P("Ada", { country: "FR" }), P("Ada", { country: "FR" })), undefined);
  assert.equal(one(P("Ada", { birthdate: "1990-01-01" }), P("Ada", { birthdate: "1990-01-01" })), undefined);
  assert.ok(one(P("Ada", { birthdate: "1990-05-02" }), P("Ada", { birthdate: "1990-05-02" })));
});
test("accents, case, spaces, dots and word order", () => {
  assert.equal(one(P("Zoé Sample"), P("zoe sample")).reasons[0].type, "name");
  assert.ok(one(P("Ada Testa"), P("AdaTesta")));
  assert.ok(one(P("J.D. Testa"), P("JD Testa")));
  assert.equal(one(P("Ada Testa"), P("Testa Ada")).reasons[0].type, "order");
});
test("Japanese marks are not dropped", () => {
  assert.equal(one(P("はな かた"), P("ばな がた")), undefined);
});
test("name found in the aliases", () => {
  assert.equal(one(P("Ada Testa"), P("Zoe Sample", { alias_list: ["Ada Testa"] })).level, "likely");
});
test("birth date and country against", () => {
  const good = one(P("Ada Testa", { birthdate: "1990-05-02", country: "FR" }), P("Ada Testa", { birthdate: "1990-05-02", country: "FR" }));
  const bad = one(P("Ada Testa", { birthdate: "1990-05-02", country: "FR" }), P("Ada Testa", { birthdate: "1984-05-02", country: "US" }));
  assert.equal(good.level, "sure");
  assert.equal(bad.level, "unlikely");
  assert.deepEqual(bad.against.map((r) => r.type), ["birth", "country"]);
  assert.equal(one(P("Ada Testa", { country: "US" }), P("Ada Testa", { country: "United States" })).against.length, 0);
});
test("dates known only in part", () => {
  assert.equal(C.compareDates("1990-01-01", "1990-07-14"), "near");
  assert.equal(C.compareDates("1990", "1990-07-14"), "near");
  assert.equal(C.compareDates("1990-07", "1990-08-14"), "different");
  assert.equal(C.compareDates("", "1990"), null);
});
test("names one letter apart need the same birth date", () => {
  assert.equal(one(P("Ada Testa"), P("Ada Testta")), undefined);
  assert.ok(one(P("Ada Testa", { birthdate: "1990-05-02" }), P("Ada Testta", { birthdate: "1990-05-02" })));
  assert.equal(one(P("Ada Testa", { birthdate: "1990-05-02" }), P("Zoe Sample", { birthdate: "1990-05-02" })), undefined);
  assert.ok(C.oneLetterApart("abcd", "abdc") && C.oneLetterApart("abcd", "abd") && !C.oneLetterApart("abcd", "badc"));
});
test("addresses", () => {
  assert.equal(C.cleanUrl("https://www.Twitter.com/AdaTesta/?s=20&utm_source=q&lang=fr"), "x.com/adatesta?s=20");
  assert.equal(C.cleanUrl("instagram.com/ada.testa/?igsh=abc"), "instagram.com/ada.testa");
  assert.notEqual(C.cleanUrl("https://site.test/p?id=1"), C.cleanUrl("https://site.test/p?id=2"));
  assert.equal(C.cleanUrl("https://site.test/"), "");
  assert.equal(C.cleanUrl("not a url at all"), "");
});
test("an address shared by three people proves nothing", () => {
  const urls = ["https://agency.test/models"];
  assert.equal(C.findPairs([P("A One", { urls }), P("B Two", { urls }), P("C Three", { urls })]).length, 0);
  assert.equal(one(P("A One", { urls }), P("B Two", { urls })).level, "sure");
});
test("no choice made: nothing of the kept record changes, empty fields are filled", () => {
  const a = P("Ada Testa", { alias_list: ["AT"], country: "FR", urls: ["https://x.com/ada"], stash_ids: [id(SDB, "1")], custom_fields: { a: 1 } });
  const b = P("Ada T", { alias_list: ["at", "Ada Testa", "Third"], country: "BE", height_cm: 170, favorite: true, details: "",
    urls: ["https://twitter.com/ada/", "https://site.test/ada"], stash_ids: [id(SDB, "2"), id(TPDB, "3")], custom_fields: { a: 2, b: 0 } });
  const p = C.plan(a, b, C.choices(a, b));
  assert.deepEqual(p.values, { id: a.id, alias_list: ["AT", "Ada T", "Third"], height_cm: 170, custom_fields: { partial: { b: 0 } },
    urls: ["https://x.com/ada", "https://site.test/ada"], stash_ids: [id(SDB, "1"), id(TPDB, "3")], favorite: true });
  assert.equal(p.after, null);
  assert.deepEqual(p.lost.map((l) => l.field), ["country", "custom:a", "stash_id"]);
});
test("the name of the other record is only taken once it is gone", () => {
  const a = P("Ada T", { image_path: "/p/1/image?t=1&default=true" }), b = P("Ada Testa", { disambiguation: "blonde", image_path: "/p/2/image?t=1" });
  const rows = C.choices(a, b);
  rows.find((r) => r.field === "name").use = "other";
  const p = C.plan(a, b, rows);
  assert.ok(!("name" in p.values) && !("disambiguation" in p.values));
  assert.deepEqual(p.after, { id: a.id, name: "Ada Testa", alias_list: ["Ada T"], disambiguation: "blonde" });
  assert.equal(p.image, b.image_path);
});
test("which record is proposed", () => {
  const a = P("A", { scene_count: 9 }), b = P("B", { stash_ids: [id(SDB, "1")] }), c = P("C", { scene_count: 9 });
  assert.equal(C.better(a, b), b);
  assert.equal(C.better(c, a), a);
});
test("set aside pairs", () => {
  const s = C.parsePairs("1-2, 2-10,junk");
  assert.equal(C.formatPairs(s), "1-2,2-10");
  assert.equal(C.pairKey("10", "9"), "9-10");
  assert.equal(C.formatPairs(C.movePairs(s, "2", "11")), "1-11,10-11");
  assert.equal(C.formatPairs(C.movePairs(s, "2", "1")), "1-10");
});
test("20,000 performers in reasonable time", () => {
  const list = Array.from({ length: 20000 }, (_, i) => P(`Name${i} Family${i % 500}`, { alias_list: ["Ada", `Alias${i}`], birthdate: `19${60 + (i % 40)}-0${1 + (i % 9)}-1${i % 10}` }));
  const t = Date.now();
  C.findPairs(list);
  assert.ok(Date.now() - t < 5000, `${Date.now() - t} ms`);
});
