import { readCatalogue } from './catalogue.mjs';

try {
  const catalogue = await readCatalogue();
  const counts = catalogue.categories.map(category => `${category.label}: ${catalogue.resources.filter(resource => resource.category === category.id).length}`);
  console.log(`Validated ${catalogue.resources.length} resources, ${catalogue.categories.length} categories, and ${catalogue.resources.filter(resource => resource.preview).length} preview files.`);
  console.log(counts.join(' | '));
} catch (error) {
  console.error(`Catalogue check failed: ${error.message}`);
  process.exitCode = 1;
}
