import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { SyncedProjectData } from '@/lib/types';
import { detectCategory, inferTechStack, titleFromFolderName } from '@/lib/project-detection';

function tryExec(cmd: string, cwd: string): string | null {
  try {
    return execSync(cmd, { cwd, timeout: 5000, encoding: 'utf-8' }).trim();
  } catch {
    return null;
  }
}

function parseReadme(readmePath: string): { summary: string; keyFeatures: string[] } {
  let content: string;
  try {
    content = fs.readFileSync(readmePath, 'utf-8');
  } catch {
    return { summary: '', keyFeatures: [] };
  }

  // Extract first paragraph (non-heading, non-empty lines after the title)
  const lines = content.split('\n');
  let summary = '';
  let pastTitle = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!pastTitle) {
      // Skip title line (# heading) or empty lines before content
      if (trimmed.startsWith('#') || trimmed === '') {
        if (trimmed.startsWith('#')) pastTitle = true;
        continue;
      }
      pastTitle = true;
    }
    if (pastTitle) {
      if (trimmed === '' && summary) break; // End of first paragraph
      if (trimmed.startsWith('#')) break; // Hit next heading
      if (summary) summary += ' ';
      summary += trimmed;
    }
  }

  // Extract bullet list under "Features" heading
  const keyFeatures: string[] = [];
  const featuresMatch = content.match(/##\s*(?:features|key features)[^\n]*\n([\s\S]*?)(?=\n##|\n#|$)/i);
  if (featuresMatch) {
    const featureLines = featuresMatch[1].split('\n');
    for (const line of featureLines) {
      const bullet = line.match(/^\s*[-*]\s+(.+)/);
      if (bullet) {
        keyFeatures.push(bullet[1].trim());
      }
    }
  }

  return { summary, keyFeatures };
}

export async function POST(request: NextRequest) {
  try {
    const { folderPath } = await request.json();

    if (!folderPath || typeof folderPath !== 'string') {
      return NextResponse.json({ error: 'folderPath is required' }, { status: 400 });
    }

    if (!fs.existsSync(folderPath)) {
      return NextResponse.json({ error: 'Folder not found' }, { status: 404 });
    }

    const result: SyncedProjectData = { folderPath };

    // Git info
    const isGit = fs.existsSync(path.join(folderPath, '.git'));
    if (isGit) {
      const firstCommit = tryExec('git log --reverse --format=%aI | head -1', folderPath);
      if (firstCommit) result.gitFirstCommit = firstCommit;

      const lastCommit = tryExec('git log -1 --format=%aI', folderPath);
      if (lastCommit) result.gitLastCommit = lastCommit;

      const totalCommits = tryExec('git rev-list --count HEAD', folderPath);
      if (totalCommits) result.gitTotalCommits = parseInt(totalCommits, 10);
    }

    // README
    const readmePath = path.join(folderPath, 'README.md');
    if (fs.existsSync(readmePath)) {
      const { summary, keyFeatures } = parseReadme(readmePath);
      if (summary) result.readmeSummary = summary;
      if (keyFeatures.length > 0) result.readmeKeyFeatures = keyFeatures;
    }

    // package.json
    const pkgPath = path.join(folderPath, 'package.json');
    let packageJson: Record<string, unknown> | null = null;
    if (fs.existsSync(pkgPath)) {
      try {
        packageJson = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      } catch {
        // malformed
      }
    }

    if (packageJson) {
      // Tech stack
      let files: string[] = [];
      try {
        files = fs.readdirSync(folderPath);
      } catch {
        // ignore
      }
      const stack = inferTechStack(files, packageJson);
      if (stack.length > 0) result.techStack = stack;

      // Repository URL
      const repo = packageJson.repository;
      if (typeof repo === 'string') {
        result.repositoryUrl = repo;
      } else if (repo && typeof repo === 'object' && 'url' in (repo as Record<string, unknown>)) {
        let url = (repo as Record<string, string>).url;
        // Clean up git+https:// and .git suffix
        url = url.replace(/^git\+/, '').replace(/\.git$/, '');
        result.repositoryUrl = url;
      }

      // Description as fallback summary
      if (packageJson.description && typeof packageJson.description === 'string') {
        result.suggestedSummary = packageJson.description;
      }

      // Category
      result.suggestedCategory = detectCategory(files, packageJson);
    }

    // Title from folder name
    const folderName = path.basename(folderPath);
    result.suggestedTitle = packageJson?.name
      ? titleFromFolderName(packageJson.name as string)
      : titleFromFolderName(folderName);

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: 'Failed to sync project data' },
      { status: 500 }
    );
  }
}
