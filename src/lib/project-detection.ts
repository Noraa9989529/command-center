import { ProjectCategory } from './types';

export function detectCategory(files: string[], packageJson: Record<string, unknown> | null): ProjectCategory {
  if (files.some((f) => f.endsWith('.ino'))) return 'arduino';
  if (files.some((f) => f === 'Cargo.toml')) return 'hardware';
  if (files.some((f) => f.endsWith('.py'))) return 'ai';
  if (packageJson) {
    const deps = {
      ...(packageJson.dependencies as Record<string, string> | undefined),
      ...(packageJson.devDependencies as Record<string, string> | undefined),
    };
    if (deps['react-native'] || deps['expo']) return 'mobile';
    if (deps['next'] || deps['react'] || deps['vue'] || deps['svelte'] || deps['angular']) return 'web';
    if (deps['electron']) return 'web';
    return 'web';
  }
  if (files.some((f) => f === 'index.html')) return 'web';
  return 'other';
}

export function inferTechStack(files: string[], packageJson: Record<string, unknown> | null): string[] {
  const stack: string[] = [];

  if (packageJson) {
    const deps = {
      ...(packageJson.dependencies as Record<string, string> | undefined),
      ...(packageJson.devDependencies as Record<string, string> | undefined),
    };
    if (deps['next']) stack.push('Next.js');
    if (deps['react']) stack.push('React');
    if (deps['vue']) stack.push('Vue');
    if (deps['svelte']) stack.push('Svelte');
    if (deps['express']) stack.push('Express');
    if (deps['tailwindcss'] || deps['@tailwindcss/postcss']) stack.push('Tailwind');
    if (deps['typescript'] || files.some((f) => f === 'tsconfig.json')) stack.push('TypeScript');
    if (deps['three']) stack.push('Three.js');
    if (deps['electron']) stack.push('Electron');
    if (deps['react-native']) stack.push('React Native');
    if (deps['expo']) stack.push('Expo');
    if (deps['prisma'] || deps['@prisma/client']) stack.push('Prisma');
    if (deps['socket.io']) stack.push('Socket.io');

    // If nothing specific was found, at least note Node.js
    if (stack.length === 0) stack.push('Node.js');
  }

  if (files.some((f) => f.endsWith('.py'))) stack.push('Python');
  if (files.some((f) => f.endsWith('.ino'))) stack.push('Arduino');
  if (files.some((f) => f === 'Cargo.toml')) stack.push('Rust');
  if (files.some((f) => f === 'index.html') && !packageJson) stack.push('HTML/CSS/JS');

  return stack;
}

export function titleFromFolderName(name: string): string {
  return name
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
