#!/usr/bin/env node
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { runPipeline } from '../src/index.js';

const argv = yargs(hideBin(process.argv))
  .option('in', { type: 'string', demandOption: true, describe: 'Input .mp4 path' })
  .option('out', { type: 'string', default: './out.json', describe: 'Output JSON path' })
  .option('every', { type: 'number', default: 2, describe: 'Extract one frame every N seconds' })
  .option('maxFrames', { type: 'number', default: 60, describe: 'Max frames to analyze' })
  .option('model', { type: 'string', default: 'gpt-4o-mini', describe: 'Vision model' })
  .help()
  .parseSync();

runPipeline({
  inputPath: argv.in,
  outPath: argv.out,
  every: argv.every,
  maxFrames: argv.maxFrames,
  visionModel: argv.model
}).catch((err) => {
  console.error(err);
  process.exit(1);
});
