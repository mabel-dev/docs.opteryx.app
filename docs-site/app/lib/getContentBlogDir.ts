import fs from "fs";
import path from "path";

// The blog posts sit beside docs-site locally and inside it in a container build.
export function getContentBlogDir(): string {
  const cwd = process.cwd();
  const possiblePaths = [
    path.join(cwd, "content", "blog"),
    path.join(cwd, "../content", "blog"),
    path.join(cwd, "../docs-site/content/blog"),
  ];

  for (const contentDir of possiblePaths) {
    try {
      const stat = fs.statSync(contentDir);
      if (stat && stat.isDirectory()) {
        return contentDir;
      }
    } catch {
      // Try next candidate
    }
  }

  return path.join(cwd, "content", "blog");
}
