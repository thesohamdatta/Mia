import { describe, expect, it } from 'bun:test';
import pkg from '../../package.json' with { type: 'json' };
import { formatHelp } from '../cli/help.js';
import { listSkills, skills } from '../skills/index.js';
import { MIA_VERSION } from '../version.js';

describe('CLI help', () => {
  it('lists every registered skill', () => {
    const help = formatHelp();

    for (const skill of listSkills()) {
      expect(help).toContain(`  ${skill}`);
    }
  });

  it('discovers a new tooling registration without a CLI edit', () => {
    const name = 'fixture';
    const toolingName = 'vc';
    const tooling = skills[toolingName];
    if (!tooling) throw new Error('Expected vc in the registry');
    skills[name] = {
      ...tooling,
      manifest: { ...tooling.manifest, name, description: 'Inspect fixture' },
    };
    try {
      const help = formatHelp();
      const [aboveTooling, toolingSection] = help.split('\nTooling:\n');
      expect(aboveTooling).not.toContain(name);
      expect(toolingSection).toContain('  fixture');
      expect(toolingSection).toContain('Inspect fixture');
    } finally {
      delete skills[name];
    }
  });

  it('reports the package version, so a release cannot leave it stale', () => {
    expect(MIA_VERSION).toBe(pkg.version);
    expect(formatHelp()).toContain(`Version: ${pkg.version}`);
  });
});
