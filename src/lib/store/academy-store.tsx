import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type {
  ADR,
  ActivityEvent,
  AssessmentAttempt,
  Bookmark,
  LabSubmission,
  MilestoneStatus,
  Note,
  PersistedState,
  ThemePreference,
} from "@/types/academy";

export const STORAGE_KEY = "bea:state:v1";
const VERSION = 1;

const defaultState: PersistedState = {
  version: VERSION,
  theme: "system",
  sidebarCollapsed: false,
  completedLessons: [],
  attempts: [],
  bookmarks: [],
  notes: [],
  reading: {},
  milestones: {},
  adrs: [],
  labSubmissions: {},
  activity: [],
  recentSearches: [],
};

function uid() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function applyTheme(theme: ThemePreference) {
  if (typeof document === "undefined") return;
  const resolved =
    theme === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : theme;
  document.documentElement.classList.toggle("dark", resolved === "dark");
  document.documentElement.style.colorScheme = resolved;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function hydrate(): PersistedState {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return defaultState;
    return {
      ...defaultState,
      ...parsed,
      version: VERSION,
      theme:
        parsed.theme === "light" || parsed.theme === "dark" || parsed.theme === "system"
          ? parsed.theme
          : defaultState.theme,
      sidebarCollapsed: parsed.sidebarCollapsed === true,
      completedLessons: asArray<string>(parsed.completedLessons).filter((id) => typeof id === "string"),
      attempts: asArray<AssessmentAttempt>(parsed.attempts),
      bookmarks: asArray<Bookmark>(parsed.bookmarks),
      notes: asArray<Note>(parsed.notes),
      reading: isRecord(parsed.reading) ? (parsed.reading as Record<string, number>) : {},
      milestones: isRecord(parsed.milestones)
        ? (parsed.milestones as Record<string, MilestoneStatus>)
        : {},
      adrs: asArray<ADR>(parsed.adrs),
      labSubmissions: isRecord(parsed.labSubmissions)
        ? (parsed.labSubmissions as Record<string, LabSubmission>)
        : {},
      activity: asArray<ActivityEvent>(parsed.activity).slice(0, 60),
      recentSearches: asArray<string>(parsed.recentSearches).filter(
        (item) => typeof item === "string",
      ),
    };
  } catch {
    return defaultState;
  }
}

type Input<T = void> = (value: T) => void;

class AcademyStore {
  private state: PersistedState = hydrate();
  private listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getSnapshot = () => this.state;

  private commit(next: PersistedState) {
    this.state = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* Storage can be unavailable in private mode; keep the in-memory state. */
    }
    for (const listener of this.listeners) listener();
  }

  private update(updater: (state: PersistedState) => PersistedState) {
    this.commit(updater(this.state));
  }

  private logActivity(state: PersistedState, event: Omit<ActivityEvent, "id" | "at">): PersistedState {
    const activity: ActivityEvent = { ...event, id: uid(), at: new Date().toISOString() };
    return { ...state, activity: [activity, ...state.activity].slice(0, 60) };
  }

  actions = {
    toggleLessonComplete: (input: { id: string; title: string; href: string }) => {
      this.update((state) => {
        const isComplete = state.completedLessons.includes(input.id);
        if (isComplete) {
          return {
            ...state,
            completedLessons: state.completedLessons.filter((id) => id !== input.id),
          };
        }
        return this.logActivity(
          {
            ...state,
            completedLessons: [...state.completedLessons, input.id],
          },
          { kind: "lesson-completed", label: `Completed “${input.title}”`, href: input.href },
        );
      });
    },

    setCurrentLesson: (lessonId: string) => {
      this.update((state) =>
        state.currentLessonId === lessonId ? state : { ...state, currentLessonId: lessonId },
      );
    },

    setReading: (lessonId: string, percent: number) => {
      const value = Math.round(Math.max(0, Math.min(100, percent)));
      this.update((state) => {
        const previous = state.reading[lessonId] ?? 0;
        if (value <= previous) return state;
        return { ...state, reading: { ...state.reading, [lessonId]: value } };
      });
    },

    toggleBookmark: (input: Omit<Bookmark, "id" | "createdAt">) => {
      let added = false;
      this.update((state) => {
        const existing = state.bookmarks.find(
          (bookmark) => bookmark.refType === input.refType && bookmark.refId === input.refId,
        );
        if (existing) {
          return { ...state, bookmarks: state.bookmarks.filter((bookmark) => bookmark.id !== existing.id) };
        }
        added = true;
        const bookmark: Bookmark = {
          ...input,
          id: uid(),
          createdAt: new Date().toISOString(),
        };
        return this.logActivity(
          { ...state, bookmarks: [bookmark, ...state.bookmarks] },
          { kind: "bookmark-added", label: `Bookmarked “${input.title}”`, href: input.url },
        );
      });
      return added;
    },

    removeBookmark: (id: string) => {
      this.update((state) => ({
        ...state,
        bookmarks: state.bookmarks.filter((bookmark) => bookmark.id !== id),
      }));
    },

    saveNote: (input: { lessonId: string; lessonTitle: string; lessonUrl: string; content: string }) => {
      this.update((state) => {
        const existing = state.notes.find((note) => note.lessonId === input.lessonId);
        if (!input.content.trim()) {
          return existing
            ? { ...state, notes: state.notes.filter((note) => note.id !== existing.id) }
            : state;
        }
        const now = new Date().toISOString();
        if (existing) {
          return {
            ...state,
            notes: state.notes.map((note) =>
              note.id === existing.id
                ? {
                    ...note,
                    content: input.content,
                    lessonTitle: input.lessonTitle,
                    lessonUrl: input.lessonUrl,
                    updatedAt: now,
                  }
                : note,
            ),
          };
        }
        const note: Note = {
          id: uid(),
          lessonId: input.lessonId,
          lessonTitle: input.lessonTitle,
          lessonUrl: input.lessonUrl,
          content: input.content,
          createdAt: now,
          updatedAt: now,
        };
        return this.logActivity(
          { ...state, notes: [note, ...state.notes] },
          { kind: "note-saved", label: `Saved a note on “${input.lessonTitle}”`, href: input.lessonUrl },
        );
      });
    },

    deleteNote: (id: string) => {
      this.update((state) => ({ ...state, notes: state.notes.filter((note) => note.id !== id) }));
    },

    recordAttempt: (attempt: AssessmentAttempt, assessmentTitle: string) => {
      this.update((state) => {
        const percent = attempt.maxScore === 0 ? 0 : Math.round((attempt.score / attempt.maxScore) * 100);
        return this.logActivity(
          { ...state, attempts: [attempt, ...state.attempts] },
          {
            kind: attempt.passed ? "assessment-passed" : "assessment-attempted",
            label: attempt.passed
              ? `Passed “${assessmentTitle}” with ${percent}%`
              : `Scored ${percent}% on “${assessmentTitle}”`,
            href: "/assessments",
          },
        );
      });
    },

    updateAttempt: (attempt: AssessmentAttempt) => {
      this.update((state) => ({
        ...state,
        attempts: state.attempts.map((item) => (item.id === attempt.id ? attempt : item)),
      }));
    },

    setMilestone: (id: string, status: MilestoneStatus, title: string) => {
      this.update((state) =>
        this.logActivity(
          { ...state, milestones: { ...state.milestones, [id]: status } },
          {
            kind: "milestone-updated",
            label: `Milestone “${title}” marked ${status.replace("-", " ")}`,
            href: "/project",
          },
        ),
      );
    },

    saveADR: (adr: ADR) => {
      this.update((state) => {
        const exists = state.adrs.some((item) => item.id === adr.id);
        return this.logActivity(
          {
            ...state,
            adrs: exists
              ? state.adrs.map((item) => (item.id === adr.id ? adr : item))
              : [adr, ...state.adrs],
          },
          { kind: "adr-saved", label: `Recorded ADR “${adr.title}”`, href: "/project" },
        );
      });
    },

    deleteADR: (id: string) => {
      this.update((state) => ({ ...state, adrs: state.adrs.filter((adr) => adr.id !== id) }));
    },

    setLabSubmission: (labSlug: string, submission: LabSubmission) => {
      this.update((state) =>
        this.logActivity(
          { ...state, labSubmissions: { ...state.labSubmissions, [labSlug]: submission } },
          {
            kind: "lab-updated",
            label: `Lab marked ${submission.status.replace("-", " ")}`,
            href: `/labs/${labSlug}`,
          },
        ),
      );
    },

    addRecentSearch: (query: string) => {
      const trimmed = query.trim();
      if (!trimmed) return;
      this.update((state) => ({
        ...state,
        recentSearches: [
          trimmed,
          ...state.recentSearches.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
        ].slice(0, 6),
      }));
    },

    setTheme: (theme: ThemePreference) => {
      applyTheme(theme);
      this.update((state) => ({ ...state, theme }));
    },

    toggleSidebar: () => {
      this.update((state) => ({ ...state, sidebarCollapsed: !state.sidebarCollapsed }));
    },

    importState: (raw: string) => {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (!isRecord(parsed)) return { ok: false as const, error: "The file does not contain a JSON object." };
        if (!Array.isArray(parsed.completedLessons) && !Array.isArray(parsed.attempts)) {
          return { ok: false as const, error: "This does not look like an Academy progress export." };
        }
        const merged: PersistedState = {
          ...defaultState,
          ...(parsed as Partial<PersistedState>),
          version: VERSION,
          theme: this.state.theme,
          sidebarCollapsed: this.state.sidebarCollapsed,
        };
        this.commit(merged);
        applyTheme(merged.theme);
        return { ok: true as const };
      } catch {
        return { ok: false as const, error: "Could not parse the selected file as JSON." };
      }
    },

    resetProgress: () => {
      this.commit({
        ...defaultState,
        theme: this.state.theme,
        sidebarCollapsed: this.state.sidebarCollapsed,
      });
      applyTheme(this.state.theme);
    },
  };
}

export const academyStore = new AcademyStore();

interface AcademyContextValue {
  state: PersistedState;
  actions: typeof academyStore.actions;
}

const AcademyContext = createContext<AcademyContextValue | null>(null);

export function AcademyProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(
    academyStore.subscribe,
    academyStore.getSnapshot,
    academyStore.getSnapshot,
  );

  useEffect(() => {
    applyTheme(state.theme);
  }, [state.theme]);

  useEffect(() => {
    if (state.theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => applyTheme("system");
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [state.theme]);

  return (
    <AcademyContext.Provider value={{ state, actions: academyStore.actions }}>
      {children}
    </AcademyContext.Provider>
  );
}

export function useAcademy() {
  const value = useContext(AcademyContext);
  if (!value) throw new Error("useAcademy must be used inside <AcademyProvider>");
  return value;
}

export function useAcademyState<T>(selector: (state: PersistedState) => T): T {
  return selector(useAcademy().state);
}

export function isBookmarked(state: PersistedState, refId: string, refType: Bookmark["refType"]) {
  return state.bookmarks.some((bookmark) => bookmark.refType === refType && bookmark.refId === refId);
}

export function noteForLesson(state: PersistedState, lessonId: string) {
  return state.notes.find((note) => note.lessonId === lessonId);
}

export type AcademyActions = typeof academyStore.actions;
export type { Input };
