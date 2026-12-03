// Lets the import script load the website's own data modules as they are:
// resolves the site's "@/..." import alias and extensionless .ts imports,
// and loads .json without an import attribute, the way Next.js does.
// Registered by build-import.mjs with module.register().
import { statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const site = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

function candidates(base) {
  return [base, `${base}.ts`, `${base}.tsx`, join(base, "index.ts")];
}

export async function resolve(specifier, context, next) {
  let base;
  if (specifier.startsWith("@/")) base = join(site, specifier.slice(2));
  else if (specifier.startsWith(".") && context.parentURL?.startsWith("file:") && !/\.\w+$/.test(specifier))
    base = join(dirname(fileURLToPath(context.parentURL)), specifier);
  if (base) {
    const hit = candidates(base).find((f) => statSync(f, { throwIfNoEntry: false })?.isFile());
    if (hit) return { url: pathToFileURL(hit).href, shortCircuit: true };
  }
  return next(specifier, context);
}

export async function load(url, context, next) {
  if (url.endsWith(".json")) {
    const json = await readFile(fileURLToPath(url), "utf8");
    return { format: "module", source: `export default ${json};`, shortCircuit: true };
  }
  return next(url, context);
}
