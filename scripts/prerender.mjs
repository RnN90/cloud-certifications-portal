// Writes the rendered pages into the client build, so dist/ needs no server.
import { readFile, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const rootDir = resolve(fileURLToPath(new URL("..", import.meta.url)));
const dist = pathToFileURL(`${resolve(rootDir, process.env["DIST_DIR"] ?? "dist")}/`);
const ssr = pathToFileURL(`${resolve(rootDir, ".ssr")}/`);

const { renderPages } = await import(new URL("entry-server.js", ssr).href);
const template = await readFile(new URL("index.html", dist), "utf8");

function fill(html, marker, value) {
  if (html.split(marker).length !== 2) throw new Error(`Expected exactly one "${marker}"`);
  return html.replace(marker, () => value);
}

for (const { id, file, htmlAttributes, head, html } of renderPages()) {
  let page = fill(template, '<html lang="en">', `<html ${htmlAttributes}>`);
  page = fill(page, "<!--app-head-->", head);
  page = fill(page, '<div id="root">', `<div id="root" data-page="${id}">`);
  page = fill(page, "<!--app-html-->", html);
  await writeFile(new URL(file, dist), page);
  console.log(`prerendered dist/${file} (${Buffer.byteLength(page)} bytes)`);
}

await rm(ssr, { recursive: true });
