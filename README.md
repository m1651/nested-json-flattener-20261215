# Fastest Nested JSON Flattener to Dotted CSV

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)
[![rank](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/m1651/nested-json-flattener-20261215/rank.svg)](https://make.fun/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce/m1651/nested-json-flattener-20261215/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce)

Entry for the make.fun bounty "Fastest Nested JSON Flattener to Dotted CSV"
(Node 22, standard library only).

`main.ts` reads the JSON array of objects from the single file in
`MAKEFUN_INPUT_DIR` (default `/input`) and writes the flattened CSV table to
the corresponding `.out` file in `MAKEFUN_OUTPUT_DIR` (default `/output`).

Approach, tuned for least CPU time:

- One `JSON.parse`, then a single recursive walk that flattens nested plain
  objects into dotted column names. Arrays stay as compact `JSON.stringify`
  text, `null`/missing fields are empty cells, and empty objects name no
  column.
- Column names are interned in a null-prototype object (so `__proto__`,
  `constructor`, dotted keys, etc. are ordinary names and a dotted key shares
  its column with the same nested path), and every row's cells are kept in two
  flat parallel arrays (column index + pre-quoted cell text).
- Columns are sorted with JavaScript's default `sort()` (UTF-16 code-unit
  order); a remap table turns discovery indices into sorted positions.
- Output rows are built by placing cells into a sparse array (holes join as
  empty cells) and joining once, with LF after every line including the last.
  Fields are quoted exactly when they contain a comma, double quote, LF or
  CR, with inner quotes doubled.
