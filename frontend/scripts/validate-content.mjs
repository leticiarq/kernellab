import catalog from '../src/content/learning/catalog.ts';
import { validateCatalog } from '../src/domain/learning/schema.ts';
const errors = validateCatalog(catalog);
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else
  console.log(
    `Content valid: ${catalog.lessons.length} lessons, ${catalog.modules.length} modules, internal links and prerequisites checked.`,
  );
