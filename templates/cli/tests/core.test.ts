import { describe, expect, it } from 'vitest';
import { greet, planProject } from '../src/core';

describe('greet', () => {
  it('greets a trimmed name', () => {
    expect(greet('  Ada  ')).toBe('Hello, Ada!');
  });

  it('rejects an empty name', () => {
    expect(() => greet('   ')).toThrow(RangeError);
  });
});

describe('planProject', () => {
  it('slugifies the project name and plans files', () => {
    const plan = planProject('My Cool App!');
    expect(plan.directory).toBe('my-cool-app');
    expect(plan.files).toEqual([
      'my-cool-app/package.json',
      'my-cool-app/README.md',
      'my-cool-app/src/index.ts',
    ]);
  });

  it('rejects names without letters or digits', () => {
    expect(() => planProject('!!!')).toThrow(RangeError);
  });
});
