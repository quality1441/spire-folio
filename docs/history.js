const EFFECT_BARS = [
  ["damage-up", "Damage up", "up"],
  ["damage-down", "Damage down", "down"],
  ["block-up", "Block up", "up"],
  ["block-down", "Block down", "down"],
  ["cost-up", "Energy cost up", "up"],
  ["cost-down", "Energy cost down", "down"],
  ["energy-up", "Energy gain up", "up"],
  ["energy-down", "Energy gain down", "down"],
  ["rarity", "Rarity changed", "changed"],
];

const MARKS = {
  cards: `<svg class="chart-mark" viewBox="0 0 28 32" aria-hidden="true"><rect x="8" y="3" width="16" height="22" rx="2" fill="#1a120e" stroke="#f0c36a" stroke-width="1.5"/><rect x="4" y="7" width="16" height="22" rx="2" fill="#241812" stroke="#f0c36a" stroke-width="1.5"/></svg>`,
  effects: `<svg class="chart-mark" viewBox="0 0 28 32" aria-hidden="true"><path fill="#f0c36a" d="M14 2.5 16.1 10.2 24 12.2 16.1 14.2 14 22 11.9 14.2 4 12.2 11.9 10.2Z"/><path fill="#ffe7b0" d="M22.2 16.2 23.2 19 26.2 20 23.2 21 22.2 23.8 21.2 21 18.2 20 21.2 19Z"/><path fill="#fff6df" d="M7.2 18.4 8 20.6 10.4 21.4 8 22.2 7.2 24.4 6.4 22.2 4 21.4 6.4 20.6Z"/></svg>`,
};

const history = await fetch(new URL("history.json", import.meta.url)).then((response) => {
  if (!response.ok) throw new Error("Could not load history.json");
  return response.json();
});

const jumps = history.jumps.filter((jump) => jump.consecutive);
const max = Math.max(1, ...jumps.flatMap((jump) => [jump.counts.updated, jump.counts.added, jump.counts.removed]));
const root = document.querySelector("#jumps");

root.innerHTML = jumps.map((jump) => {
  const bars = [
    ["updated", "changed", "Updated"],
    ["added", "added", "New"],
    ["removed", "removed", "Removed"],
  ].map(([key, tone, label]) => bar(label, jump.counts[key], tone, max, true)).join("");
  const cardValues = ["updated", "added", "removed"].map((key) => jump.counts[key]);
  const effects = effectRows(jump);
  const effectBars = effects.map((row) => bar(row.label, row.value, row.tone, max, true)).join("");
  return `<article class="jump">
    <h2><a class="jump-link" href="index.html?from=${encodeURIComponent(jump.from)}&to=${encodeURIComponent(jump.to)}">${jump.from} to ${jump.to}</a></h2>
    ${cardValues.some((value) => value) ? chartBlock("cards", "Cards", bars) : ""}
    ${effects.some((row) => row.value) ? chartBlock("effects", "Effects", effectBars) : ""}
  </article>`;
}).join("");

document.querySelector("#version-notes").innerHTML = history.versions
  .filter((version) => !version.text)
  .map((version) => `<li><b>${version.id}</b> Name, rarity, and type only. Damage and energy are not in this index.</li>`)
  .join("");

function effectRows(jump) {
  return EFFECT_BARS
    .filter(([key]) => jump.text || key === "rarity")
    .filter(([key]) => jump.counts[key] != null)
    .map(([key, label, tone]) => ({ label, tone, value: jump.counts[key] }));
}

function chartBlock(kind, title, barsHtml) {
  return `<section class="chart-block" aria-label="${title}"><h3 class="chart-label">${MARKS[kind]}${title}</h3><div class="chart-bars">${barsHtml}</div></section>`;
}

function bar(label, value, tone, scale, wide) {
  const width = value === 0 ? 0 : Math.max(2, Math.round((value / scale) * 100));
  return `<div class="bar-line${wide ? " effect" : ""}"><span>${label}</span><div class="track">${value ? `<div class="fill ${tone}" style="width:${width}%"></div>` : ""}</div><b>${value}</b></div>`;
}
