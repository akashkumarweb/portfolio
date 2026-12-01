#!/usr/bin/env node
// Makes tracked CV links for recruiters and companies.
//   bun run ref-link "Acme Recruiter"      -> https://akashbuilds.com/cv?ref=acme-recruiter
//   bun run ref-link acme globex initech   -> one link per name
const names = process.argv.slice(2);
if (names.length === 0) {
  console.log('Usage: bun run ref-link "Company or recruiter" [more names...]');
  process.exit(1);
}
for (const name of names) {
  const ref = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^[-._]+|-+$/g, "")
    .slice(0, 64);
  if (!ref) {
    console.error(`Skipped "${name}": use letters or digits.`);
    continue;
  }
  console.log(`https://akashbuilds.com/cv?ref=${ref}`);
}
