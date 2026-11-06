// The constitution audit as a browser sweep takes it: the static audit of src/constitution/audit.js, then the one that presses the tabs (D17), and how a finding is keyed.
// Shared by tools/check/constitution.mjs (the pages of baseui) and by the projects that audit their own pages.
export const audit = (page) => page.evaluate(async () => {
  const m = await import('/src/constitution/audit.js');
  const tabs = await import('/src/constitution/audit-tabs.js');
  // the static audit first, then the one that presses the tabs (D17); it puts the page back
  return [...m.auditConstitution(document.body), ...(await tabs.auditTabs(document.body))].map((v) => ({ id: v.id, note: v.note }));
});
export const key = (r) => `${r.id.padEnd(4)} ${r.note}`;
