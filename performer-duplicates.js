(() => {
  const C = window.PerformerDuplicatesCore, api = window.PluginApi, R = api.React, h = R.createElement;
  const { Bootstrap: B, ReactRouterDOM: Router } = api.libraries;
  const ID = "performer-duplicates", ROUTE = "/" + ID, PAGE = 20;
  const base = (document.querySelector("base")?.getAttribute("href") || "/").replace(/\/?$/, "/");

  // ---- texts ----
  const T = {
    title: ["Duplicate performers", "Performers en double"],
    intro: ["Nothing is merged without your click, and nothing leaves this Stash.", "Rien n'est fusionné sans votre clic, et rien ne sort de ce Stash."],
    again: ["Search again", "Chercher à nouveau"],
    loading: ["Reading the performers…", "Lecture des performers…"],
    read: ["{n} performers compared", "{n} performers comparés"],
    tabOpen: ["To decide", "À décider"], tabUnlikely: ["Probably two people", "Sans doute deux personnes"], tabAside: ["Set aside", "Écartées"],
    find: ["Filter by name", "Filtrer par nom"],
    none: ["Nothing here.", "Rien ici."], more: ["Show more", "Voir la suite"],
    sure: ["Very likely", "Très probable"], likely: ["Likely", "Probable"], check: ["To check", "À vérifier"], unlikely: ["Probably two people", "Sans doute deux personnes"],
    compare: ["Compare and merge…", "Comparer et fusionner…"], notSame: ["Not the same person", "Pas la même personne"], back: ["Put back", "Remettre"],
    why: ["Why", "Pourquoi"], against: ["Against", "Contre"],
    rId: ["same record on {site}", "même fiche sur {site}"], rUrl: ["same link: {url}", "même lien : {url}"],
    rName: ["same name", "même nom"], rNameAlias: ["name found in the aliases: {a}", "nom présent dans les alias : {a}"], rAlias: ["alias in common: {a}", "alias en commun : {a}"],
    rOrder: ["same words in another order: {a} / {b}", "mêmes mots dans un autre ordre : {a} / {b}"], rNear: ["one letter apart: {a} / {b}", "une lettre d'écart : {a} / {b}"],
    rFirstName: ["same one-word name: {a}", "même nom d'un seul mot : {a}"], rBirth: ["same birth date", "même date de naissance"], rCountry: ["same country", "même pays"],
    aId: ["two different records on {site}", "deux fiches différentes sur {site}"], aBirth: ["birth dates: {a} / {b}", "naissances : {a} / {b}"],
    aCountry: ["countries: {a} / {b}", "pays : {a} / {b}"], aGender: ["genders: {a} / {b}", "genres : {a} / {b}"], aDisambiguation: ["told apart as: {a} / {b}", "distingués par : {a} / {b}"],
    scenes: ["{n} scenes", "{n} scènes"], images: ["{n} images", "{n} images"], galleries: ["{n} galleries", "{n} galeries"],
    scenes1: ["1 scene", "1 scène"], images1: ["1 image", "1 image"], galleries1: ["1 gallery", "1 galerie"],
    noPhoto: ["No photo", "Pas de photo"],
    mTitle: ["Compare and merge", "Comparer et fusionner"], mKeep: ["Keep this record", "Garder cette fiche"], mKept: ["Kept", "Gardée"], mGone: ["Deleted after the merge", "Supprimée après la fusion"],
    mChoices: ["What differs: click the value to keep", "Ce qui diffère : cliquez sur la valeur à garder"], mNoChoice: ["No value differs.", "Aucune valeur ne diffère."],
    mResult: ["What the kept record will have", "Ce qu'aura la fiche gardée"], mMoved: ["Moved to it", "Repris de l'autre fiche"],
    mLost: ["What will be lost", "Ce qui sera perdu"], mNothingLost: ["No value is lost. Only the deleted record's number and creation date go.", "Aucune valeur perdue. Seuls le numéro et la date de création de la fiche supprimée disparaissent."],
    mTogether: ["Scenes that already credit both: {n}. That often means two people.", "Scènes qui créditent déjà les deux : {n}. C'est souvent le signe de deux personnes."],
    mUndo: ["Stash cannot undo a merge.", "Stash ne sait pas annuler une fusion."],
    mSure: ["I have checked: this is the same person", "J'ai vérifié : c'est la même personne"],
    mGo: ["Merge into “{name}”", "Fusionner dans « {name} »"], mBusy: ["Merging…", "Fusion en cours…"], cancel: ["Cancel", "Annuler"],
    done: ["Merged into “{name}”.", "Fusionné dans « {name} »."], changed: ["One of the two records changed in the meantime. Look at the preview again.", "Une des deux fiches a changé entre-temps. Revoyez l'aperçu."],
    half: ["Merged, but the name could not be changed: {e}", "Fusionné, mais le nom n'a pas pu être changé : {e}"],
    halfAside: ["Merged, but the pairs set aside could not be updated: {e}", "Fusionné, mais les paires écartées n'ont pas pu être mises à jour : {e}"],
    gone: ["One of the two records no longer exists.", "Une des deux fiches n'existe plus."],
    old: ["This Stash cannot merge performers. Version 0.31 or later is needed.", "Ce Stash ne sait pas fusionner des performers. Il faut la version 0.31 ou plus récente."],
    error: ["Error: {e}", "Erreur : {e}"], empty: ["empty", "vide"], close: ["Close", "Fermer"],
    f_name: ["Name", "Nom"], f_disambiguation: ["Disambiguation", "Distinction"], f_gender: ["Gender", "Genre"], f_birthdate: ["Birth date", "Naissance"], f_death_date: ["Death date", "Décès"],
    f_ethnicity: ["Ethnicity", "Origine"], f_country: ["Country", "Pays"], f_eye_color: ["Eyes", "Yeux"], f_hair_color: ["Hair", "Cheveux"], f_height_cm: ["Height (cm)", "Taille (cm)"], f_weight: ["Weight (kg)", "Poids (kg)"],
    f_measurements: ["Measurements", "Mensurations"], f_fake_tits: ["Fake tits", "Seins refaits"], f_penis_length: ["Penis length (cm)", "Longueur du pénis (cm)"], f_circumcised: ["Circumcised", "Circoncis"],
    f_career_start: ["Career start", "Début de carrière"], f_career_end: ["Career end", "Fin de carrière"], f_tattoos: ["Tattoos", "Tatouages"], f_piercings: ["Piercings", "Piercings"],
    f_details: ["Details", "Détails"], f_rating100: ["Rating (out of 100)", "Note (sur 100)"], f_image: ["Photo", "Photo"], f_stash_id: ["Site record", "Fiche sur un site"],
    f_aliases: ["Aliases", "Alias"], f_urls: ["Links", "Liens"], f_stash_ids: ["Site records", "Fiches sur les sites"], f_favorite: ["Favourite", "Favori"], f_tags: ["Tags", "Tags"], yes: ["yes", "oui"], no: ["no", "non"], f_ignore_auto_tag: ["Ignore auto tag", "Ignorer l'étiquetage auto"],
    FEMALE: ["Female", "Femme"], MALE: ["Male", "Homme"], TRANSGENDER_FEMALE: ["Trans woman", "Femme trans"], TRANSGENDER_MALE: ["Trans man", "Homme trans"], INTERSEX: ["Intersex", "Intersexe"], NON_BINARY: ["Non-binary", "Non binaire"],
    CUT: ["Yes", "Oui"], UNCUT: ["No", "Non"],
  };
  const translator = (lang) => (key, vars = {}) => (T[key] ? T[key][lang === "fr" ? 1 : 0] : key).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");

  // ---- Stash ----
  async function gql(query, variables = {}) {
    const res = await fetch(base + "graphql", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ query, variables }) });
    const body = await res.json().catch(() => null);
    if (!body || body.errors || !body.data) throw Error(body?.errors?.map((e) => e.message).join("; ") || "HTTP " + res.status);
    return body.data;
  }
  const LIGHT = "id name disambiguation alias_list urls gender birthdate country stash_ids{endpoint stash_id}";
  const FULL = LIGHT + " death_date ethnicity eye_color hair_color height_cm weight measurements fake_tits penis_length circumcised career_start career_end tattoos piercings details rating100 favorite ignore_auto_tag tags{id name} custom_fields image_path scene_count image_count gallery_count created_at updated_at";
  const readAll = async () => (await gql(`{findPerformers(filter:{per_page:-1}){performers{${LIGHT}}}}`)).findPerformers.performers;
  const readFull = async (ids) => (await gql(`query($ids:[ID!]){findPerformers(ids:$ids){performers{${FULL}}}}`, { ids })).findPerformers.performers;
  const readConfig = async () => (await gql(`query($i:[ID!]){configuration{interface{language} plugins(include:$i)}}`, { i: [ID] })).configuration;
  // Stash replaces the whole block of a plugin, so it is read again just before writing.
  async function changeAside(change) {
    const mine = (await readConfig()).plugins?.[ID] || {};
    const set = change(C.parsePairs(mine.notSame));
    await gql(`mutation($id:ID!,$input:Map!){configurePlugin(plugin_id:$id,input:$input)}`, { id: ID, input: { ...mine, notSame: C.formatPairs(set) } });
    return set;
  }
  async function asDataUrl(url) {
    const res = await fetch(url);
    if (!res.ok) throw Error("HTTP " + res.status);
    const blob = await res.blob();
    return new Promise((ok, no) => {
      const r = new FileReader();
      r.onload = () => ok(r.result);
      r.onerror = () => no(r.error);
      r.readAsDataURL(blob);
    });
  }

  // ---- small pieces ----
  const Lang = R.createContext("en");
  const useT = () => {
    const lang = R.useContext(Lang);
    return [R.useMemo(() => translator(lang), [lang]), lang];
  };
  function show(t, lang, field, value) {
    if (value === null || value === undefined || value === "") return t("empty");
    if (typeof value === "boolean") return t(value ? "yes" : "no");
    if (field === "gender" || field === "circumcised") return T[value] ? t(value) : value;
    if (field === "country" && /^[a-z]{2}$/i.test(value)) {
      try {
        return new Intl.DisplayNames([lang], { type: "region" }).of(value.toUpperCase());
      } catch {}
    }
    return typeof value === "object" ? JSON.stringify(value) : String(value);
  }
  const count = (t, key, n) => t(n === 1 ? key + "1" : key, { n });
  const label = (t, field) => (field.startsWith("custom:") ? field.slice(7) : t("f_" + field));
  const Photo = ({ p, src, className = "" }) => {
    const [t] = useT();
    return src || (p && C.hasImage(p)) ? h("img", { className: "pd-photo " + className, src: src || p.image_path, alt: p?.name || "", loading: "lazy" }) : h("div", { className: "pd-photo pd-nophoto " + className }, t("noPhoto"));
  };
  const siteLink = (s) => h("a", { key: s.endpoint + s.stash_id, href: s.endpoint.replace(/\/graphql\/?$/, "") + "/performers/" + encodeURIComponent(s.stash_id), target: "_blank", rel: "noreferrer noopener" }, C.host(s.endpoint));
  const nameOf = (p) => p.name + (p.disambiguation ? ` (${p.disambiguation})` : "");

  function Record({ p, full }) {
    const [t, lang] = useT();
    const facts = [show(t, lang, "gender", p.gender), p.birthdate, p.country && show(t, lang, "country", p.country)].filter((x) => x && x !== t("empty"));
    return h("div", { className: "pd-record" },
      h(Photo, { p: full || p }),
      h("div", { className: "pd-facts" },
        h(Router.Link, { to: "/performers/" + p.id, target: "_blank", className: "pd-name" }, nameOf(p)),
        facts.length > 0 && h("div", null, facts.join(" · ")),
        full && h("div", null, [["scenes", full.scene_count], ["images", full.image_count], ["galleries", full.gallery_count]].filter(([, n], i) => n || !i).map(([k, n]) => count(t, k, n)).join(" · ")),
        p.alias_list.length > 0 && h("div", { className: "text-muted pd-clip", title: p.alias_list.join(", ") }, p.alias_list.join(", ")),
        p.stash_ids.length > 0 && h("div", { className: "pd-sites" }, p.stash_ids.map(siteLink))));
  }

  function Reasons({ pair }) {
    const [t, lang] = useT();
    const vars = (r) => {
      const f = { country: "country" }[r.type];
      return { ...r, a: f ? show(t, lang, f, r.a) : r.a, b: f ? show(t, lang, f, r.b) : r.b };
    };
    const cap = (s) => s[0].toUpperCase() + s.slice(1);
    return h(R.Fragment, null,
      pair.reasons.map((r, i) => h("span", { key: "r" + i, className: "pd-chip pd-for" }, "+ " + t("r" + cap(r.type), vars(r)))),
      pair.against.map((r, i) => h("span", { key: "a" + i, className: "pd-chip pd-against" }, "− " + t("a" + cap(r.type), vars(r)))));
  }

  function Pair({ pair, full, aside, busy, canMerge, onCompare, onAside }) {
    const [t] = useT();
    return h("section", { className: "pd-pair card", "aria-label": `${pair.a.name} / ${pair.b.name}` },
      h("div", { className: "pd-top" }, pair.level && h("strong", { className: "pd-level pd-" + pair.level }, t(pair.level)), h(Reasons, { pair })),
      h("div", { className: "pd-two" }, h(Record, { p: pair.a, full: full[pair.a.id] }), h(Record, { p: pair.b, full: full[pair.b.id] })),
      h("div", { className: "pd-actions" },
        aside ? h(B.Button, { variant: "secondary", disabled: busy, onClick: () => onAside(pair, false) }, t("back"))
          : h(R.Fragment, null,
              h(B.Button, { variant: "primary", disabled: !canMerge, onClick: () => onCompare(pair) }, t("compare")),
              h(B.Button, { variant: "secondary", disabled: busy, onClick: () => onAside(pair, true) }, t("notSame")))));
  }

  // ---- preview and merge ----
  function Merge({ pair, onClose, onDone }) {
    const [t, lang] = useT();
    const [two, setTwo] = R.useState(null), [keepId, setKeepId] = R.useState(null), [rows, setRows] = R.useState([]);
    const [together, setTogether] = R.useState(0), [sure, setSure] = R.useState(false), [busy, setBusy] = R.useState(false), [note, setNote] = R.useState("");
    const ids = [pair.a.id, pair.b.id];

    const keepThis = (records, id) => {
      setKeepId(id);
      setRows(C.choices(records.find((p) => p.id === id), records.find((p) => p.id !== id)));
    };
    const load = async () => {
      const found = await readFull(ids);
      if (found.length !== 2) throw Error(t("gone"));
      const records = ids.map((id) => found.find((p) => p.id === id));
      const scenes = await gql(`query($v:[ID!]){findScenes(filter:{per_page:1},scene_filter:{performers:{value:$v,modifier:INCLUDES_ALL}}){count}}`, { v: ids });
      return [records, scenes.findScenes.count];
    };
    const accept = ([records, count]) => {
      setTwo(records);
      setTogether(count);
      keepThis(records, records.some((p) => p.id === keepId) ? keepId : C.better(...records).id);
    };
    R.useEffect(() => {
      let open = true;
      load().then((x) => open && accept(x), (e) => open && setNote(t("error", { e: e.message })));
      return () => { open = false; };
    }, []);

    const keep = two?.find((p) => p.id === keepId), other = two?.find((p) => p.id !== keepId);
    const plan = keep && C.plan(keep, other, rows);
    const mustCheck = pair.against.length > 0 || pair.level === "check" || together > 0;
    const use = (field, side) => setRows(rows.map((r) => (r.field === field ? { ...r, use: side } : r)));

    async function go() {
      setBusy(true);
      setNote("");
      let merged = false;
      try {
        const now = await load();
        if (JSON.stringify(now[0]) !== JSON.stringify(two)) {
          accept(now);
          setSure(false);
          setNote(t("changed"));
          return;
        }
        const values = { ...plan.values };
        if (plan.image) values.image = await asDataUrl(plan.image);
        await gql(`mutation($i:PerformerMergeInput!){performerMerge(input:$i){id}}`, { i: { source: plan.source, destination: plan.destination, values } });
        merged = true;
        const problems = [];
        if (plan.after) await gql(`mutation($i:PerformerUpdateInput!){performerUpdate(input:$i){id}}`, { i: plan.after }).catch((e) => problems.push(t("half", { e: e.message })));
        const aside = await changeAside((s) => C.movePairs(s, other.id, keep.id)).catch((e) => { problems.push(t("halfAside", { e: e.message })); });
        onDone(problems.length ? problems.join(" ") : t("done", { name: plan.result.name }), problems.length > 0, aside);
      } catch (e) {
        setNote(t("error", { e: e.message }));
      } finally {
        if (!merged) setBusy(false);
      }
    }

    const side = (p) => h("label", { key: p.id, className: "pd-side" + (p.id === keepId ? " pd-kept" : "") },
      h("div", { className: "pd-radio" }, h("input", { type: "radio", name: "pd-keep", checked: p.id === keepId, disabled: busy, onChange: () => keepThis(two, p.id) }), " ", h("strong", null, t("mKeep")),
        h("span", { className: "pd-state" }, t(p.id === keepId ? "mKept" : "mGone"))),
      h(Record, { p, full: p }));
    const cell = (r, which) => {
      const value = r[which], on = r.use === which;
      if (value === null) return h("td", { key: which, className: "text-muted" }, t("empty"));
      return h("td", { key: which }, h("button", { type: "button", className: "pd-value" + (on ? " pd-on" : ""), "aria-pressed": on, disabled: busy, onClick: () => use(r.field, which) },
        r.image ? h(Photo, { src: value, className: "pd-small" }) : show(t, lang, r.field, value)));
    };

    let body = h("p", null, note || t("loading"));
    if (plan) {
      const moved = [["scenes", other.scene_count], ["images", other.image_count], ["galleries", other.gallery_count]].filter(([, n]) => n).map(([k, n]) => count(t, k, n));
      const tags = [...new Map([...keep.tags, ...other.tags].map((x) => [x.id, x.name])).values()];
      const result = [["name", plan.result.name], ["aliases", plan.result.aliases.join(", ")], ["urls", plan.result.urls.join("\n")],
        ["stash_ids", plan.result.stash_ids.map((s) => C.host(s.endpoint) + " " + s.stash_id).join("\n")], ["tags", tags.join(", ")], ["favorite", keep.favorite || other.favorite ? t("yes") : ""]].filter(([, v]) => v);
      body = h(R.Fragment, null,
        h("div", { className: "pd-top" }, h("strong", { className: "pd-level pd-" + pair.level }, t(pair.level)), h(Reasons, { pair })),
        together > 0 && h(B.Alert, { variant: "warning" }, t("mTogether", { n: together })),
        h("div", { className: "pd-two" }, two.map(side)),
        h("h5", null, t("mChoices")),
        rows.length === 0 ? h("p", null, t("mNoChoice")) : h("table", { className: "table table-sm pd-table" },
          h("thead", null, h("tr", null, h("th", null), two.map((p) => h("th", { key: p.id }, nameOf(p) + (p === keep ? ` · ${t("mKept")}` : ""))))),
          h("tbody", null, rows.map((r) => h("tr", { key: r.field }, h("th", { scope: "row" }, label(t, r.field)), two.map((p) => cell(r, p === keep ? "keep" : "other")))))),
        h("div", { className: "pd-two" },
          h("div", { className: "pd-box" }, h("h5", null, t("mResult")),
            h("dl", null, result.map(([k, v]) => h(R.Fragment, { key: k }, h("dt", null, label(t, k)), h("dd", null, v))),
              moved.length > 0 && h(R.Fragment, null, h("dt", null, t("mMoved")), h("dd", null, moved.join(" · "))))),
          h("div", { className: "pd-box pd-lost" }, h("h5", null, t("mLost")),
            plan.lost.length === 0 ? h("p", null, t("mNothingLost")) : h("dl", null, plan.lost.map((l, i) => h(R.Fragment, { key: i }, h("dt", null, label(t, l.field)),
              h("dd", null, l.field === "image" ? h(Photo, { src: l.value, className: "pd-small" }) : show(t, lang, l.field, l.value))))))),
        mustCheck && h("label", { className: "pd-checked" }, h("input", { type: "checkbox", checked: sure, disabled: busy, onChange: (e) => setSure(e.target.checked) }), " ", t("mSure")),
        note && h(B.Alert, { variant: "danger", role: "alert" }, note));
    }
    return h(B.Modal, { show: true, onHide: () => busy || onClose(), dialogClassName: "pd-modal", scrollable: true, "aria-labelledby": "pd-modal-title" },
      h(B.Modal.Header, null, h(B.Modal.Title, { id: "pd-modal-title" }, t("mTitle"))),
      h(B.Modal.Body, null, body),
      h(B.Modal.Footer, null, h("span", { className: "pd-undo" }, t("mUndo")),
        h(B.Button, { variant: "secondary", disabled: busy, onClick: onClose }, t("cancel")),
        plan && h(B.Button, { variant: "danger", disabled: busy || (mustCheck && !sure), onClick: go }, busy ? t("mBusy") : t("mGo", { name: plan.result.name }))));
  }

  // ---- page ----
  function Page() {
    const [lang, setLang] = R.useState(localStorage.getItem("pd-lang") || "");
    const t = R.useMemo(() => translator(lang), [lang]);
    const [people, setPeople] = R.useState(null), [aside, setAside] = R.useState(new Set()), [tab, setTab] = R.useState("open");
    const [filter, setFilter] = R.useState(""), [limit, setLimit] = R.useState(PAGE), [full, setFull] = R.useState({}), [open, setOpen] = R.useState(null);
    const [message, setMessage] = R.useState(null), [busy, setBusy] = R.useState(false), [old, setOld] = R.useState(false);
    const fail = (e) => setMessage({ bad: true, text: e.message, raw: true });

    async function load() {
      setPeople(null);
      setFull({});
      try {
        const [config, type, list] = await Promise.all([readConfig(), gql(`{__type(name:"PerformerMergeInput"){name}}`).catch(() => ({ __type: true })), readAll()]);
        setLang((l) => l || (/^fr/i.test(config.interface.language || "") ? "fr" : "en"));
        setAside(C.parsePairs(config.plugins?.[ID]?.notSame));
        setOld(!type.__type);
        setPeople(list);
      } catch (e) {
        setPeople([]);
        fail(e);
      }
    }
    R.useEffect(() => { load(); }, []);
    R.useEffect(() => { document.title = t("title") + " | Stash"; }, [t]);

    const lists = R.useMemo(() => {
      const pairs = C.findPairs(people || []), byKey = new Map(pairs.map((p) => [p.key, p])), byId = new Map((people || []).map((p) => [p.id, p]));
      const left = pairs.filter((p) => !aside.has(p.key));
      return {
        open: left.filter((p) => p.level !== "unlikely"), unlikely: left.filter((p) => p.level === "unlikely"),
        aside: [...aside].map((key) => {
          const [a, b] = key.split("-").map((id) => byId.get(id));
          return byKey.get(key) || (a && b && { key, a, b, reasons: [], against: [] });
        }).filter(Boolean),
      };
    }, [people, aside]);
    const needle = filter.trim().toLowerCase();
    const shown = lists[tab].filter((p) => !needle || [p.a, p.b].some((x) => [x.name, ...x.alias_list].some((n) => n.toLowerCase().includes(needle))));
    const page = shown.slice(0, limit), missing = [...new Set(page.flatMap((p) => [p.a.id, p.b.id]))].filter((id) => !full[id]);

    // Photos and counts are only asked for the pairs on screen.
    R.useEffect(() => {
      if (!missing.length) return;
      let live = true;
      readFull(missing).then((list) => live && setFull((f) => ({ ...f, ...Object.fromEntries(list.map((p) => [p.id, p])) })), (e) => live && fail(e));
      return () => { live = false; };
    }, [missing.join()]);

    async function setAsidePair(pair, on) {
      setBusy(true);
      setMessage(null);
      try {
        setAside(await changeAside((s) => { on ? s.add(pair.key) : s.delete(pair.key); return s; }));
      } catch (e) {
        fail(e);
      } finally {
        setBusy(false);
      }
    }
    const choose = (l) => { localStorage.setItem("pd-lang", l); setLang(l); };
    const names = { open: "tabOpen", unlikely: "tabUnlikely", aside: "tabAside" };

    return h(Lang.Provider, { value: lang || "en" }, h("div", { className: "pd-page" },
      h("header", { className: "pd-head" }, h("h2", null, t("title")),
        people && h("span", { className: "text-muted" }, t("read", { n: people.length })),
        h("span", { className: "pd-space" }),
        h(B.Button, { variant: "secondary", disabled: !people, onClick: () => { setMessage(null); load(); } }, t("again")),
        h(B.ButtonGroup, null, [["fr", "Français"], ["en", "English"]].map(([l, text]) => h(B.Button, { key: l, variant: "secondary", active: lang === l, "aria-pressed": lang === l, lang: l, onClick: () => choose(l) }, text)))),
      h("p", { className: "text-muted" }, t("intro")),
      old && h(B.Alert, { variant: "danger" }, t("old")),
      h("div", { role: "status" }, message && h(B.Alert, { variant: message.bad ? "danger" : "success" }, message.raw ? t("error", { e: message.text }) : message.text)),
      !people ? h("p", null, t("loading")) : h(R.Fragment, null,
        h("div", { className: "pd-bar" },
          h(B.ButtonGroup, null, Object.keys(names).map((k) => h(B.Button, { key: k, variant: tab === k ? "primary" : "secondary", "aria-pressed": tab === k, onClick: () => { setTab(k); setLimit(PAGE); } }, `${t(names[k])} (${lists[k].length})`))),
          h("input", { type: "search", className: "form-control text-input pd-find", placeholder: t("find"), "aria-label": t("find"), value: filter, onChange: (e) => { setFilter(e.target.value); setLimit(PAGE); } })),
        page.length === 0 && h("p", null, t("none")),
        h("div", { className: "pd-list" }, page.map((pair) => h(Pair, { key: pair.key, pair, full, aside: tab === "aside", busy, onAside: setAsidePair, canMerge: !old, onCompare: (p) => { setMessage(null); setOpen(p); } }))),
        shown.length > limit && h(B.Button, { variant: "secondary", onClick: () => setLimit(limit + PAGE) }, t("more"))),
      open && h(Merge, { key: open.key, pair: open, onClose: () => setOpen(null), onDone: (text, bad, set) => { setOpen(null); setMessage({ text, bad }); if (set) setAside(set); load(); } })));
  }

  api.register.route(ROUTE, Page);
  api.patch.before("MainNavBar.MenuItems", (props) => {
    if (R.Children.toArray(props.children).some((x) => x?.props?.eventKey === ROUTE)) return [props];
    const lang = localStorage.getItem("pd-lang") || (/^fr/i.test(document.documentElement.lang || navigator.language) ? "fr" : "en");
    const icon = h("svg", { className: "svg-inline--fa nav-menu-icon d-block d-xl-inline mb-2 mb-xl-0", width: "1em", height: "1em", viewBox: "0 0 24 24", stroke: "currentColor", fill: "none", strokeWidth: 2, "aria-hidden": true },
      h("circle", { cx: 8, cy: 8, r: 4 }), h("circle", { cx: 16, cy: 8, r: 4 }), h("path", { d: "M2 21c0-4 3-6 6-6m14 6c0-4-3-6-6-6m-8 0c2 1 3 3 4 6 1-3 2-5 4-6" }));
    const tile = h(B.Nav.Link, { key: ROUTE, as: "div", eventKey: ROUTE, className: "col-4 col-sm-3 col-md-2 col-lg-auto" },
      h(Router.NavLink, { to: ROUTE, exact: true, activeClassName: "active", className: "btn minimal p-4 p-xl-2 d-flex d-xl-inline-block flex-column justify-content-between align-items-center" }, icon, h("span", null, lang === "fr" ? "Doublons" : "Duplicates")));
    return [{ ...props, children: h(R.Fragment, null, props.children, tile) }];
  });
})();
