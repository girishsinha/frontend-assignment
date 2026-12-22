// // Renders the "All work" page from data/work-items.json.
// // This is the starting point of the assignment: change anything you like.


import { groupItems, isLate, daysLate } from "./logic.js";

const STATUS = { todo: "To do", in_progress: "In progress", client_review: "Client review", blocked: "Blocked", done: "Done" };
const GROUPS = { attention: "Late or blocked", today: "Due today", client: "Also with client", later: "Coming up", done: "Done" };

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

async function main() {
  const [{ today, items }, { people, clients }] = await Promise.all([
    load("data/work-items.json"),
    load("data/people-and-clients.json"),
  ]);
  const names = Object.fromEntries(people.map((p) => [p.initials, p.name]));

  document.getElementById("subtitle").textContent =
    `${shortDate(today)}, ${items.length} jobs across ${clients.length} clients`;
  document.getElementById("client-links").innerHTML = clients
    .map((c) => `<a class="nav-link" href="#">${esc(c.name)}</a>`).join("");
  document.getElementById("groups").innerHTML = Object.entries(groupItems(items, today))
    .map(([key, list]) => section(key, list, today, names)).join("");
}

main();
