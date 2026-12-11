const IMAGE_ROOT = location.hostname === "localhost" || location.hostname === "127.0.0.1"
  ? new URL("../", import.meta.url).href
  : "https://raw.githubusercontent.com/quality1441/spire-folio/main/";

const HERO_IDS = new Set(["ironclad", "silent", "defect", "necrobinder", "regent", "fool"]);

const EFFECTS = [
  ["damage-up", "Damage up"],
  ["damage-down", "Damage down"],
  ["block-up", "Block up"],
  ["block-down", "Block down"],
  ["cost-up", "Energy cost up"],
  ["cost-down", "Energy cost down"],
  ["energy-up", "Energy gain up"],
  ["energy-down", "Energy gain down"],
  ["type", "Type changed"],
  ["rarity", "Rarity changed"],
];

const catalog = await fetch(new URL("history.json", import.meta.url)).then((response) => {
  if (!response.ok) throw new Error("Could not load history.json");
  return response.json();
});

const params = new URLSearchParams(location.search);
const versionIds = catalog.versions.map((version) => version.id);
const fromSelect = document.querySelector("#from");
const toSelect = document.querySelector("#to");
const heroSelect = document.querySelector("#hero");
const kindSelect = document.querySelector("#kind");
const queryInput = document.querySelector("#query");
const heroesRoot = document.querySelector("#heroes");
const emptyNote = document.querySelector("#empty");
const effectRoot = document.querySelector("#effects");

let fromId = versionIds.includes(params.get("from")) ? params.get("from") : "v0.113.1";
let toId = versionIds.includes(params.get("to")) && versionIds.indexOf(params.get("to")) > versionIds.indexOf(fromId)
  ? params.get("to")
  : versionIds[versionIds.indexOf(fromId) + 1] || versionIds.at(-1);
let heroId = params.get("hero") || "all";
let kind = ["changed", "added", "removed", "all"].includes(params.get("kind")) ? params.get("kind") : "changed";
let query = params.get("q") || "";
let effects = new Set((params.get("effect") || "").split(",").filter((id) => EFFECTS.some(([key]) => key === id)));

fromSelect.innerHTML = versionIds.slice(0, -1).map((id) => `<option value="${id}">${id}</option>`).join("");
effectRoot.innerHTML = EFFECTS.map(([id, label]) => `<button type="button" class="chip" data-effect="${id}" aria-pressed="false">${label}</button>`).join("");
kindSelect.value = kind;
queryInput.value = query;

fromSelect.addEventListener("change", () => {
  fromId = fromSelect.value;
  if (versionIds.indexOf(toId) <= versionIds.indexOf(fromId)) toId = versionIds[versionIds.indexOf(fromId) + 1];
  heroId = "all";
  render();
});
toSelect.addEventListener("change", () => { toId = toSelect.value; heroId = "all"; render(); });
heroSelect.addEventListener("change", () => { heroId = heroSelect.value; renderList(); writeUrl(); });
kindSelect.addEventListener("change", () => { kind = kindSelect.value; renderList(); writeUrl(); });
queryInput.addEventListener("input", () => { query = queryInput.value; renderList(); writeUrl(); });
heroesRoot.addEventListener("click", (event) => {
  const button = event.target.closest(".form-toggle button");
  if (!button || button.disabled) return;
  const section = button.closest(".level");
  section.querySelectorAll(".form-toggle button").forEach((item) => {
    item.setAttribute("aria-pressed", item === button ? "true" : "false");
  });
  section.querySelectorAll(".level-view").forEach((view) => {
    view.hidden = view.dataset.form !== button.dataset.form;
  });
});
effectRoot.addEventListener("click", (event) => {
  const button = event.target.closest("[data-effect]");
  if (!button) return;
  const id = button.dataset.effect;
  if (effects.has(id)) effects.delete(id);
  else effects.add(id);
  renderList();
  writeUrl();
});

render();

function report() {
  return catalog.reports[`${fromId}|${toId}`];
}

function render() {
  fillVersionSelects();
  const data = report();
  const known = new Set(data.heroes.map((hero) => hero.id));
  if (heroId !== "all" && heroId !== "heroes" && !known.has(heroId)) heroId = "all";
  heroSelect.innerHTML = `<option value="all">All cards</option><option value="heroes">All heroes</option>` + data.heroes.map((hero) => `<option value="${hero.id}">${escapeHtml(hero.name)}</option>`).join("");
  heroSelect.value = heroId;
  document.querySelector("#compare-versions").textContent = `${fromId} to ${toId}`;
  document.title = `Card changes, ${fromId} to ${toId}`;
  renderStats();
  renderChart();
  renderList();
  writeUrl();
}

function fillVersionSelects() {
  fromSelect.value = fromId;
  const later = versionIds.filter((id) => versionIds.indexOf(id) > versionIds.indexOf(fromId));
  toSelect.innerHTML = later.map((id) => `<option value="${id}">${id}</option>`).join("");
  toSelect.value = toId;
}

function poolSelected(id) {
  if (heroId === "heroes") return HERO_IDS.has(id);
  return heroId === "all" || id === heroId;
}

function cards() {
  return report().heroes.flatMap((hero) => hero.cards);
}

function renderStats() {
  const all = cards();
  const counts = {
    changed: all.filter((card) => card.kind === "changed").length,
    added: all.filter((card) => card.kind === "added").length,
    removed: all.filter((card) => card.kind === "removed").length,
  };
  document.querySelector("#stats").innerHTML = `
    <article class="stat"><b>${counts.changed}</b><span>Updated cards</span></article>
    <article class="stat added"><b>${counts.added}</b><span>New in ${escapeHtml(toId)}</span></article>
    <article class="stat removed"><b>${counts.removed}</b><span>Removed since ${escapeHtml(fromId)}</span></article>`;
}

function renderChart() {
  const heroes = report().heroes;
  const max = Math.max(1, ...heroes.flatMap((hero) => ["changed", "added", "removed"].map((name) => countKind(hero, name))));
  const rows = heroes.map((hero) => {
    const lines = ["changed", "added", "removed"].map((name) => {
      const value = countKind(hero, name);
      const width = value === 0 ? 0 : Math.max(2, Math.round((value / max) * 100));
      const label = name === "changed" ? "Updated" : name === "added" ? "New" : "Removed";
      return `<div class="bar-line"><span>${label}</span><div class="track">${value ? `<div class="fill ${name}" style="width:${width}%"></div>` : ""}</div><b>${value}</b></div>`;
    }).join("");
    return `<div class="chart-row"><button type="button" class="chart-name" data-hero="${hero.id}">${escapeHtml(hero.name)}</button><div class="chart-bars">${lines}</div></div>`;
  }).join("");
  document.querySelector("#chart").innerHTML = rows;
  document.querySelectorAll(".chart-name").forEach((button) => {
    button.addEventListener("click", () => {
      heroId = button.dataset.hero;
      heroSelect.value = heroId;
      renderList();
      writeUrl();
      document.querySelector("#filters").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function renderList() {
  const needle = query.trim().toLowerCase();
  const visible = report().heroes
    .filter((hero) => poolSelected(hero.id))
    .map((hero) => ({
      hero,
      cards: hero.cards.filter((card) => matches(card, needle)),
    }))
    .filter((entry) => entry.cards.length > 0);

  heroesRoot.innerHTML = visible.map(({ hero, cards: shown }) => {
    const open = (heroId !== "all" && heroId !== "heroes") || shown.length < 30;
    return `<details class="hero" ${open ? "open" : ""}>
      <summary><strong>${escapeHtml(hero.name)}</strong><span class="count">${shown.length}</span><span class="meta">${countKind(hero, "changed")} updated · ${countKind(hero, "added")} new · ${countKind(hero, "removed")} removed</span></summary>
      <div class="cards">${shown.map(cardArticle).join("")}</div>
    </details>`;
  }).join("");
  emptyNote.hidden = visible.length > 0;
  effectRoot.querySelectorAll("[data-effect]").forEach((button) => {
    button.setAttribute("aria-pressed", effects.has(button.dataset.effect) ? "true" : "false");
  });
  const names = EFFECTS.filter(([id]) => effects.has(id)).map(([, label]) => label);
  const summary = document.querySelector("#change-summary");
  summary.querySelector("span").textContent = names.length ? names.join(", ") : "Any";
  summary.classList.toggle("is-set", names.length > 0);
  summary.title = names.join(", ");
}

function closeChangeMenu(event) {
  const menu = document.querySelector("#change-menu");
  if (!menu?.open || menu.contains(event.target)) return;
  menu.open = false;
}
document.addEventListener("pointerdown", closeChangeMenu, true);

function matches(card, needle) {
  if (kind !== "all" && card.kind !== kind) return false;
  if (effects.size && ![...effects].some((tag) => card.tags.includes(tag))) return false;
  if (!needle) return true;
  const blob = [card.name, card.id, ...card.levels.flatMap((level) => [level.before.desc, level.after.desc])].join(" ").toLowerCase();
  return blob.includes(needle);
}

function tagClass(id) {
  if (id.endsWith("-up")) return "up";
  if (id.endsWith("-down")) return "down";
  return "mark";
}

function cardArticle(card) {
  const kindLabel = card.kind === "added" ? "New" : card.kind === "removed" ? "Removed" : "Updated";
  const tags = card.tags.map((tag) => {
    const label = EFFECTS.find(([id]) => id === tag)?.[1];
    return label ? `<span class="pill ${tagClass(tag)}">${escapeHtml(label)}</span>` : "";
  }).join("");
  return `<article class="card">
    <div class="card-head"><h3>${escapeHtml(card.name)}</h3><div class="card-marks">${tags}<span class="pill ${card.kind}">${kindLabel}</span></div></div>
    ${cardForms(card)}
  </article>`;
}

function cardForms(card) {
  const order = [
    { form: "base", label: "Base" },
    { form: "up", label: "Upgraded" },
  ];
  const present = new Set(card.levels.map((level) => (level.up ? "up" : "base")));
  const first = order.find((item) => present.has(item.form)).form;
  const toggle = `<div class="form-toggle" role="group" aria-label="Card form">${order.map((item) => {
    const enabled = present.has(item.form);
    return `<button type="button" data-form="${item.form}" aria-pressed="${item.form === first ? "true" : "false"}"${enabled ? "" : " disabled"}>${item.label}</button>`;
  }).join("")}</div>`;
  return `<section class="level">${toggle}${card.levels.map((level) => levelTable(card, level, (level.up ? "up" : "base") !== first, true)).join("")}</section>`;
}

function levelTable(card, level, hidden, toggled) {
  const form = level.up ? "Upgraded" : "Base";
  const path = level.up ? (card.imageUp || card.image) : card.image;
  const shot = path
    ? `<a class="level-shot" href="${imageUrl(path)}" target="_blank" rel="noopener noreferrer"><img src="${imageUrl(path)}" alt="${escapeHtml(card.name)}, ${form}" loading="lazy"></a>`
    : "";
  return `<div class="level-view" data-form="${level.up ? "up" : "base"}"${hidden ? " hidden" : ""}>
    ${shot}
    <div>
      ${toggled ? "" : `<h4>${form}</h4>`}
      <table>
        <thead><tr><th>Change</th><th>${escapeHtml(fromId)}</th><th>${escapeHtml(toId)}</th></tr></thead>
        <tbody><tr>
          <td data-label="Change">${escapeHtml(fieldLabel(level.fields))}</td>
          <td data-label="${escapeHtml(fromId)}">${rich(snapshot(level.before, level.fields))}</td>
          <td data-label="${escapeHtml(toId)}">${rich(snapshot(level.after, level.fields))}</td>
        </tr></tbody>
      </table>
    </div>
  </div>`;
}

function imageUrl(path) {
  return IMAGE_ROOT + path.split("/").map(encodeURIComponent).join("/");
}

function countKind(hero, name) {
  return hero.cards.filter((card) => card.kind === name).length;
}

function fieldLabel(fields) {
  if (fields.length === 1 && fields[0] === "added") return "New";
  if (fields.length === 1 && fields[0] === "removed") return "Removed";
  return fields.join(", ");
}

function snapshot(side, fields) {
  if (fields.length === 1 && (fields[0] === "added" || fields[0] === "removed")) {
    if (!side.desc && !side.cost) return "";
    const cost = side.cost === "" ? "no cost" : side.cost + " energy";
    return cost + " · " + side.desc;
  }
  const parts = [];
  if (fields.includes("cost")) parts.push("cost " + (side.cost === "" ? "(none)" : side.cost));
  if (fields.includes("rarity")) parts.push(side.rarity || "(none)");
  if (fields.includes("type")) parts.push(side.type || "(none)");
  if (fields.includes("text")) parts.push(side.desc || "(none)");
  return parts.join(" · ");
}

function rich(text) {
  return escapeHtml(text).replaceAll("{E}", '<span class="energy">{E}</span>');
}

function escapeHtml(value) {
  return String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}

function writeUrl() {
  const next = new URLSearchParams();
  next.set("from", fromId);
  next.set("to", toId);
  if (heroId !== "all") next.set("hero", heroId);
  if (kind !== "changed") next.set("kind", kind);
  if (query.trim()) next.set("q", query.trim());
  if (effects.size) next.set("effect", [...effects].join(","));
  history.replaceState(null, "", location.pathname + "?" + next.toString());
}
