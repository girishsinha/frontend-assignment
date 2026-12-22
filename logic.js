
const RANK = { urgent: 0, high: 1, normal: 2, low: 3 };
const byDue = (a, b) => a.due.localeCompare(b.due) || RANK[a.priority] - RANK[b.priority];

export const isOpen = (i) => i.status !== "done";
export const isLate = (i, today) => isOpen(i) && i.due < today;

export const TESTS = {
    attention: (i, today) => isLate(i, today) || i.status === "blocked",
    today: (i, today) => isOpen(i) && i.due === today,
    client: (i) => i.status === "client_review",
};

export const daysLate = (due, today) =>
    Math.round((Date.parse(today) - Date.parse(due)) / 86400000);


export function groupItems(items, today) {
    const groups = { attention: [], today: [], client: [], later: [], done: [] };
    for (const item of items) {
        const key = !isOpen(item)
            ? "done"
            : Object.keys(TESTS).find((k) => TESTS[k](item, today)) ?? "later";
        groups[key].push(item);
    }
    Object.values(groups).forEach((list) => list.sort(byDue));
    return groups;
}


export function filterItems(items, { client = "", owner = "", type = "", q = "" } = {}) {
    const text = q.trim().toLowerCase();
    return items.filter((i) =>
        (!client || i.client === client) &&
        (!owner || i.owners.includes(owner)) &&
        (!type || i.type === type) &&
        (!text || `${i.id} ${i.title} ${i.brand}`.toLowerCase().includes(text)));
}


export const multiply = (items, n = 5) =>
    Array.from({ length: n }, (_, k) =>
        items.map((i) => ({ ...i, id: k ? `${i.id}-${k + 1}` : i.id }))).flat();