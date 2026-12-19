import { listSkillsForHelp } from '../skills/index.js';
import { MIA_VERSION } from '../version.js';

const BUILTIN_LINES: readonly string[] = [
  '  help        Show this help message',
  '  version     Show MIA version',
];
function lines(group: Parameters<typeof listSkillsForHelp>[0]): string[] {
  return listSkillsForHelp(group).map(
    ({ manifest }) => `  ${manifest.name.padEnd(12)}${manifest.description}`
  );
}

export function formatHelp(): string {
  return `MIA (Machine Intelligence Architecture) CLI
Version: ${MIA_VERSION}

Usage: mia <skill> [args...]

Core skills:
${[...BUILTIN_LINES, ...lines('core')].join('\n')}

Learning skills:
${lines('learning').join('\n')}

Tooling:
${lines('tooling').join('\n')}

Run 'mia <skill> --help' for skill-specific usage.

~ maximum value per line ~`;
}
