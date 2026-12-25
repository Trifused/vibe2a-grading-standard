// A small JSON Schema validator for the keywords that
// schema/grade-response.schema.json uses, so the checks stay dependency-free.
// Supported: $ref (local "#/$defs/..."), oneOf, type (one or several), const,
// enum, required, properties, items, minItems, maxItems, minimum, maximum,
// minLength, pattern. unsupportedKeywords() lists anything else in the schema,
// so the schema can't silently rely on a keyword this file ignores.
const SUPPORTED = new Set([
  "$schema", "$id", "$defs", "$ref", "title", "description", "oneOf", "type", "const", "enum",
  "required", "properties", "items", "minItems", "maxItems", "minimum", "maximum", "minLength", "pattern",
]);

const typeOf = (v) =>
  v === null ? "null" : Array.isArray(v) ? "array" : Number.isInteger(v) ? "integer" : typeof v;
const isType = (v, t) => typeOf(v) === t || (t === "number" && typeof v === "number");

export function unsupportedKeywords(schema, path = "#") {
  if (typeof schema !== "object" || schema === null) return [];
  const out = Object.keys(schema).filter((k) => !SUPPORTED.has(k)).map((k) => `${path}/${k}`);
  for (const [k, v] of Object.entries(schema.properties || {})) out.push(...unsupportedKeywords(v, `${path}/properties/${k}`));
  for (const [k, v] of Object.entries(schema.$defs || {})) out.push(...unsupportedKeywords(v, `${path}/$defs/${k}`));
  if (schema.items) out.push(...unsupportedKeywords(schema.items, `${path}/items`));
  (schema.oneOf || []).forEach((s, i) => out.push(...unsupportedKeywords(s, `${path}/oneOf/${i}`)));
  return out;
}

/** Returns a list of error messages; an empty list means the value is valid. */
export function validate(root, value) {
  const errors = [];
  walk(root, root, value, "$", errors);
  return errors;
}

function walk(root, schema, v, at, errors) {
  if (schema.$ref) {
    const target = schema.$ref.replace(/^#\//, "").split("/").reduce((s, k) => s?.[k], root);
    if (!target) return errors.push(`${at}: unknown $ref ${schema.$ref}`);
    return walk(root, target, v, at, errors);
  }
  if (schema.oneOf) {
    const results = schema.oneOf.map((s) => { const e = []; walk(root, s, v, at, e); return e; });
    const passing = results.filter((e) => e.length === 0).length;
    if (passing !== 1) {
      const closest = results.reduce((a, b) => (b.length < a.length ? b : a));
      errors.push(`${at}: matches ${passing} of ${results.length} oneOf options (expected 1)`, ...(passing === 0 ? closest : []));
    }
  }
  if (schema.type) {
    const types = [].concat(schema.type);
    if (!types.some((t) => isType(v, t))) return errors.push(`${at}: expected ${types.join(" or ")}, got ${typeOf(v)}`);
  }
  if ("const" in schema && v !== schema.const) errors.push(`${at}: expected ${JSON.stringify(schema.const)}`);
  if (schema.enum && !schema.enum.includes(v)) errors.push(`${at}: ${JSON.stringify(v)} is not one of ${schema.enum.join(", ")}`);
  if (typeof v === "string") {
    if (schema.minLength != null && v.length < schema.minLength) errors.push(`${at}: shorter than ${schema.minLength}`);
    if (schema.pattern && !new RegExp(schema.pattern).test(v)) errors.push(`${at}: doesn't match ${schema.pattern}`);
  }
  if (typeof v === "number") {
    if (schema.minimum != null && v < schema.minimum) errors.push(`${at}: below ${schema.minimum}`);
    if (schema.maximum != null && v > schema.maximum) errors.push(`${at}: above ${schema.maximum}`);
  }
  if (Array.isArray(v)) {
    if (schema.minItems != null && v.length < schema.minItems) errors.push(`${at}: fewer than ${schema.minItems} items`);
    if (schema.maxItems != null && v.length > schema.maxItems) errors.push(`${at}: more than ${schema.maxItems} items`);
    if (schema.items) v.forEach((item, i) => walk(root, schema.items, item, `${at}[${i}]`, errors));
  }
  if (typeOf(v) === "object") {
    for (const key of schema.required || []) if (!(key in v)) errors.push(`${at}: missing ${key}`);
    for (const [key, sub] of Object.entries(schema.properties || {})) if (key in v) walk(root, sub, v[key], `${at}.${key}`, errors);
  }
}
