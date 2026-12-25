import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, readCatalogue } from './catalogue.mjs';
import { guideOutputs, hasSkillsRepo, skillsDir } from './build.mjs';
import { compileRules, scanText, TEXT_EXTENSIONS } from './tells.mjs';
import { hasThumb } from './thumbs.mjs';

async function filesUnder(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await filesUnder(full));
    else out.push(full);
  }
  return out;
}

try {
  const catalogue = await readCatalogue();
  const counts = catalogue.categories.map(category => {
    const entries = category.id === 'visual-library'
      ? catalogue.resources.filter(resource => resource.preview && (resource.previewSourceUrl || resource.category === category.id))
      : catalogue.resources.filter(resource => resource.category === category.id);
    return `${category.label}: ${entries.length}`;
  });
  console.log(`Validated ${catalogue.resources.length} resources, ${catalogue.categories.length} categories, and ${catalogue.resources.filter(resource => resource.preview).length} preview files.`);
  console.log(counts.join(' | '));
  const bare = [];
  for (const { id, preview } of catalogue.resources) if (preview && !await hasThumb(ROOT, preview)) bare.push(id);
  if (bare.length) throw new Error(`These previews have no thumbnail (${bare.join(', ')}). Run npm run thumbs, which needs ffmpeg, and commit the result.`);

  // The guide renders, its links resolve, and the skill references in the skills checkout are current.
  const guide = await guideOutputs(ROOT, catalogue);
  if (await hasSkillsRepo(ROOT)) {
    const stale = [];
    for (const [name, contents] of Object.entries(guide.skill)) {
      let committed = '';
      try { committed = await readFile(path.join(skillsDir(ROOT), 'skills', 'design', name), 'utf8'); } catch {}
      if (committed.replace(/\r\n/g, '\n') !== contents) stale.push(name);
    }
    if (stale.length) throw new Error(`The skill references in ${skillsDir(ROOT)} are out of date (${stale.join(', ')}). Run npm run build and commit them in the skills repo.`);
    console.log(`Validated ${guide.pages.length} guide pages, ${guide.rules.length} tells rules, and ${Object.keys(guide.skill).length} skill reference files.`);
  } else {
    console.log(`Validated ${guide.pages.length} guide pages and ${guide.rules.length} tells rules. No skills checkout at ${skillsDir(ROOT)}, so the skill references were not compared.`);
  }

  // The directory must pass its own checker.
  const rules = compileRules(guide.rules);
  const scanned = [];
  for (const dir of ['src', 'guide', 'data', 'docs', 'scripts', 'bin', 'mcp/src']) {
    for (const file of await filesUnder(path.join(ROOT, dir)).catch(() => [])) {
      const ext = (file.toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1];
      if (ext && TEXT_EXTENSIONS.has(ext)) scanned.push(file);
    }
  }
  scanned.push(path.join(ROOT, 'README.md'));
  const errors = [];
  for (const file of scanned) {
    for (const finding of scanText(await readFile(file, 'utf8'), { filename: file, rules })) {
      if (finding.severity === 'error') errors.push(`${path.relative(ROOT, file)}:${finding.line} ${finding.message}`);
    }
  }
  if (errors.length) throw new Error(`The directory fails its own tells check:\n  ${errors.join('\n  ')}`);
  console.log(`Tells check passed on ${scanned.length} source files.`);
} catch (error) {
  console.error(`Check failed: ${error.message}`);
  process.exitCode = 1;
}
