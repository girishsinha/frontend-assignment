# All work: redesign note

## Three questions at 10 am

Reader: a producer or team lead.

1. What is late or blocked, and who owns it?
2. What is due today?
3. What is waiting on the client, so I can chase it?

Each has a tile at the top with a count. Tapping it shows only those jobs.

## Grouped

The flat table is now five groups: Late or blocked, Due today, Also with client, Coming up, and Done. Each job appears once, in the first group that fits, sorted by due date and then priority. The "with client" tile counts every job in review, including late ones and those due today.

## Moved

- Due date is first on wider screens, and late jobs say how many days late.
- ID, client and brand sit under the title. The ID stays because some titles repeat.
- Done jobs are collapsed.
- Client, owner, type and search filters sit above the list.

## Removed or hidden

- Type column: titles mostly say it already. It is in the expanded row and the filter.
- Normal and low priority labels: only urgent and high stand out. All priorities are in the expanded row.
- Strike-through and the extra "Production" heading.
- On phones, the sidebar becomes a top bar and the client filter replaces the client links.

## States

- Normal: the JSON in `data/`, using its `today` as the current date.
- Empty (`?state=empty`): says there is no work yet, which differs from "no filter matches".
- Overloaded (`?state=5x`): 250 jobs, 20 per group until "Show all" is pressed.

No fields were added to the data.

## AI use

I used Claude to discuss the approach and write the code
