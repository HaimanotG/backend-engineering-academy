import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type {
  Assessment,
  CheatSheet,
  Course,
  GlossaryTerm,
  Handbook,
  Lesson,
  LessonPointer,
  LessonSummary,
  Module,
  ModuleFile,
  PracticalLab,
  ProjectMilestone,
  ReferenceEntry,
  Stage,
  ADRTemplate,
  ProjectArchitectureLayer,
} from "@/types/academy";

const courseRaw = import.meta.glob("/content/course.json", {
  eager: true,
  import: "default",
}) as Record<string, Course>;

const stageRaw = import.meta.glob("/content/stage-*/stage.json", {
  eager: true,
  import: "default",
}) as Record<string, Stage>;

const moduleRaw = import.meta.glob("/content/stage-*/module-*/module.json", {
  eager: true,
  import: "default",
}) as Record<string, ModuleFile>;

const lessonBodies = import.meta.glob("/content/stage-*/module-*/lesson-*.mdx") as Record<
  string,
  () => Promise<{ default: ComponentType<Record<string, unknown>> }>
>;

const labRaw = import.meta.glob("/content/labs/labs.json", {
  eager: true,
  import: "default",
}) as Record<string, PracticalLab[]>;

const labBodies = import.meta.glob("/content/labs/lab-*.mdx") as Record<
  string,
  () => Promise<{ default: ComponentType<Record<string, unknown>> }>
>;

const assessmentRaw = import.meta.glob("/content/assessments/*.json", {
  eager: true,
  import: "default",
}) as Record<string, Assessment>;

const handbookRaw = import.meta.glob("/content/reference/handbooks.json", {
  eager: true,
  import: "default",
}) as Record<string, Handbook[]>;

const referenceRaw = import.meta.glob("/content/reference/entries.json", {
  eager: true,
  import: "default",
}) as Record<string, ReferenceEntry[]>;

const referenceBodies = import.meta.glob("/content/reference/*/*.mdx") as Record<
  string,
  () => Promise<{ default: ComponentType<Record<string, unknown>> }>
>;

const cheatsheetRaw = import.meta.glob("/content/cheatsheets/cheatsheets.json", {
  eager: true,
  import: "default",
}) as Record<string, CheatSheet[]>;

const cheatsheetBodies = import.meta.glob("/content/cheatsheets/*.mdx") as Record<
  string,
  () => Promise<{ default: ComponentType<Record<string, unknown>> }>
>;

const glossaryRaw = import.meta.glob("/content/glossary.json", {
  eager: true,
  import: "default",
}) as Record<string, GlossaryTerm[]>;

const projectRaw = import.meta.glob("/content/project/project.json", {
  eager: true,
  import: "default",
}) as Record<
  string,
  {
    name: string;
    tagline: string;
    overview: string;
    stack: Array<{ name: string; version: string; purpose: string }>;
    architecture: {
      style: string;
      summary: string;
      layers: ProjectArchitectureLayer[];
    };
    milestones: ProjectMilestone[];
    adrTemplates: ADRTemplate[];
  }
>;

const rawMdx = import.meta.glob("/content/**/*.mdx", {
  query: "?raw",
  import: "default",
}) as Record<string, () => Promise<string>>;

function byNumber<T extends { number: number }>(items: T[]) {
  return [...items].sort((a, b) => a.number - b.number);
}

type BodyLoader = () => Promise<{ default: ComponentType<Record<string, unknown>> }>;

/**
 * `lazy()` must keep the same component identity across renders. Loaders are
 * resolved through a module-level cache so a re-render never restarts the
 * suspense boundary.
 */
const lazyBodies = new WeakMap<BodyLoader, LazyExoticComponent<ComponentType<Record<string, unknown>>>>();

function lazyBody(loader: BodyLoader | undefined) {
  if (!loader) return undefined;
  const cached = lazyBodies.get(loader);
  if (cached) return cached;
  const component = lazy(loader);
  lazyBodies.set(loader, component);
  return component;
}

export const course: Course = courseRaw["/content/course.json"];

export const stages: Stage[] = byNumber(Object.values(stageRaw));

const stageBySlug = new Map(stages.map((stage) => [stage.slug, stage]));

export const modules: Module[] = byNumber(
  Object.values(moduleRaw).map((module) => {
    const stage = stageBySlug.get(module.stageSlug);
    if (!stage) throw new Error(`Module ${module.slug} references missing stage ${module.stageSlug}`);
    return { ...module, stage };
  }),
);

const moduleBySlug = new Map(modules.map((module) => [module.slug, module]));

export const labs: PracticalLab[] = (labRaw["/content/labs/labs.json"] ?? []).slice().sort((a, b) => a.order - b.order);

export const assessments: Assessment[] = Object.values(assessmentRaw).sort((a, b) => {
  const stageA = stages.findIndex((stage) => stage.slug === a.stageSlug);
  const stageB = stages.findIndex((stage) => stage.slug === b.stageSlug);
  return stageA - stageB;
});

export const handbooks: Handbook[] = (handbookRaw["/content/reference/handbooks.json"] ?? [])
  .slice()
  .sort((a, b) => a.order - b.order);

export const referenceEntries: ReferenceEntry[] = (referenceRaw["/content/reference/entries.json"] ?? [])
  .slice()
  .sort((a, b) => a.order - b.order);

export const cheatsheets: CheatSheet[] = (cheatsheetRaw["/content/cheatsheets/cheatsheets.json"] ?? [])
  .slice()
  .sort((a, b) => a.order - b.order);

export const glossary: GlossaryTerm[] = (glossaryRaw["/content/glossary.json"] ?? []).slice();

export const project = projectRaw["/content/project/project.json"];

export const courseMilestones = project?.milestones ?? [];

/* ----------------------------- Lesson resolution ---------------------------- */

function moduleDir(module: Module) {
  return `/content/stage-${String(module.stage.number).padStart(2, "0")}/module-${String(
    module.number,
  ).padStart(2, "0")}`;
}

export function lessonHref(module: Module, lesson: LessonSummary) {
  return `/learn/${module.stage.slug}/${module.slug}/${lesson.slug}`;
}

export function moduleHref(module: Module) {
  return `/learn/${module.stage.slug}/${module.slug}`;
}

export function stageHref(stage: Stage) {
  return `/roadmap#stage-${stage.number}`;
}

export function getStage(slug: string) {
  return stageBySlug.get(slug);
}

export function getModule(moduleSlug: string) {
  return moduleBySlug.get(moduleSlug);
}

export function modulesForStage(stageSlug: string) {
  return modules.filter((module) => module.stageSlug === stageSlug);
}

export function lessonsForModule(module: Module) {
  return module.lessons.map((lesson) => ({ lesson, module }));
}

const flatLessons = modules
  .slice()
  .sort((a, b) => a.number - b.number)
  .flatMap((module) => module.lessons.map((lesson) => ({ lesson, module })));

function pointer(entry: { lesson: LessonSummary; module: Module } | undefined): LessonPointer | undefined {
  if (!entry) return undefined;
  return {
    title: entry.lesson.title,
    href: lessonHref(entry.module, entry.lesson),
    moduleTitle: entry.module.title,
  };
}

const lessonById = new Map(flatLessons.map((entry) => [entry.lesson.id, entry]));

export function getLesson(stageSlug: string, moduleSlug: string, lessonSlug: string): Lesson | undefined {
  const module = moduleBySlug.get(moduleSlug);
  if (!module || module.stage.slug !== stageSlug) return undefined;
  const lesson = module.lessons.find((item) => item.slug === lessonSlug);
  if (!lesson) return undefined;

  const index = flatLessons.findIndex((entry) => entry.lesson.id === lesson.id);
  const loader = lesson.file ? lessonBodies[`${moduleDir(module)}/${lesson.file}`] : undefined;

  return {
    ...lesson,
    module,
    stage: module.stage,
    body: lazyBody(loader),
    sections: [],
    prev: pointer(flatLessons[index - 1]),
    next: pointer(flatLessons[index + 1]),
  };
}

export function getLessonById(id: string): Lesson | undefined {
  const entry = lessonById.get(id);
  if (!entry) return undefined;
  return getLesson(entry.module.stage.slug, entry.module.slug, entry.lesson.slug);
}

export function findLessonBySlug(slug: string) {
  const entry = flatLessons.find((item) => item.lesson.slug === slug);
  if (!entry) return undefined;
  return getLesson(entry.module.stage.slug, entry.module.slug, entry.lesson.slug);
}

export function allLessonEntries() {
  return flatLessons;
}

export function availableLessons() {
  return flatLessons.filter((entry) => entry.lesson.status === "available");
}

export function getLab(slug: string) {
  return labs.find((lab) => lab.slug === slug);
}

export function getLabBody(lab: PracticalLab) {
  return lazyBody(labBodies[`/content/labs/${lab.file}`]);
}

export function labsForModule(moduleSlug: string) {
  return labs.filter((lab) => lab.moduleSlugs.includes(moduleSlug));
}

export function getAssessment(id: string) {
  return assessments.find((assessment) => assessment.id === id);
}

export function getAssessmentBySlug(slug: string) {
  return assessments.find((assessment) => assessment.slug === slug);
}

export function assessmentForModule(module: Module) {
  return module.assessmentId ? getAssessment(module.assessmentId) : undefined;
}

export function assessmentsForStage(stageSlug: string) {
  return assessments.filter((assessment) => assessment.stageSlug === stageSlug);
}

export function getHandbook(slug: string) {
  return handbooks.find((handbook) => handbook.slug === slug);
}

export function entriesForHandbook(handbookSlug: string) {
  return referenceEntries
    .filter((entry) => entry.handbookSlug === handbookSlug)
    .sort((a, b) => a.order - b.order);
}

export function getReferenceEntry(handbookSlug: string, entrySlug: string) {
  const entry = referenceEntries.find(
    (item) => item.handbookSlug === handbookSlug && item.slug === entrySlug,
  );
  if (!entry) return undefined;
  const loader = referenceBodies[`/content/reference/${handbookSlug}/${entrySlug}.mdx`];
  return { entry, body: lazyBody(loader) };
}

export function getCheatsheet(slug: string) {
  const sheet = cheatsheets.find((item) => item.slug === slug);
  if (!sheet) return undefined;
  const loader = cheatsheetBodies[`/content/cheatsheets/${sheet.file}`];
  return { sheet, body: lazyBody(loader) };
}

export async function loadRawContent() {
  const entries = await Promise.all(
    Object.entries(rawMdx).map(async ([path, loader]) => [path, await loader()] as const),
  );
  return new Map(entries);
}

export function courseStats() {
  const available = availableLessons();
  return {
    stages: stages.length,
    modules: modules.length,
    availableModules: modules.filter((module) => module.status === "available").length,
    lessons: flatLessons.length,
    availableLessons: available.length,
    labs: labs.length,
    referenceEntries: referenceEntries.length,
    glossaryTerms: glossary.length,
    estimatedHours: stages.reduce(
      (total, stage) => total + modulesForStage(stage.slug).reduce((sum, module) => sum + module.estimatedHours, 0),
      0,
    ),
  };
}
