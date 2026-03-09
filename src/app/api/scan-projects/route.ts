import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import os from 'os';
import { DetectedProject } from '@/lib/types';
import { detectCategory, inferTechStack, titleFromFolderName } from '@/lib/project-detection';

const PROJECTS_DIR = path.join(os.homedir(), 'projects');

export async function GET() {
  try {
    if (!fs.existsSync(PROJECTS_DIR)) {
      return NextResponse.json([]);
    }

    const entries = fs.readdirSync(PROJECTS_DIR, { withFileTypes: true });
    const results: DetectedProject[] = [];

    for (const entry of entries) {
      // Skip dotfiles
      if (entry.name.startsWith('.')) continue;
      if (!entry.isDirectory()) continue;

      const folderPath = path.join(PROJECTS_DIR, entry.name);
      let files: string[] = [];

      try {
        files = fs.readdirSync(folderPath);
      } catch {
        continue;
      }

      const isEmpty = files.filter((f) => !f.startsWith('.')).length === 0;

      // Try to read package.json
      let packageJson: Record<string, unknown> | null = null;
      const pkgPath = path.join(folderPath, 'package.json');
      if (fs.existsSync(pkgPath)) {
        try {
          packageJson = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
        } catch {
          // malformed package.json, skip it
        }
      }

      const suggestedTitle = packageJson?.name
        ? titleFromFolderName(packageJson.name as string)
        : titleFromFolderName(entry.name);

      const suggestedSummary = packageJson?.description
        ? (packageJson.description as string)
        : '';

      const suggestedCategory = isEmpty ? 'other' : detectCategory(files, packageJson);
      const suggestedTechStack = isEmpty ? [] : inferTechStack(files, packageJson);

      results.push({
        folderName: entry.name,
        folderPath,
        suggestedTitle,
        suggestedSummary,
        suggestedCategory,
        suggestedTechStack,
        hasPackageJson: packageJson !== null,
        isEmpty,
      });
    }

    return NextResponse.json(results);
  } catch {
    return NextResponse.json(
      { error: 'Failed to scan projects directory' },
      { status: 500 }
    );
  }
}
