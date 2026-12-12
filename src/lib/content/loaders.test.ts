import { describe, expect, it } from "vitest";
import {
  assessments,
  cheatsheets,
  getAssessment,
  getCheatsheet,
  getLab,
  getLabBody,
  getLesson,
  getReferenceEntry,
  labs,
  modules,
  referenceEntries,
  stages,
} from "@/lib/content/loaders";

describe("course structure", () => {
  it("loads every stage and its modules", () => {
    expect(stages).toHaveLength(6);
    expect(modules).toHaveLength(24);

    for (const stage of stages) {
      const stageModules = modules.filter((module) => module.stageSlug === stage.slug);
      expect(stageModules.length).toBeGreaterThan(0);
      expect(stage.moduleSlugs.sort()).toEqual(stageModules.map((module) => module.slug).sort());
    }
  });

  it("resolves every available lesson with a body", () => {
    for (const module of modules) {
      for (const lesson of module.lessons) {
        const resolved = getLesson(module.stage.slug, module.slug, lesson.slug);

        expect(resolved, `${module.slug}/${lesson.slug}`).toBeDefined();
        if (lesson.status === "available") {
          expect(resolved?.body, `${module.slug}/${lesson.slug} body`).toBeDefined();
        }
      }
    }
  });

  it("returns undefined for an unknown module or stage", () => {
    expect(getLesson("foundations", "not-a-module", "not-a-lesson")).toBeUndefined();
    expect(getLesson("not-a-stage", "modern-php", "php-execution-model")).toBeUndefined();
  });

  it("links each lesson to its neighbours", () => {
    const first = getLesson("foundations", "modern-php", "php-execution-model");
    const second = getLesson("foundations", "modern-php", "type-system");

    expect(first?.prev).toBeUndefined();
    expect(first?.next?.href).toContain("type-system");
    expect(second?.prev?.href).toContain("php-execution-model");
  });

  it("keeps the lazy lesson body identity stable across calls", () => {
    const first = getLesson("foundations", "modern-php", "php-execution-model");
    const second = getLesson("foundations", "modern-php", "php-execution-model");

    expect(first?.body).toBeDefined();
    expect(second?.body).toBe(first?.body);
  });
});

describe("labs", () => {
  it("loads metadata and bodies for every lab", () => {
    expect(labs).toHaveLength(10);

    for (const lab of labs) {
      expect(getLab(lab.slug)).toBe(lab);
      expect(getLabBody(lab), `${lab.slug} body`).toBeDefined();
      expect(getLabBody(lab), `${lab.slug} stable body`).toBe(getLabBody(lab));
    }
  });
});

describe("reference library", () => {
  it("resolves a body for every reference entry", () => {
    expect(referenceEntries).toHaveLength(32);

    for (const entry of referenceEntries) {
      const resolved = getReferenceEntry(entry.handbookSlug, entry.slug);
      expect(resolved?.entry.id).toBe(entry.id);
      expect(resolved?.body, `${entry.handbookSlug}/${entry.slug} body`).toBeDefined();
    }
  });

  it("resolves a body for every cheat sheet", () => {
    expect(cheatsheets).toHaveLength(5);

    for (const sheet of cheatsheets) {
      const resolved = getCheatsheet(sheet.slug);
      expect(resolved?.sheet.id).toBe(sheet.id);
      expect(resolved?.body, `${sheet.slug} body`).toBeDefined();
    }
  });
});

describe("assessments", () => {
  it("loads all six stage assessments", () => {
    expect(assessments).toHaveLength(6);
  });

  it("resolves the authored assessment by id and slug", () => {
    expect(getAssessment("stage-1-assessment")?.status).toBe("available");
    expect(getAssessment("stage-2-assessment")?.status).toBe("planned");
  });
});
