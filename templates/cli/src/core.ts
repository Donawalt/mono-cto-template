export function greet(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    throw new RangeError('name must not be empty');
  }
  return `Hello, ${trimmed}!`;
}

export interface ScaffoldPlan {
  directory: string;
  files: string[];
}

export function planProject(name: string): ScaffoldPlan {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!slug) {
    throw new RangeError('name must contain at least one letter or digit');
  }
  return {
    directory: slug,
    files: [`${slug}/package.json`, `${slug}/README.md`, `${slug}/src/index.ts`],
  };
}
