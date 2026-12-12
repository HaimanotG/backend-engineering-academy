/**
 * Content integrity validator.
 *
 * Ensures the JSON metadata and MDX bodies are internally consistent before a
 * build. Catches the failure modes that TypeScript cannot see: dangling slugs,
 * missing lesson files, milestones that do not exist and assessments wired to
 * the wrong stage.
 *
 * Run with: pnpm validate
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.cwd());
const contentDir = join(root, "content");

type Json = Record<string, unknown>;

const errors: string[] = [];
const warnings: string[] = [];

function fail(message: string) {
  errors.push(message);
}

function warn(message: string) {
  warnings.push(message);
}

function readJson<T = Json>(path: string, label: string): T | undefined {
  const absolute = join(root, path);
  if (!existsSync(absolute)) {
    fail(`Missing ${label}: ${path}`);
    return undefined;
  }
  try {
    return JSON.parse(readFileSync(absolute, "utf8")) as T;
  } catch (error) {
    fail(`Invalid JSON in ${path}: ${(error as Error).message}`);
    return undefined;
  }
}

function requireFile(relativePath: string, label: string) {
  if (!existsSync(join(root, relativePath))) {
    fail(`Missing ${label}: ${relativePath}`);
  }
}

function listDirs(path: string) {
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

function duplicateIds(items: Array<{ id?: unknown }>, label: string) {
  const seen = new Set<string>();
  for (const item of items) {
    const id = String(item.id ?? "");
    if (!id) continue;
    if (seen.has(id)) fail(`Duplicate ${label} id: ${id}`);
    seen.add(id);
  }
}

/* ---------------------------------- Types --------------------------------- */

interface StageFile {
  number: number;
  slug: string;
  title: string;
  moduleSlugs: string[];
}

interface LessonFile {
  id: string;
  slug: string;
  title: string;
  status: "available" | "outline";
  type: "lesson" | "lab";
  file?: string;
  references?: Array<{ label: string; url: string }>;
}

interface ModuleFile {
  code: string;
  number: number;
  stageSlug: string;
  slug: string;
  title: string;
  status: string;
  lessons: LessonFile[];
  labIds: string[];
  assessmentId?: string;
  milestoneIds: string[];
}

interface LabFile {
  id: string;
  slug: string;
  title: string;
  stageSlug: string;
  moduleSlugs: string[];
  file: string;
  status: string;
}

interface AssessmentFile {
  id: string;
  slug: string;
  stageSlug: string;
  status: string;
  passScore: number;
  questions: Array<{
    id: string;
    type: string;
    prompt: string;
    points: number;
    explanation: string;
    options?: Array<{ id: string }>;
    correctOptionId?: string;
    modelAnswer?: string;
    rubric?: string[];
  }>;
}

interface HandbookFile {
  id?: string;
  slug: string;
  title: string;
}

interface ReferenceEntryFile {
  id: string;
  handbookSlug: string;
  slug: string;
  title: string;
}

interface CheatSheetFile {
  id: string;
  slug: string;
  title: string;
  file: string;
}

interface GlossaryFile {
  id: string;
  term: string;
  related?: string[];
}

interface ProjectFile {
  milestones: Array<{ id: string; stageSlug: string; moduleSlugs: string[] }>;
  adrTemplates: Array<{ id: string }>;
}

/* -------------------------------- Course ---------------------------------- */

const course = readJson<{ title?: string }>("content/course.json", "course metadata");
if (course && !course.title) fail("course.json is missing a title");

/* --------------------------------- Stages --------------------------------- */

const stageDirNames = listDirs(contentDir)
  .filter((name) => /^stage-\d+$/.test(name))
  .sort();

if (stageDirNames.length === 0) fail("No stage-XX directories found under content/");

const stages: Array<StageFile & { dir: string }> = [];
for (const dir of stageDirNames) {
  const stage = readJson<StageFile>(`content/${dir}/stage.json`, `stage metadata (${dir})`);
  if (!stage) continue;
  if (typeof stage.number !== "number") fail(`${dir}/stage.json is missing a numeric number`);
  if (!stage.slug) fail(`${dir}/stage.json is missing a slug`);
  if (!Array.isArray(stage.moduleSlugs) || stage.moduleSlugs.length === 0) {
    fail(`${dir}/stage.json has no moduleSlugs`);
  }
  const expectedSuffix = String(stage.number).padStart(2, "0");
  if (dir !== `stage-${expectedSuffix}`) {
    fail(`${dir}/stage.json number ${stage.number} does not match its directory name`);
  }
  stages.push({ ...stage, dir });
}

const stageBySlug = new Map(stages.map((stage) => [stage.slug, stage]));
if (stageBySlug.size !== stages.length) fail("Duplicate stage slugs detected");

/* --------------------------------- Modules -------------------------------- */

const modules: Array<ModuleFile & { dir: string }> = [];

for (const stage of stages) {
  const stageModulesDir = join(contentDir, stage.dir);
  const moduleDirs = listDirs(stageModulesDir)
    .filter((name) => /^module-\d+$/.test(name))
    .sort();

  for (const moduleDir of moduleDirs) {
    const module = readJson<ModuleFile>(
      `content/${stage.dir}/${moduleDir}/module.json`,
      `module metadata (${stage.dir}/${moduleDir})`,
    );
    if (!module) continue;

    if (module.stageSlug !== stage.slug) {
      fail(`${moduleDir}/module.json stageSlug "${module.stageSlug}" does not match stage "${stage.slug}"`);
    }

    const expectedSuffix = String(module.number).padStart(2, "0");
    if (moduleDir !== `module-${expectedSuffix}`) {
      fail(`${moduleDir}/module.json number ${module.number} does not match its directory name`);
    }

    if (!Array.isArray(module.lessons) || module.lessons.length === 0) {
      fail(`${module.slug} has no lessons`);
    }

    modules.push({ ...module, dir: `content/${stage.dir}/${moduleDir}` });
  }
}

const moduleSlugs = new Set(modules.map((module) => module.slug));
if (moduleSlugs.size !== modules.length) fail("Duplicate module slugs detected");

for (const module of modules) {
  for (const lesson of module.lessons ?? []) {
    if (!lesson.slug) fail(`${module.slug} has a lesson without a slug`);
    if (!lesson.id) fail(`${module.slug} has a lesson without an id`);
    if (lesson.status === "available") {
      if (!lesson.file) {
        fail(`${module.slug}/${lesson.slug} is available but has no file`);
      } else {
        requireFile(`${module.dir}/${lesson.file}`, `lesson body ${module.slug}/${lesson.slug}`);
      }
    } else if (lesson.file) {
      requireFile(`${module.dir}/${lesson.file}`, `outline lesson body ${module.slug}/${lesson.slug}`);
    }
    for (const reference of lesson.references ?? []) {
      if (!/^https?:\/\//.test(reference.url)) {
        fail(`${module.slug}/${lesson.slug} has a non-http reference URL: ${reference.url}`);
      }
      if (!reference.label) {
        fail(`${module.slug}/${lesson.slug} has a reference without a label`);
      }
    }
  }
}

// Every module listed by a stage must exist and belong to that stage.
for (const stage of stages) {
  for (const slug of stage.moduleSlugs ?? []) {
    const module = modules.find((item) => item.slug === slug);
    if (!module) {
      fail(`Stage "${stage.slug}" lists unknown module "${slug}"`);
    } else if (module.stageSlug !== stage.slug) {
      fail(`Stage "${stage.slug}" lists module "${slug}" which belongs to "${module.stageSlug}"`);
    }
  }
}

// Every module should be listed by its stage.
for (const module of modules) {
  const stage = stageBySlug.get(module.stageSlug);
  if (stage && !stage.moduleSlugs?.includes(module.slug)) {
    warn(`Module "${module.slug}" is not listed in stage "${module.stageSlug}".moduleSlugs`);
  }
}

/* -------------------------------- Lessons --------------------------------- */

const lessonIds = new Set<string>();
const lessonSlugs = new Set<string>();
for (const module of modules) {
  for (const lesson of module.lessons ?? []) {
    if (lessonIds.has(lesson.id)) fail(`Duplicate lesson id: ${lesson.id}`);
    lessonIds.add(lesson.id);
    if (lessonSlugs.has(lesson.slug)) fail(`Duplicate lesson slug: ${lesson.slug}`);
    lessonSlugs.add(lesson.slug);
  }
}

/* ---------------------------------- Labs ---------------------------------- */

const labs = readJson<LabFile[]>("content/labs/labs.json", "lab metadata") ?? [];
duplicateIds(labs, "lab");

const labSlugs = new Set<string>();
for (const lab of labs) {
  if (labSlugs.has(lab.slug)) fail(`Duplicate lab slug: ${lab.slug}`);
  labSlugs.add(lab.slug);

  if (!stageBySlug.has(lab.stageSlug)) {
    fail(`Lab "${lab.slug}" references unknown stage "${lab.stageSlug}"`);
  }
  for (const slug of lab.moduleSlugs ?? []) {
    if (!moduleSlugs.has(slug)) fail(`Lab "${lab.slug}" references unknown module "${slug}"`);
  }
  if (!lab.file) {
    fail(`Lab "${lab.slug}" has no file`);
  } else {
    requireFile(`content/labs/${lab.file}`, `lab body ${lab.slug}`);
  }
}

for (const module of modules) {
  for (const labId of module.labIds ?? []) {
    if (!labs.some((lab) => lab.id === labId)) {
      fail(`Module "${module.slug}" references unknown lab id "${labId}"`);
    }
  }
}

/* ------------------------------ Assessments ------------------------------- */

const assessmentDirs = existsSync(join(contentDir, "assessments"))
  ? readdirSync(join(contentDir, "assessments")).filter((name) => name.endsWith(".json"))
  : [];

const assessments: AssessmentFile[] = [];
for (const file of assessmentDirs) {
  const assessment = readJson<AssessmentFile>(
    `content/assessments/${file}`,
    `assessment (${file})`,
  );
  if (!assessment) continue;
  assessments.push(assessment);
}

duplicateIds(assessments, "assessment");
if (new Set(assessments.map((item) => item.slug)).size !== assessments.length) {
  fail("Duplicate assessment slugs detected");
}

for (const assessment of assessments) {
  if (!stageBySlug.has(assessment.stageSlug)) {
    fail(`Assessment "${assessment.slug}" references unknown stage "${assessment.stageSlug}"`);
  }
  if (typeof assessment.passScore !== "number" || assessment.passScore < 0 || assessment.passScore > 100) {
    fail(`Assessment "${assessment.slug}" has an invalid passScore`);
  }

  if (assessment.status !== "available") {
    if (!Array.isArray(assessment.questions) || assessment.questions.length > 0) {
      warn(`Assessment "${assessment.slug}" is ${assessment.status} but contains questions`);
    }
    continue;
  }

  if (!Array.isArray(assessment.questions) || assessment.questions.length === 0) {
    fail(`Assessment "${assessment.slug}" is available but has no questions`);
    continue;
  }

  const questionIds = new Set<string>();
  for (const question of assessment.questions) {
    if (questionIds.has(question.id)) {
      fail(`Assessment "${assessment.slug}" has duplicate question id "${question.id}"`);
    }
    questionIds.add(question.id);

    if (!question.prompt) fail(`Question "${question.id}" in "${assessment.slug}" has no prompt`);
    if (!(question.points > 0)) fail(`Question "${question.id}" in "${assessment.slug}" has no points`);
    if (!question.explanation) {
      warn(`Question "${question.id}" in "${assessment.slug}" has no explanation`);
    }

    const objective = ["multiple-choice", "code-reading", "debugging"].includes(question.type);
    if (objective) {
      if (!Array.isArray(question.options) || question.options.length < 2) {
        fail(`Objective question "${question.id}" in "${assessment.slug}" needs at least two options`);
      } else if (!question.options.some((option) => option.id === question.correctOptionId)) {
        fail(
          `Objective question "${question.id}" in "${assessment.slug}" has a correctOptionId that is not an option`,
        );
      }
    } else {
      if (!question.modelAnswer) {
        fail(`Self-assessed question "${question.id}" in "${assessment.slug}" has no model answer`);
      }
      if (!Array.isArray(question.rubric) || question.rubric.length === 0) {
        fail(`Self-assessed question "${question.id}" in "${assessment.slug}" has no rubric`);
      }
    }
  }
}

for (const module of modules) {
  if (module.assessmentId && !assessments.some((item) => item.id === module.assessmentId)) {
    fail(`Module "${module.slug}" references unknown assessment "${module.assessmentId}"`);
  }
  if (module.assessmentId) {
    const assessment = assessments.find((item) => item.id === module.assessmentId);
    if (assessment && assessment.stageSlug !== module.stageSlug) {
      fail(
        `Module "${module.slug}" references assessment "${module.assessmentId}" from a different stage`,
      );
    }
  }
}

/* -------------------------------- Reference -------------------------------- */

const handbooks = readJson<HandbookFile[]>("content/reference/handbooks.json", "handbook metadata") ?? [];
duplicateIds(handbooks, "handbook");
const handbookSlugs = new Set(handbooks.map((handbook) => handbook.slug));
if (handbookSlugs.size !== handbooks.length) fail("Duplicate handbook slugs detected");

const entries =
  readJson<ReferenceEntryFile[]>("content/reference/entries.json", "reference entries") ?? [];
duplicateIds(entries, "reference entry");
if (new Set(entries.map((entry) => `${entry.handbookSlug}/${entry.slug}`)).size !== entries.length) {
  fail("Duplicate reference entry slugs within a handbook");
}

for (const entry of entries) {
  if (!handbookSlugs.has(entry.handbookSlug)) {
    fail(`Reference entry "${entry.id}" references unknown handbook "${entry.handbookSlug}"`);
  }
  requireFile(
    `content/reference/${entry.handbookSlug}/${entry.slug}.mdx`,
    `reference body ${entry.handbookSlug}/${entry.slug}`,
  );
}

/* ------------------------------- Cheat sheets ------------------------------ */

const cheatsheets =
  readJson<CheatSheetFile[]>("content/cheatsheets/cheatsheets.json", "cheat sheet metadata") ?? [];
duplicateIds(cheatsheets, "cheat sheet");
if (new Set(cheatsheets.map((sheet) => sheet.slug)).size !== cheatsheets.length) {
  fail("Duplicate cheat sheet slugs detected");
}

for (const sheet of cheatsheets) {
  if (!sheet.file) {
    fail(`Cheat sheet "${sheet.slug}" has no file`);
  } else {
    requireFile(`content/cheatsheets/${sheet.file}`, `cheat sheet body ${sheet.slug}`);
  }
}

/* --------------------------------- Glossary -------------------------------- */

const glossary = readJson<GlossaryFile[]>("content/glossary.json", "glossary") ?? [];
duplicateIds(glossary, "glossary term");
if (new Set(glossary.map((term) => term.term.toLowerCase())).size !== glossary.length) {
  warn("Duplicate glossary terms detected (case-insensitive)");
}

const glossaryIds = new Set(glossary.map((term) => term.id));
for (const term of glossary) {
  for (const related of term.related ?? []) {
    if (!glossaryIds.has(related)) {
      warn(`Glossary term "${term.term}" references unknown related id "${related}"`);
    }
  }
}

/* --------------------------------- Project -------------------------------- */

const project = readJson<ProjectFile>("content/project/project.json", "project metadata");
if (project) {
  duplicateIds(project.milestones ?? [], "milestone");
  duplicateIds(project.adrTemplates ?? [], "ADR template");

  const milestoneIds = new Set((project.milestones ?? []).map((milestone) => milestone.id));
  for (const milestone of project.milestones ?? []) {
    if (!stageBySlug.has(milestone.stageSlug)) {
      fail(`Milestone "${milestone.id}" references unknown stage "${milestone.stageSlug}"`);
    }
    for (const slug of milestone.moduleSlugs ?? []) {
      if (!moduleSlugs.has(slug)) {
        fail(`Milestone "${milestone.id}" references unknown module "${slug}"`);
      }
    }
  }

  for (const module of modules) {
    for (const milestoneId of module.milestoneIds ?? []) {
      if (!milestoneIds.has(milestoneId)) {
        fail(`Module "${module.slug}" references unknown milestone "${milestoneId}"`);
      }
    }
  }
}

/* -------------------------------- Summary --------------------------------- */

const stats = {
  stages: stages.length,
  modules: modules.length,
  lessons: [...lessonIds].length,
  availableLessons: modules
    .flatMap((module) => module.lessons ?? [])
    .filter((lesson) => lesson.status === "available").length,
  labs: labs.length,
  assessments: assessments.length,
  handbooks: handbooks.length,
  referenceEntries: entries.length,
  cheatsheets: cheatsheets.length,
  glossary: glossary.length,
  milestones: project?.milestones?.length ?? 0,
};

console.log("Content summary");
for (const [key, value] of Object.entries(stats)) {
  console.log(`  ${key.padEnd(18)} ${value}`);
}
console.log("");

if (warnings.length > 0) {
  console.log(`${warnings.length} warning(s):`);
  for (const warning of warnings) console.log(`  • ${warning}`);
  console.log("");
}

if (errors.length > 0) {
  console.error(`${errors.length} error(s):`);
  for (const error of errors) console.error(`  ✗ ${error}`);
  process.exit(1);
}

console.log("All content checks passed.");
