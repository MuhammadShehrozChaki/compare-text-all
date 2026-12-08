// Helpers used by Code Compare.

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') {
    const out = {};
    for (const k of Object.keys(value).sort()) out[k] = sortKeys(value[k]);
    return out;
  }
  return value;
}

/** Pretty-print JSON (optionally sorting keys). Throws SyntaxError on invalid JSON. */
export function formatJson(text, { sort = false, pretty = true } = {}) {
  if (text.trim() === '') return text;
  let parsed = JSON.parse(text);
  if (sort) parsed = sortKeys(parsed);
  return pretty ? JSON.stringify(parsed, null, 2) : JSON.stringify(parsed);
}
