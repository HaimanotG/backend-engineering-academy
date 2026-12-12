import { beforeAll, describe, expect, it, vi } from "vitest";
import { ensureSearchIndex, groupResults, searchContent, stripMdx } from "@/lib/search";

/**
 * Vitest's SSR pipeline resolves the `?raw` glob to the compiled MDX module
 * rather than the source string. For the search tests we read the same files
 * from disk so the index exercises real content.
 */
vi.mock("@/lib/content/loaders", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/content/loaders")>();
  const { readFileSync, readdirSync } = await import("node:fs");
  const { join, sep } = await import("node:path");
  const root = join(process.cwd(), "content");

  const walk = (dir: string, files: string[] = []) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isDirectory()) walk(full, files);
      else if (entry.name.endsWith(".mdx")) files.push(full);
    }
    return files;
  };

  return {
    ...actual,
    loadRawContent: async () => {
      const map = new Map<string, string>();
      for (const file of walk(root)) {
        const key = `/content/${file.slice(root.length + 1).split(sep).join("/")}`;
        map.set(key, readFileSync(file, "utf8"));
      }
      return map;
    },
  };
});

beforeAll(async () => {
  await ensureSearchIndex();
});

describe("stripMdx", () => {
  it("removes imports, tags, code fences and markdown noise", () => {
    const source = `import { Callout } from "@/components/mdx";

## Heading

<Callout variant="note">A note</Callout>

\`\`\`php
echo "hi";
\`\`\`

A [link](https://example.com) and **bold** text.`;

    const stripped = stripMdx(source);

    expect(stripped).not.toContain("import");
    expect(stripped).not.toContain("<Callout");
    expect(stripped).not.toContain("```");
    expect(stripped).toContain("Heading");
    expect(stripped).toContain("A link and bold text");
  });

  it("truncates very long sources", () => {
    expect(stripMdx("a".repeat(10_000)).length).toBeLessThanOrEqual(7000);
  });
});

describe("search index", () => {
  it("finds authored lessons by content", () => {
    const results = searchContent("OPcache");

    expect(results.length).toBeGreaterThan(0);
    expect(results.some((result) => result.type === "lesson" || result.type === "reference")).toBe(
      true,
    );
  });

  it("finds labs and cheat sheets", () => {
    expect(searchContent("idempotency").some((result) => result.type === "lab")).toBe(true);
    expect(searchContent("PostgreSQL").some((result) => result.type === "cheatsheet")).toBe(true);
  });

  it("returns nothing for an empty query", () => {
    expect(searchContent("   ")).toEqual([]);
  });

  it("groups results by type in a stable order", () => {
    const results = searchContent("tenant");
    const groups = groupResults(results);

    for (const group of groups) {
      expect(group.items.every((item) => item.type === group.type)).toBe(true);
    }
  });
});
