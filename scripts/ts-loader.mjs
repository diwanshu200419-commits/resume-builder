import fs from "fs";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";

const REPO_ROOT = process.cwd();
const EXTENSIONS = [".ts", ".tsx", ".mts", ".mjs", ".js", ".cjs"];

function resolveExistingFile(basePath) {
  if (fs.existsSync(basePath) && fs.statSync(basePath).isFile()) {
    return basePath;
  }
  for (const ext of EXTENSIONS) {
    const candidate = `${basePath}${ext}`;
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  for (const ext of EXTENSIONS) {
    const idxCandidate = path.join(basePath, `index${ext}`);
    if (fs.existsSync(idxCandidate) && fs.statSync(idxCandidate).isFile()) {
      return idxCandidate;
    }
  }
  return null;
}

export async function resolve(specifier, context, nextResolve) {
  // Next.js RSC marker package fails outside Next's react-server condition
  if (specifier === "server-only") {
    return {
      shortCircuit: true,
      url: "data:text/javascript,export default {};",
    };
  }

  // Next.js ESM subpath imports require `.js` in Node 22
  if (specifier === "next/headers" || specifier === "next/server") {
    return nextResolve(`${specifier}.js`, context);
  }

  // Handle Next.js `@/` alias
  if (specifier.startsWith("@/")) {
    const targetPath = path.resolve(REPO_ROOT, specifier.slice(2));
    const resolvedFile = resolveExistingFile(targetPath);
    if (resolvedFile) {
      return {
        shortCircuit: true,
        url: pathToFileURL(resolvedFile).href,
      };
    }
  }

  // Handle extensionless relative imports inside workspace TypeScript/Node tests
  if (
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    context.parentURL?.startsWith("file://")
  ) {
    const parentDir = path.dirname(fileURLToPath(context.parentURL));
    const targetPath = path.resolve(parentDir, specifier);
    const resolvedFile = resolveExistingFile(targetPath);
    if (resolvedFile) {
      return {
        shortCircuit: true,
        url: pathToFileURL(resolvedFile).href,
      };
    }
  }

  return nextResolve(specifier, context);
}
