// Browser runner shared by product-independent and product-specific audit commands.
export async function runSpacingCheck({ base, paths, modulePath = 'tools/spacing-balance.js' }) {
  let chromium;
  try { ({ chromium } = await import('playwright')); } catch { throw new Error('Playwright is not installed: npm i -D playwright'); }
  const browser = await chromium.launch();
  const found = new Map();
  const origin = `${base.replace(/\/$/, '')}/`;
  try {
    for (const path of paths) {
      for (const width of [1500, 390]) {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        try {
          const response = await page.goto(new URL(path, origin).href);
          if (!response?.ok()) throw new Error(`Could not load ${path}: ${response?.status()}`);
          await page.waitForTimeout(1200);
          const row = page.locator('[data-slot=list-item-header]').first();
          if (await row.count()) { await row.click().catch(() => {}); await page.waitForTimeout(700); }
          const rows = await page.evaluate(async (url) => {
            const m = await import(url);
            return m.spacingBalance(document.body).map((f) => ({ kind: f.kind, selector: f.selector, gap: f.gap, around: f.around, suggestion: f.suggestion }));
          }, new URL(modulePath, origin).href);
          for (const r of rows) {
            const key = `${r.kind.padEnd(8)} ${r.selector}: gap ${r.gap}px, around it ${r.around}px -> ${r.suggestion}`;
            if (!found.has(key)) found.set(key, new Set());
            found.get(key).add(`${path} @${width}`);
          }
        } finally { await page.close(); }
      }
    }
  } finally { await browser.close(); }
  if (!found.size) console.log(`Spacing balance: ${paths.length} pages, related things are closer than unrelated ones.`);
  else {
    for (const [key, where] of found) console.log(`${key}\n    ${[...where].join('  ')}`);
    console.log(`\nSpacing balance: ${found.size} problem${found.size === 1 ? '' : 's'} on ${paths.length} pages.`);
  }
  return found.size ? 1 : 0;
}
