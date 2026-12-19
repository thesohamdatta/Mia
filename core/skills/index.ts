import { execute as checkpointExecute } from './checkpoint/execute.js';
import { validateSkillDefinition } from './executor.js';
import { execute as grillExecute } from './grill/execute.js';
import { execute as healthExecute } from './health/execute.js';
import { execute as learnExecute } from './learn/execute.js';
import { execute as memoryExecute } from './memory/execute.js';
import { execute as planExecute } from './plan/execute.js';
import { execute as retroExecute } from './retro/execute.js';
import { execute as reviewExecute } from './review/execute.js';
import { execute as setupExecute } from './setup/execute.js';
import { execute as shipExecute } from './ship/execute.js';
import { execute as specExecute } from './spec/execute.js';
import type { SkillDefinition, SkillExecutor } from './types.js';
import { execute as vcExecute } from './vc/execute.js';

type HelpGroup = 'core' | 'learning' | 'tooling';
type RegisteredSkill = SkillDefinition & { readonly helpGroup: HelpGroup };

const define = (
  name: string,
  helpGroup: HelpGroup,
  description: string,
  sideEffects: SkillDefinition['manifest']['sideEffects'],
  verification: readonly string[],
  phase: SkillDefinition['manifest']['phase'],
  executor: SkillExecutor,
  invocation: SkillDefinition['manifest']['invocation'] = 'user'
): RegisteredSkill => {
  const definition: RegisteredSkill = {
    helpGroup,
    manifest: {
      name,
      version: '1.0.0',
      description,
      allowedTools: [],
      sideEffects,
      verification,
      phase,
      invocation,
    },
    executor,
  };

  validateSkillDefinition(definition);
  return definition;
};

export const skills: Record<string, RegisteredSkill> = {
  grill: define(
    'grill',
    'core',
    'Clarify intent before non-trivial work',
    'local-write',
    [],
    'clarify',
    {
      execute: grillExecute,
    }
  ),
  plan: define(
    'plan',
    'core',
    'Create an explicit implementation plan',
    'local-write',
    [],
    'plan',
    { execute: planExecute },
    'both'
  ),
  spec: define(
    'spec',
    'core',
    'Shape intent into a project specification',
    'local-write',
    [],
    'specify',
    {
      execute: specExecute,
    }
  ),
  ship: define(
    'ship',
    'core',
    'Run repository verification before handoff',
    'local-write',
    ['typecheck', 'lint', 'unused-code', 'tests', 'build'],
    'handoff',
    { execute: shipExecute },
    'both'
  ),
  review: define(
    'review',
    'core',
    'Advance a Work item through verification and review',
    'local-write',
    ['typecheck', 'lint', 'unused-code', 'tests'],
    'review',
    { execute: reviewExecute },
    'both'
  ),
  health: define(
    'health',
    'core',
    'Run the repository verification suite',
    'none',
    ['typecheck', 'lint', 'unused-code', 'tests', 'build'],
    'verify',
    { execute: healthExecute }
  ),
  setup: define(
    'setup',
    'core',
    'Install MIA agent skills for supported hosts',
    'local-write',
    [],
    'execute',
    {
      execute: setupExecute,
    }
  ),
  learn: define(
    'learn',
    'learning',
    'Store and retrieve project learnings',
    'local-write',
    [],
    'verify',
    {
      execute: learnExecute,
    }
  ),
  retro: define('retro', 'learning', 'Review recent activity and learnings', 'none', [], 'review', {
    execute: retroExecute,
  }),
  memory: define(
    'memory',
    'learning',
    'Read or append long-term memory',
    'local-write',
    [],
    'review',
    {
      execute: memoryExecute,
    }
  ),
  checkpoint: define(
    'checkpoint',
    'learning',
    'Save or load working state',
    'local-write',
    [],
    'execute',
    {
      execute: checkpointExecute,
    }
  ),
  vc: define(
    'vc',
    'tooling',
    'Inspect and deliberately mutate Git state',
    'git-write',
    [],
    'execute',
    {
      execute: vcExecute,
    }
  ),
};

export function listSkillsForHelp(group: HelpGroup): SkillDefinition[] {
  return Object.values(skills).filter((definition) => definition.helpGroup === group);
}

export function getSkill(name: string): SkillDefinition | undefined {
  return skills[name];
}

export function listSkills(): string[] {
  return Object.keys(skills);
}

export function listSkillDefinitions(): SkillDefinition[] {
  return Object.values(skills);
}

export * from './types.js';
export * from './executor.js';
export * from './preamble.js';
