#!/usr/bin/env node
/**
 * test-cross.js — cross-convention check.
 *
 * An example can declare other conventions. This script validates each example
 * against the schema at each `schema_url` that it declares, other than the
 * schema of this repository (test.js does that). A schema that is not
 * available (tag not released yet, no network) gives a warning and not a
 * failure.
 */
import Ajv from 'ajv';
import { readdir, readFile } from 'fs/promises';
import { join, extname } from 'path';

const examplesDir = 'examples';
const schemaFile = 'schema.json';
const validators = new Map();

async function getValidator(url) {
  if (!validators.has(url)) {
    let validator = null;
    try {
      const response = await fetch(url);
      if (response.ok) {
        validator = new Ajv({ allErrors: true }).compile(await response.json());
      }
    } catch {
      validator = null;
    }
    validators.set(url, validator);
  }
  return validators.get(url);
}

async function runTests() {
  console.log('🧪 Running cross-convention tests...\n');

  const ownSchemaUrl = JSON.parse(await readFile(schemaFile, 'utf8')).$id;
  const files = (await readdir(examplesDir)).filter(
    (file) => extname(file) === '.json'
  );
  let passed = 0;
  let failed = 0;
  let skipped = 0;

  for (const file of files) {
    const data = JSON.parse(await readFile(join(examplesDir, file), 'utf8'));
    const urls = (data.attributes?.zarr_conventions ?? [])
      .map((convention) => convention.schema_url)
      .filter((url) => url && url !== ownSchemaUrl);

    for (const url of urls) {
      process.stdout.write(`  ${file} against ${url}... `);
      const validator = await getValidator(url);
      if (validator === null) {
        console.log('⚠️  SKIPPED (schema not available)');
        skipped++;
      } else if (validator(data)) {
        console.log('✅ PASSED');
        passed++;
      } else {
        console.log('❌ FAILED');
        console.log(JSON.stringify(validator.errors, null, 2));
        failed++;
      }
    }
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(`Passed: ${passed} | Failed: ${failed} | Skipped: ${skipped}`);
  console.log('='.repeat(50));

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
