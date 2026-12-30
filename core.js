// Comparison and merge rules. No network, no page: everything here is tested with node.
(() => {
  const LEVELS = { sure: 75, likely: 45 };

  const fold = (s) =>
    (s || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .normalize("NFC")
      .toLowerCase();
  const words = (s) => fold(s).replace(/['’`.]/g, "").match(/[\p{L}\p{N}\p{M}]+/gu) || [];
  const compact = (s) => words(s).join("");

  const TRACKING = /^(utm_.*|igsh|igshid|fbclid|gclid|ref|ref_src|ref_url|lang|hl|si)$/i;
  // The address without what changes from one copy to another; "" when it names no page.
  function cleanUrl(url) {
    let u;
    try {
      u = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(url) ? url : "https://" + url);
    } catch {
      return "";
    }
    if (!/^https?:$/.test(u.protocol)) return "";
    let host = u.hostname.replace(/^(www|m|mobile)\./, "");
    if (host === "twitter.com") host = "x.com";
    const path = u.pathname.replace(/\/+/g, "/").replace(/\/$/, "");
    const query = [...u.searchParams].filter(([k]) => !TRACKING.test(k)).map((p) => p.join("=")).sort().join("&");
    if (!path && !query) return "";
    return (host + path + (query ? "?" + query : "")).toLowerCase();
  }

  const host = (endpoint) => {
    try {
      return new URL(endpoint).hostname.replace(/^www\./, "");
    } catch {
      return endpoint;
    }
  };

  // site -> set of record numbers, also read from StashDB addresses.
  function siteIds(p) {
    const out = new Map();
    const add = (site, id) => out.set(site, (out.get(site) || new Set()).add(id.toLowerCase()));
    for (const s of p.stash_ids || []) add(host(s.endpoint), s.stash_id);
    for (const url of p.urls || []) {
      const m = /^(?:https?:\/\/)?(?:www\.)?stashdb\.org\/performers\/([0-9a-f-]{36})/i.exec(url);
      if (m) add("stashdb.org", m[1]);
    }
    return out;
  }

  // "1990", "1990-05", "1990-05-12". The first of January is how sites write "only the year is known".
  function dateParts(d) {
    const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/.exec(d || "");
    if (!m) return [];
    const parts = m.slice(1).filter(Boolean);
    return parts.length === 3 && parts[1] === "01" && parts[2] === "01" ? parts.slice(0, 1) : parts;
  }
  // "same" (full date), "near" (what is known agrees), "different" or null (unknown)
  function compareDates(a, b) {
    const x = dateParts(a), y = dateParts(b), n = Math.min(x.length, y.length);
    if (!n) return null;
    for (let i = 0; i < n; i++) if (x[i] !== y[i]) return "different";
    return n === 3 ? "same" : "near";
  }

  const code = (c) => (/^[a-z]{2}$/i.test((c || "").trim()) ? c.trim().toUpperCase() : null);
  function compareCountries(a, b) {
    if (!a || !b) return null;
    if (fold(a.trim()) === fold(b.trim())) return "same";
    return code(a) && code(b) ? "different" : null;
  }

  // One letter added, removed, replaced, or two neighbours swapped.
  function oneLetterApart(a, b) {
    if (a === b || Math.abs(a.length - b.length) > 1) return false;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length)
      return a.slice(i + 1) === b.slice(i + 1) ||
        (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }

  const pairKey = (a, b) => (Number(a) < Number(b) ? `${a}-${b}` : `${b}-${a}`);

  function prepare(p) {
    const names = new Map(); // compact form -> {text, main, full}
    const add = (text, main) => {
      const w = words(text), key = w.join("");
      if (key.length < 2) return;
      const old = names.get(key);
      if (old) old.full = old.full || w.length > 1;
      else names.set(key, { text, main, full: w.length > 1, sorted: [...w].sort().join(" ") });
    };
    add(p.name, true);
    for (const a of p.alias_list || []) add(a, false);
    return { p, names, urls: new Map((p.urls || []).map((u) => [cleanUrl(u), u]).filter(([k]) => k)), ids: siteIds(p) };
  }

  // The best reason to believe two names are one, or null.
  function compareNames(a, b) {
    let best = null;
    const keep = (points, type, x, y) => {
      if (!best || points > best.points) best = { points, type, a: x.text, b: y.text };
    };
    for (const [key, x] of a.names) {
      const y = b.names.get(key);
      if (y) {
        // "Jane" on both sides says nothing; "Jane Doe" and "janedoe" do.
        if (!x.full && !y.full) keep(20, "firstName", x, y);
        else if (x.main && y.main) keep(60, "name", x, y);
        else if (x.main || y.main) keep(55, "nameAlias", x, y);
        else keep(40, "alias", x, y);
      }
    }
    if (best && best.points >= 40) return best;
    for (const x of a.names.values())
      for (const y of b.names.values()) {
        if (!x.full || !y.full) continue;
        if (x.sorted === y.sorted) keep(x.main || y.main ? 50 : 40, "order", x, y);
        else if ((x.main || y.main) && oneLetterApart(compact(x.text), compact(y.text)) && compact(x.text).length >= 7)
          keep(20, "near", x, y);
      }
    return best;
  }

  const gender = (g) => (g || "").replace("TRANSGENDER_", "TRANS ");

  function judge(a, b, crowdedUrls = new Set()) {
    const reasons = [], against = [];
    let strongest = 0, extra = 0, blocked = false;
    const good = (points, reason) => {
      reasons.push(reason);
      if (points > strongest) [strongest, points] = [points, strongest];
      if (points) extra += 10;
    };
    for (const [site, ids] of a.ids) {
      const other = b.ids.get(site);
      if (!other) continue;
      if ([...ids].some((i) => other.has(i))) good(100, { type: "id", site });
      else {
        blocked = true;
        against.push({ type: "id", site });
      }
    }
    for (const [key, url] of a.urls)
      if (b.urls.has(key) && !crowdedUrls.has(key) && !reasons.some((r) => r.type === "url")) good(80, { type: "url", url });
    const name = compareNames(a, b);
    if (name) good(name.points, name);
    if (!strongest) return null;

    let score = Math.min(100, strongest + extra);
    const birth = compareDates(a.p.birthdate, b.p.birthdate);
    if (birth === "same") {
      score += 25;
      reasons.push({ type: "birth", value: a.p.birthdate });
    } else if (birth === "near") score += 5;
    else if (birth === "different") {
      score -= 40;
      against.push({ type: "birth", a: a.p.birthdate, b: b.p.birthdate });
    }
    // Weak names never stand alone: they need the very same birth date.
    if (strongest <= 20 && birth !== "same") return null;
    const country = compareCountries(a.p.country, b.p.country);
    if (country === "same") {
      score += 5;
      reasons.push({ type: "country", value: a.p.country });
    } else if (country === "different") {
      score -= 20;
      against.push({ type: "country", a: a.p.country, b: b.p.country });
    }
    if (a.p.gender && b.p.gender && a.p.gender !== b.p.gender) {
      score -= 20;
      against.push({ type: "gender", a: gender(a.p.gender), b: gender(b.p.gender) });
    }
    if (a.p.disambiguation && b.p.disambiguation && fold(a.p.disambiguation) !== fold(b.p.disambiguation)) {
      score -= 20;
      against.push({ type: "disambiguation", a: a.p.disambiguation, b: b.p.disambiguation });
    }
    if (blocked) score -= 60;
    score = Math.max(0, Math.min(100, score));
    const level = blocked || score < 25 ? "unlikely" : score >= LEVELS.sure ? "sure" : score >= LEVELS.likely ? "likely" : "check";
    return { key: pairKey(a.p.id, b.p.id), a: a.p, b: b.p, score, level, blocked, reasons, against };
  }

  function findPairs(performers) {
    const all = performers.map(prepare);
    const buckets = new Map();
    const put = (key, i) => (buckets.has(key) ? buckets.get(key).add(i) : buckets.set(key, new Set([i])));
    all.forEach((x, i) => {
      for (const [site, ids] of x.ids) for (const id of ids) put(`id ${site} ${id}`, i);
      for (const url of x.urls.keys()) put(`url ${url}`, i);
      for (const [key, n] of x.names) {
        put(`name ${key}`, i);
        if (n.full) put(`name ${n.sorted}`, i);
      }
      if (dateParts(x.p.birthdate).length === 3) put(`birth ${x.p.birthdate}`, i);
    });
    // A page carried by three people or more is a studio or an agency, not a person.
    const crowdedUrls = new Set();
    for (const [key, set] of buckets) if (key.startsWith("url ") && set.size > 2) crowdedUrls.add(key.slice(4));
    const seen = new Set(), pairs = [];
    for (const [key, set] of buckets) {
      if (set.size < 2 || (key.startsWith("url ") && set.size > 2)) continue;
      // One-word names shared by a crowd only cost time; the birth date bucket still finds the real ones.
      if (key.startsWith("name ") && set.size > 30) continue;
      const list = [...set];
      for (let i = 0; i < list.length; i++)
        for (let j = i + 1; j < list.length; j++) {
          const id = pairKey(all[list[i]].p.id, all[list[j]].p.id);
          if (seen.has(id)) continue;
          seen.add(id);
          const pair = judge(all[list[i]], all[list[j]], crowdedUrls);
          if (pair) pairs.push(pair);
        }
    }
    return pairs.sort((x, y) => y.score - x.score || Number(x.a.id) - Number(y.a.id) || Number(x.b.id) - Number(y.b.id));
  }

  // ---- merge ----

  const FIELDS = ["disambiguation", "gender", "birthdate", "death_date", "ethnicity", "country", "eye_color", "hair_color",
    "height_cm", "weight", "measurements", "fake_tits", "penis_length", "circumcised", "career_start", "career_end",
    "tattoos", "piercings", "details", "rating100", "ignore_auto_tag"];
  const empty = (v) => v === null || v === undefined || v === "";
  const sum = (p) => (p.scene_count || 0) + (p.image_count || 0) + (p.gallery_count || 0);

  // The record proposed as the one to keep: more site ids, then more content, then the oldest.
  const better = (a, b) =>
    ((b.stash_ids || []).length - (a.stash_ids || []).length || sum(b) - sum(a) || Number(a.id) - Number(b.id)) <= 0 ? a : b;

  const hasImage = (p) => !!p.image_path && !/[?&]default=true/.test(p.image_path);

  // The fields where the user may choose. use: "keep" or "other".
  function choices(keep, other) {
    const rows = [];
    const row = (field, a, b, extra) => {
      if (empty(b) || String(a) === String(b)) return;
      rows.push({ field, keep: empty(a) ? null : a, other: b, use: empty(a) ? "other" : "keep", ...extra });
    };
    row("name", keep.name, other.name);
    for (const f of FIELDS) row(f, keep[f], other[f]);
    const cf = other.custom_fields || {};
    for (const k of Object.keys(cf).sort()) {
      const mine = (keep.custom_fields || {})[k];
      if (empty(cf[k]) || JSON.stringify(mine) === JSON.stringify(cf[k])) continue;
      rows.push({ field: "custom:" + k, custom: k, keep: empty(mine) ? null : mine, other: cf[k], use: empty(mine) ? "other" : "keep" });
    }
    if (hasImage(other)) rows.push({ field: "image", image: true, keep: hasImage(keep) ? keep.image_path : null, other: other.image_path, use: hasImage(keep) ? "keep" : "other" });
    return rows;
  }

  function uniqueNames(list, except) {
    const seen = new Set([except.trim().toLowerCase()]);
    return list.map((s) => s.trim()).filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
  }

  // What Stash is asked to do. Stash itself only moves scenes, images, galleries and tags, then deletes the
  // other record: every other value has to be sent. `after` exists because the kept record cannot take the
  // name of the other one before that one is gone.
  function plan(keep, other, rows) {
    const picked = rows.filter((r) => r.use === "other");
    const pick = (f) => picked.find((r) => r.field === f);
    const values = { id: keep.id };
    const lost = rows
      .filter((r) => !r.image && r.field !== "name" && r.use === "keep")
      .map((r) => ({ field: r.field, value: r.other }))
      .concat(picked.filter((r) => !r.image && r.field !== "name" && !empty(r.keep)).map((r) => ({ field: r.field, value: r.keep })));

    const name = pick("name") ? other.name : keep.name;
    // An alias that is the other name in another case takes the spelling of the name.
    const spelled = (a) => (a.toLowerCase() === other.name.toLowerCase() ? other.name : a);
    const everyName = [...(keep.alias_list || []).map(spelled), keep.name, other.name, ...(other.alias_list || [])];
    values.alias_list = uniqueNames(everyName, keep.name);

    for (const f of FIELDS) if (f !== "disambiguation" && pick(f)) values[f] = other[f];
    const custom = picked.filter((r) => r.custom);
    if (custom.length) values.custom_fields = { partial: Object.fromEntries(custom.map((r) => [r.custom, r.other])) };

    const urls = [...(keep.urls || [])], known = new Set(urls.map((u) => cleanUrl(u) || u));
    for (const u of other.urls || []) {
      const k = cleanUrl(u) || u;
      if (!known.has(k)) known.add(k), urls.push(u);
    }
    if (urls.length > (keep.urls || []).length) values.urls = urls;

    // Stash keeps one record number per site.
    const ids = (keep.stash_ids || []).map(({ endpoint, stash_id }) => ({ endpoint, stash_id }));
    const before = ids.length;
    for (const { endpoint, stash_id } of other.stash_ids || []) {
      const mine = ids.find((s) => s.endpoint === endpoint);
      if (!mine) ids.push({ endpoint, stash_id });
      else if (mine.stash_id !== stash_id) lost.push({ field: "stash_id", value: `${host(endpoint)} ${stash_id}` });
    }
    if (ids.length > before) values.stash_ids = ids;
    if (other.favorite && !keep.favorite) values.favorite = true;

    const img = rows.find((r) => r.image);
    if (img && !empty(img.keep)) lost.push({ field: "image", value: img.use === "other" ? img.keep : img.other });

    let after = null;
    if (pick("name") || pick("disambiguation")) {
      after = { id: keep.id };
      if (pick("name")) Object.assign(after, { name, alias_list: uniqueNames(everyName, name) });
      if (pick("disambiguation")) after.disambiguation = other.disambiguation;
    }
    return { source: [other.id], destination: keep.id, values, after, image: img && img.use === "other" ? img.other : null, lost,
      result: { name, aliases: uniqueNames(everyName, name), urls, stash_ids: ids } };
  }

  // ---- "not the same person" ----

  const parsePairs = (s) => new Set((s || "").match(/\d+-\d+/g) || []);
  const formatPairs = (set) => [...set].join(",");
  // After a merge, what was said of the deleted record holds for the kept one.
  function movePairs(set, from, to) {
    const out = new Set();
    for (const key of set) {
      const [a, b] = key.split("-").map((x) => (x === String(from) ? String(to) : x));
      if (a !== b) out.add(pairKey(a, b));
    }
    return out;
  }

  const api = { cleanUrl, compareDates, oneLetterApart, findPairs, better, choices, plan, hasImage, pairKey, parsePairs, formatPairs, movePairs, host };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else window.PerformerDuplicatesCore = api;
})();
