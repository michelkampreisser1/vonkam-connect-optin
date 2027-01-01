// Turns the two vite builds into one HTML file per page, plus sitemap.xml.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const SITE = "https://www.vonkam.com";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
const ssr = path.join(root, "dist-ssr");
const { pages } = await import(pathToFileURL(path.join(ssr, "entry-server.js")).href);
const template = fs.readFileSync(path.join(dist, "index.html"), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");
const url = (p) => SITE + p;

const all = pages(SITE);
for (const p of all) {
  const head = [
    `<title>${esc(p.title)}</title>`,
    `<meta name="description" content="${esc(p.description)}">`,
    p.noindex ? `<meta name="robots" content="noindex">` : `<link rel="canonical" href="${url(p.path)}">`,
    `<meta property="og:title" content="${esc(p.title)}">`,
    `<meta property="og:description" content="${esc(p.description)}">`,
    `<meta property="og:url" content="${url(p.path)}">`,
    `<meta property="og:locale" content="${p.lang === "es" ? "es_US" : "en_US"}">`,
    ...p.jsonLd.map((o) => `<script type="application/ld+json">${json(o)}</script>`),
  ].join("\n    ");
  const put = (html, mark, value) => {
    if (html.split(mark).length !== 2) throw new Error(`index.html must hold ${mark} once`);
    return html.replace(mark, () => value);
  };
  let html = put(template, "<!--head-->", head);
  html = put(html, "<!--page-->", p.html);
  html = html.replace('<html lang="en">', `<html lang="${p.lang}">`);
  const file = path.join(dist, p.path === "/" ? "index.html" : `${p.path.slice(1)}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}

const listed = all.filter((p) => !p.noindex);
fs.writeFileSync(
  path.join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${listed.map((p) => `  <url><loc>${url(p.path)}</loc></url>`).join("\n")}\n</urlset>\n`
);

fs.rmSync(ssr, { recursive: true, force: true });
console.log(`${all.length} pages, ${listed.length} in sitemap`);
