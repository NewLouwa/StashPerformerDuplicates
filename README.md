# Performer Duplicates

A page for [Stash](https://github.com/stashapp/stash) that finds performers entered twice and merges them after a full preview.
[Français](#français)

![List of pairs, with invented people](docs/list.png)
![Preview before a merge](docs/preview.png)

- Compares StashDB and ThePornDB (or any stash-box) records, links, names and aliases, then weighs birth date, country, gender and disambiguation.
- Shows both photos side by side, and says why the pair is proposed and what speaks against it.
- Before a merge: choose the record to keep, choose each value that differs, see what will be lost.
- "Not the same person" is remembered in Stash. The pair can be put back.
- One pair at a time. There is no "merge all".

It only talks to your own Stash. Nothing is sent to StashDB, ThePornDB or anyone else, and no face recognition is used.

## Install

Needs Stash 0.31 or later. Copy `performer-duplicates.yml`, `core.js`, `performer-duplicates.js` and `performer-duplicates.css` into a `performer-duplicates` folder inside your Stash plugins folder, then **Settings > Plugins > Reload plugins** and refresh the page. A **Duplicates** entry appears in the menu.

## How pairs are found

| Sign | Weight |
| --- | --- |
| Same record on a site | very strong |
| Same link (ignored when three performers or more carry it) | strong |
| Same full name, or name found in the aliases, or same words in another order | medium |
| Alias in common | low |
| One-word name in common, or names one letter apart | nothing, unless the full birth date is the same |

Same birth date and same country raise a pair; different ones lower it, and so do different genders or disambiguations. Two different records on the same site are normally two people: the pair goes to "Probably two people", whatever else matches. The first of January is read as "only the year is known".

## What the merge does

It uses Stash's own performer merge. Scenes, images, galleries and tags move to the kept record. Aliases, links and custom fields are combined, empty values are filled, and the other name becomes an alias. Stash keeps one record number per site: when both have one, the kept record's stays.

**Stash cannot undo a merge.** Make a database backup first if in doubt. Saved filters that point to the deleted performer have to be edited by hand.

## Tests

`node --test test/`

---

## Français

Une page pour Stash qui trouve les performers entrés deux fois et les fusionne après un aperçu complet.

- Compare les fiches StashDB et ThePornDB, les liens, les noms et les alias, puis tient compte de la naissance, du pays, du genre et de la distinction.
- Montre les deux photos côte à côte, dit pourquoi la paire est proposée et ce qui parle contre.
- Avant une fusion : choix de la fiche gardée, choix de chaque valeur qui diffère, liste de ce qui sera perdu.
- « Pas la même personne » est retenu dans Stash. La paire peut être remise.
- Une paire à la fois, jamais de fusion en lot.

La page ne parle qu'à votre Stash. Rien n'est envoyé à StashDB, à ThePornDB ni ailleurs, et aucune reconnaissance de visage n'est utilisée.

**Installation** (Stash 0.31 ou plus récent) : copiez `performer-duplicates.yml`, `core.js`, `performer-duplicates.js` et `performer-duplicates.css` dans un dossier `performer-duplicates` du dossier des plugins de Stash, puis **Paramètres > Plugins > Recharger les plugins** et actualisez la page. L'entrée **Doublons** apparaît dans le menu.

**Stash ne sait pas annuler une fusion.** Dans le doute, faites d'abord une sauvegarde de la base. Les filtres enregistrés qui visent la fiche supprimée sont à corriger à la main.

## License

MIT
