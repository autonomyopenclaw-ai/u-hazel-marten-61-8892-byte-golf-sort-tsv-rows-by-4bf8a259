import * as fs from "node:fs";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Find the single .in file in the input directory.
const inputFiles = fs.readdirSync(inputDir).filter((f: string) => f.endsWith(".in"));
const inputPath = `${inputDir}/${inputFiles[0]}`;
const outputPath = `${outputDir}/${inputFiles[0].replace(/\.in$/, ".out")}`;

const data = fs.readFileSync(inputPath, "utf8");

// Split into lines (input ends with LF; drop the empty piece after it).
const lines = data.split("\n");
if (lines[lines.length - 1] === "") lines.pop();

// Extract the second field (the key) from each row.
function key(row: string): string {
  const first = row.indexOf("\t");
  if (first === -1) return "";
  const rest = row.slice(first + 1);
  const second = rest.indexOf("\t");
  return second === -1 ? rest : rest.slice(0, second);
}

// Parse a key into parts: maximal digit runs, or single non-digit chars.
function parts(k: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < k.length) {
    if (k[i] >= "0" && k[i] <= "9") {
      let j = i;
      while (j < k.length && k[j] >= "0" && k[j] <= "9") j++;
      out.push(k.slice(i, j));
      i = j;
    } else {
      out.push(k[i]);
      i++;
    }
  }
  return out;
}

// Compare two digit runs by numeric value (leading zeros ignored).
function cmpDigits(a: string, b: string): number {
  const na = a.replace(/^0+/, "") || "0";
  const nb = b.replace(/^0+/, "") || "0";
  if (na.length !== nb.length) return na.length - nb.length;
  return na < nb ? -1 : na > nb ? 1 : 0;
}

// Compare two keys as sequences of parts.
function cmpKeys(a: string, b: string): number {
  const pa = parts(a);
  const pb = parts(b);
  let i = 0;
  while (i < pa.length && i < pb.length) {
    const da = pa[i] >= "0" && pa[i] <= "9";
    const db = pb[i] >= "0" && pb[i] <= "9";
    if (da && db) {
      const c = cmpDigits(pa[i], pb[i]);
      if (c !== 0) return c;
    } else if (da !== db) {
      // Compare digit run's first digit vs non-digit char by char code.
      const ca = da ? pa[i].charCodeAt(0) : pa[i].charCodeAt(0);
      const cb = db ? pb[i].charCodeAt(0) : pb[i].charCodeAt(0);
      return ca - cb;
    } else {
      const ca = pa[i].charCodeAt(0);
      const cb = pb[i].charCodeAt(0);
      if (ca !== cb) return ca - cb;
    }
    i++;
  }
  return pa.length - pb.length;
}

// Sort rows by key, stable (equal keys keep input order).
const sorted = lines
  .map((row, idx) => ({ row, idx, key: key(row) }))
  .sort((a, b) => {
    const c = cmpKeys(a.key, b.key);
    return c !== 0 ? c : a.idx - b.idx;
  })
  .map((e) => e.row);

fs.writeFileSync(outputPath, sorted.join("\n") + "\n");
