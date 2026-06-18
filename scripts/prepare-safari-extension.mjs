import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const safariDist = join(process.cwd(), 'packages/extension/dist/safari-mv2');

if (!existsSync(safariDist)) {
  throw new Error(`Safari extension build not found: ${safariDist}`);
}

const htmlFiles = [];

const collectHtmlFiles = (dir) => {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stats = statSync(path);

    if (stats.isDirectory()) {
      collectHtmlFiles(path);
    } else if (entry.endsWith('.html')) {
      htmlFiles.push(path);
    }
  }
};

collectHtmlFiles(safariDist);

for (const htmlFile of htmlFiles) {
  const original = readFileSync(htmlFile, 'utf8');
  let updated = original
    .replaceAll('src="/', 'src="./')
    .replaceAll('href="/', 'href="./');

  updated = updated.replace(
    /<script\b([^>]*?)\bsrc=["']([^"']+)["']([^>]*)><\/script>/gi,
    (tag, before, src, after) => {
      const jsPath = resolve(dirname(htmlFile), src);
      if (!jsPath.startsWith(safariDist) || !existsSync(jsPath)) return tag;

      const js = readFileSync(jsPath, 'utf8');
      if (/(^|[;\n])\s*(?:import|export)\s/.test(js)) {
        throw new Error(`Safari popup script still contains module syntax: ${relative(safariDist, jsPath)}`);
      }

      const attrs = `${before} ${after}`
        .replace(/\s*type=["']module["']/i, '')
        .replace(/\s*crossorigin(?:=["'][^"']*["'])?/i, '')
        .trim();
      const attrText = attrs.includes('defer') ? ` ${attrs}` : ` ${attrs} defer`.replace(/\s+/g, ' ');
      return `<script${attrText} src="${src}"></script>`;
    },
  );

  if (updated !== original) {
    writeFileSync(htmlFile, updated);
    console.log(`Prepared Safari extension HTML: ${htmlFile}`);
  }
}
