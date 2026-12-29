import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const projectRoot = process.cwd();
const viteCli = path.join(projectRoot, "node_modules", "vite", "bin", "vite.js");
const build = spawnSync(process.execPath, [viteCli, "build"], {
  cwd: projectRoot,
  env: { ...process.env, BINWISE_GITHUB_PAGES: "true" },
  stdio: "inherit",
});

if (build.error) throw build.error;
if (build.status !== 0) process.exit(build.status ?? 1);

const outputDirectory = path.join(projectRoot, "dist", "public");
const pagesDirectory = path.join(projectRoot, "docs");
if (!existsSync(path.join(outputDirectory, "index.html"))) {
  throw new Error("The Vite build did not create dist/public/index.html.");
}

rmSync(pagesDirectory, { recursive: true, force: true });
mkdirSync(pagesDirectory, { recursive: true });
cpSync(outputDirectory, pagesDirectory, { recursive: true });
for (const unused of [".gitkeep", "__manus__", "manus-routes.json"]) {
  rmSync(path.join(pagesDirectory, unused), { recursive: true, force: true });
}
writeFileSync(path.join(pagesDirectory, ".nojekyll"), "", "utf8");
console.log(`GitHub Pages files are ready in ${path.relative(projectRoot, pagesDirectory)}/`);
