#!/usr/bin/env node
import { Command } from 'commander';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { greet, planProject } from './core';

const program = new Command();

program
  .name('myapp')
  .description('myapp CLI — scaffolded from the mono-cto-template cli template')
  .version('1.0.0');

program
  .command('hello')
  .description('Greet someone')
  .argument('<name>', 'name to greet')
  .action((name: string) => {
    console.log(greet(name));
  });

program
  .command('init')
  .description('Print the file plan for a new project')
  .argument('<name>', 'project name')
  .option('--write', 'write the planned files to disk')
  .action((name: string, options: { write?: boolean }) => {
    const plan = planProject(name);
    console.log(`Project plan for "${plan.directory}":`);
    for (const file of plan.files) console.log(`  ${file}`);
    if (options.write) {
      for (const file of plan.files) {
        const target = join(plan.directory, file.slice(plan.directory.length + 1));
        mkdirSync(dirname(target), { recursive: true });
        if (!target.endsWith('package.json')) {
          writeFileSync(target, `# ${plan.directory}\n`, 'utf8');
        } else {
          writeFileSync(
            target,
            JSON.stringify({ name: plan.directory, version: '1.0.0', private: true }, null, 2) + '\n',
            'utf8'
          );
        }
      }
      console.log('Written.');
    }
  });

program.parseAsync(process.argv).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
