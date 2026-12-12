import MiniSearch from "minisearch";
import type { SearchDocument } from "@/types/academy";
import {
  cheatsheets,
  glossary,
  labs,
  lessonHref,
  loadRawContent,
  moduleHref,
  modules,
  referenceEntries,
} from "./content/loaders";

export interface SearchResult {
  id: string;
  type: SearchDocument["type"];
  title: string;
  summary: string;
  url: string;
  stage?: string;
  tags?: string[];
}

let index: MiniSearch<SearchDocument> | null = null;
let documentMap = new Map<string, SearchDocument>();
let buildPromise: Promise<void> | null = null;

export function stripMdx(source: string) {
  return source
    .replace(/^---[\s\S]*?---/m, " ")
    .replace(/^import\s+.*$/gm, " ")
    .replace(/^export\s+.*$/gm, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/```[a-zA-Z0-9-]*/g, " ")
    .replace(/```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 7000);
}

function rawPathForLesson(stageNumber: number, moduleNumber: number, file: string) {
  const stage = String(stageNumber).padStart(2, "0");
  const module = String(moduleNumber).padStart(2, "0");
  return `/content/stage-${stage}/module-${module}/${file}`;
}

async function collectDocuments(): Promise<SearchDocument[]> {
  const docs: SearchDocument[] = [];
  const raw = await loadRawContent();
  const rawText = (path: string) => {
    const value = raw.get(path);
    return typeof value === "string" ? value : "";
  };

  for (const module of modules) {
    docs.push({
      id: `module:${module.slug}`,
      type: "module",
      title: `${module.code} · ${module.title}`,
      summary: module.summary,
      body: [module.description, ...module.topics, ...module.objectives].join(" "),
      url: moduleHref(module),
      stage: module.stage.shortTitle,
      tags: module.topics,
    });

    for (const lesson of module.lessons) {
      const rawSource = lesson.file
        ? rawText(rawPathForLesson(module.stage.number, module.number, lesson.file))
        : "";
      docs.push({
        id: `lesson:${lesson.id}`,
        type: "lesson",
        title: lesson.title,
        summary: lesson.summary,
        body: [lesson.summary, ...lesson.objectives, ...(lesson.topics ?? []), stripMdx(rawSource)].join(
          " ",
        ),
        url: lessonHref(module, lesson),
        stage: module.stage.shortTitle,
        tags: [module.title, lesson.type === "lab" ? "practical lab" : "lesson"],
      });
    }
  }

  for (const lab of labs) {
    const rawSource = rawText(`/content/labs/${lab.file}`);
    docs.push({
      id: `lab:${lab.slug}`,
      type: "lab",
      title: lab.title,
      summary: lab.summary,
      body: [lab.summary, ...lab.skills, stripMdx(rawSource)].join(" "),
      url: `/labs/${lab.slug}`,
      stage: lab.stageSlug,
      tags: ["lab", lab.difficulty, ...lab.skills],
    });
  }

  for (const entry of referenceEntries) {
    const rawSource = rawText(`/content/reference/${entry.handbookSlug}/${entry.slug}.mdx`);
    docs.push({
      id: `reference:${entry.id}`,
      type: "reference",
      title: entry.title,
      summary: entry.summary,
      body: [entry.summary, ...entry.tags, stripMdx(rawSource)].join(" "),
      url: `/reference/${entry.handbookSlug}/${entry.slug}`,
      tags: [entry.handbookSlug, ...entry.tags],
    });
  }

  for (const term of glossary) {
    docs.push({
      id: `glossary:${term.id}`,
      type: "glossary",
      title: term.term,
      summary: term.definition,
      body: [term.term, term.definition, ...(term.related ?? [])].join(" "),
      url: `/glossary#${term.id}`,
      tags: [term.category, ...(term.related ?? [])],
    });
  }

  for (const sheet of cheatsheets) {
    const rawSource = rawText(`/content/cheatsheets/${sheet.file}`);
    docs.push({
      id: `cheatsheet:${sheet.slug}`,
      type: "cheatsheet",
      title: sheet.title,
      summary: sheet.summary,
      body: [sheet.summary, sheet.category, stripMdx(rawSource)].join(" "),
      url: `/cheatsheets/${sheet.slug}`,
      tags: [sheet.category],
    });
  }

  return docs;
}

export function ensureSearchIndex() {
  if (index) return Promise.resolve();
  if (buildPromise) return buildPromise;

  buildPromise = (async () => {
    const docs = await collectDocuments();
    const search = new MiniSearch<SearchDocument>({
      fields: ["title", "summary", "body", "tags"],
      storeFields: ["type", "title", "summary", "url", "stage", "tags"],
      searchOptions: {
        boost: { title: 5, summary: 2.5, tags: 2 },
        fuzzy: 0.2,
        prefix: true,
      },
    });
    search.addAll(docs);
    index = search;
    documentMap = new Map(docs.map((doc) => [doc.id, doc]));
  })();

  return buildPromise;
}

export function searchContent(query: string, limit = 30): SearchResult[] {
  if (!index || !query.trim()) return [];
  return index
    .search(query)
    .slice(0, limit)
    .filter((result) => result.score > 1)
    .map((result) => {
      const doc = documentMap.get(result.id as string);
      return {
        id: result.id as string,
        type: (doc?.type ?? "lesson") as SearchDocument["type"],
        title: (result as unknown as { title: string }).title,
        summary: (result as unknown as { summary: string }).summary,
        url: (result as unknown as { url: string }).url,
        stage: (result as unknown as { stage?: string }).stage,
        tags: (result as unknown as { tags?: string[] }).tags,
      };
    });
}

export const searchTypeLabels: Record<SearchDocument["type"], string> = {
  lesson: "Lessons",
  module: "Modules",
  lab: "Labs",
  reference: "Reference",
  glossary: "Glossary",
  cheatsheet: "Cheat sheets",
};

export function groupResults(results: SearchResult[]) {
  const groups: Array<{ type: SearchDocument["type"]; label: string; items: SearchResult[] }> = [];
  for (const type of Object.keys(searchTypeLabels) as SearchDocument["type"][]) {
    const items = results.filter((result) => result.type === type);
    if (items.length > 0) {
      groups.push({ type, label: searchTypeLabels[type], items });
    }
  }
  return groups;
}
