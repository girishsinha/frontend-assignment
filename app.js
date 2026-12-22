// // Renders the "All work" page from data/work-items.json.
// // This is the starting point of the assignment: change anything you like.

import { groupItems, filterItems, TESTS, isLate, daysLate } from "./logic.js";

const STATUS = { todo: "To do", in_progress: "In progress", client_review: "Client review", blocked: "Blocked", done: "Done" };
const GROUPS = { attention: "Late or blocked", today: "Due today", client: "Also with client", later: "Coming up", done: "Done" };

const TILES = { attention: "late or blocked", today: "due today", client: "with client" };

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const shortDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function dueLabel(item, today) {
  if (isLate(item, today)) {
    const n = daysLate(item.due, today);
    return `${n} day${n > 1 ? "s" : ""} late`;
  }
  return item.due === today && item.status !== "done" ? "Today" : shortDate(item.due);
}

function row(item, today, names) {
  const flag = ["urgent", "high"].includes(item.priority) && item.status !== "done"
    ? `<span class="flag ${item.priority}">${item.priority}</span>` : "";
  return `<details class="job">
    <summary>
      <span class="due ${isLate(item, today) ? "late" : ""}">${dueLabel(item, today)}</span>
      <span><span class="title">${esc(item.title)}${flag}</span>
        <span class="meta">${esc(item.id)}, ${esc(item.client)}, ${esc(item.brand)}</span></span>
      <span class="status ${item.status === "blocked" ? "blocked" : ""}">${STATUS[item.status]}</span>
      <span class="owners">${item.owners.map(esc).join(", ")}</span>
    </summary>
    <p class="more">${esc(item.type)}. ${esc(item.priority)} priority. Due ${shortDate(item.due)}.
      Owners: ${item.owners.map((o) => esc(names[o] ?? o)).join(", ")}.</p>
  </details>`;
}

function section(key, list, today, names) {
  if (!list.length) return "";
  const heading = `${GROUPS[key]} (${list.length})`;
  const rows = list.map((i) => row(i, today, names)).join("");
  return key === "done"
    ? `<details class="group"><summary>${heading}</summary>${rows}</details>`
    : `<section class="group ${key}"><h2>${heading}</h2>${rows}</section>`;
}

const load = (path) => fetch(path).then((r) => r.json());

document.getElementById("theme").addEventListener("click", () => {
  const root = document.documentElement;
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch { }
});

async function main() {
  const [{ today, items }, { people, clients }] = await Promise.all([
    load("data/work-items.json"),
    load("data/people-and-clients.json"),
  ]);
  const names = Object.fromEntries(people.map((p) => [p.initials, p.name]));

  document.getElementById("subtitle").textContent =
    `${shortDate(today)}, ${items.length} jobs across ${clients.length} clients`;
  const $ = (id) => document.getElementById(id);
  const fill = (id, pairs) => $(id).insertAdjacentHTML("beforeend",
    pairs.map(([value, label]) => `<option value="${esc(value)}">${esc(label)}</option>`).join(""));
  fill("client", clients.map((c) => [c.name, c.name]));
  fill("owner", people.map((p) => [p.initials, p.name]));
  fill("type", [...new Set(items.map((i) => i.type))].sort().map((t) => [t, t]));

  let view = ""; // which tile is selected

  function render() {
    const shown = filterItems(items, {
      client: $("client").value, owner: $("owner").value, type: $("type").value, q: $("q").value,
    });
    $("tiles").innerHTML = Object.keys(TESTS).map((k) =>
      `<button class="tile" data-view="${k}" aria-pressed="${view === k}">
        <strong>${shown.filter((i) => TESTS[k](i, today)).length}</strong> ${TILES[k]}
      </button>`).join("");

    const list = view ? shown.filter((i) => TESTS[view](i, today)) : shown;
    const groups = groupItems(list, today);
    let html;
    if (view) {
      const flat = Object.values(groups).flat().sort((x, y) => x.due.localeCompare(y.due));
      html = flat.map((i) => row(i, today, names)).join("");
    } else {
      html = Object.entries(groups).map(([k, l]) => section(k, l, today, names)).join("");
    }
    $("groups").innerHTML = html || "<p>No jobs match these filters.</p>";
  }

  $("tiles").addEventListener("click", (e) => {
    const tile = e.target.closest(".tile");
    if (!tile) return;
    view = view === tile.dataset.view ? "" : tile.dataset.view;
    render();
    $("tiles").querySelector(`[data-view="${tile.dataset.view}"]`).focus();
  });
  ["client", "owner", "type", "q"].forEach((id) => $(id).addEventListener("input", render));

  $("client-links").innerHTML = clients
    .map((c) => `<a class="nav-link" href="#">${esc(c.name)}</a>`).join("");
  $("client-links").addEventListener("click", (e) => {
    const link = e.target.closest("a");
    if (!link) return;
    e.preventDefault();
    $("client").value = link.textContent;
    render();
  });

  render();
}

main();