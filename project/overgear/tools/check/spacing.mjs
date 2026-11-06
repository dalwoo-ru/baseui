#!/usr/bin/env node
// Explicit opt-in to shared layout checks plus the Overgear listing rule OG2.
import { runSpacingCheck } from '../../../../tools/check/run-spacing.mjs';

const paths = process.argv.slice(3);
process.exitCode = await runSpacingCheck({
  base: process.argv[2] || 'http://localhost:8000',
  paths: paths.length ? paths : ['project/overgear/example/', 'project/overgear/#/theme', 'project/overgear/#/typography', 'project/overgear/#/colors'],
  modulePath: 'project/overgear/tools/audits/spacing-balance.js',
});
