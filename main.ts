const fs = require('node:fs');

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = fs.readdirSync(inDir)[0];
const rows = JSON.parse(fs.readFileSync(inDir + '/' + name, 'utf8'));

const NEED = /[",\n\r]/;

// Column name -> discovery index. Null prototype so keys like
// __proto__ / constructor / toString are ordinary entries.
const colIndex = Object.create(null);
const colNames = [];

// Flattened cells for every row, in two flat parallel arrays;
// rowStart[r]..rowStart[r+1] is row r's slice.
const cellCol = [];
const cellText = [];
const rowStart = [0];

function walk(obj, prefix) {
  for (const key in obj) {
    const col = prefix === '' ? key : prefix + '.' + key;
    const v = obj[key];
    if (v !== null && typeof v === 'object') {
      if (!Array.isArray(v)) {
        walk(v, col);
        continue;
      }
      // array: compact JSON text, quoted if it holds , or "
      let s = JSON.stringify(v);
      if (NEED.test(s)) s = '"' + s.replaceAll('"', '""') + '"';
      push(col, s);
    } else if (typeof v === 'string') {
      let s = v;
      if (NEED.test(s)) {
        s = s.indexOf('"') === -1 ? '"' + s + '"' : '"' + s.replaceAll('"', '""') + '"';
      }
      push(col, s);
    } else if (v === null) {
      push(col, '');
    } else {
      // number or boolean: String() matches JSON.stringify here
      push(col, '' + v);
    }
  }
}

function push(col, text) {
  let idx = colIndex[col];
  if (idx === undefined) {
    idx = colNames.length;
    colIndex[col] = idx;
    colNames.push(col);
  }
  cellCol.push(idx);
  cellText.push(text);
}

for (let i = 0; i < rows.length; i++) {
  walk(rows[i], '');
  rowStart.push(cellCol.length);
}

// Sort column names with the default (UTF-16 code unit) order and
// build the discovery-index -> sorted-position remap.
const sorted = colNames.slice().sort();
const nCols = sorted.length;
const remap = new Int32Array(nCols);
for (let i = 0; i < nCols; i++) remap[colIndex[sorted[i]]] = i;

const parts = [];
const header = new Array(nCols);
for (let i = 0; i < nCols; i++) {
  let s = sorted[i];
  if (NEED.test(s)) {
    s = s.indexOf('"') === -1 ? '"' + s + '"' : '"' + s.replaceAll('"', '""') + '"';
  }
  header[i] = s;
}
parts.push(header.join(','), '\n');

for (let r = 0; r < rows.length; r++) {
  // Sparse array: holes join as empty cells.
  const cells = new Array(nCols);
  const end = rowStart[r + 1];
  for (let j = rowStart[r]; j < end; j++) {
    cells[remap[cellCol[j]]] = cellText[j];
  }
  parts.push(cells.join(','), '\n');
}

const outName = name.endsWith('.in') ? name.slice(0, -3) + '.out' : name + '.out';
fs.writeFileSync(outDir + '/' + outName, parts.join(''));
