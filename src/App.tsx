import { lazy } from "react";
import { AcademyProvider } from "@/lib/store/academy-store";
import { TooltipProvider } from "@/components/ui/overlay";
import { AppShell } from "@/components/layout/app-shell";
import { createBrowserRouter, RouterProvider } from "react-router-dom";

const DashboardPage = lazy(() =>
  import("@/pages/dashboard").then((module) => ({ default: module.DashboardPage })),
);
const RoadmapPage = lazy(() =>
  import("@/pages/roadmap").then((module) => ({ default: module.RoadmapPage })),
);
const ModulesPage = lazy(() =>
  import("@/pages/modules").then((module) => ({ default: module.ModulesPage })),
);
const ModulePage = lazy(() =>
  import("@/pages/module").then((module) => ({ default: module.ModulePage })),
);
const LessonPage = lazy(() =>
  import("@/pages/lesson").then((module) => ({ default: module.LessonPage })),
);
const LabsPage = lazy(() =>
  import("@/pages/labs").then((module) => ({ default: module.LabsPage })),
);
const LabPage = lazy(() => import("@/pages/lab").then((module) => ({ default: module.LabPage })));
const AssessmentsPage = lazy(() =>
  import("@/pages/assessments").then((module) => ({ default: module.AssessmentsPage })),
);
const AssessmentPage = lazy(() =>
  import("@/pages/assessment").then((module) => ({ default: module.AssessmentPage })),
);
const ProjectPage = lazy(() =>
  import("@/pages/project").then((module) => ({ default: module.ProjectPage })),
);
const ReferenceIndexPage = lazy(() =>
  import("@/pages/reference").then((module) => ({ default: module.ReferenceIndexPage })),
);
const HandbookPage = lazy(() =>
  import("@/pages/reference").then((module) => ({ default: module.HandbookPage })),
);
const ReferenceEntryPage = lazy(() =>
  import("@/pages/reference").then((module) => ({ default: module.ReferenceEntryPage })),
);
const CheatsheetsPage = lazy(() =>
  import("@/pages/cheatsheets").then((module) => ({ default: module.CheatsheetsPage })),
);
const CheatsheetPage = lazy(() =>
  import("@/pages/cheatsheets").then((module) => ({ default: module.CheatsheetPage })),
);
const GlossaryPage = lazy(() =>
  import("@/pages/glossary").then((module) => ({ default: module.GlossaryPage })),
);
const BookmarksPage = lazy(() =>
  import("@/pages/bookmarks").then((module) => ({ default: module.BookmarksPage })),
);
const NotesPage = lazy(() =>
  import("@/pages/notes").then((module) => ({ default: module.NotesPage })),
);
const ProgressPage = lazy(() =>
  import("@/pages/progress").then((module) => ({ default: module.ProgressPage })),
);
const SearchPage = lazy(() =>
  import("@/pages/search").then((module) => ({ default: module.SearchPage })),
);
const NotFoundPage = lazy(() =>
  import("@/pages/not-found").then((module) => ({ default: module.NotFoundPage })),
);

const router = createBrowserRouter(
  [
    {
      element: <AppShell />,
      children: [
        { path: "/", element: <DashboardPage /> },
        { path: "/roadmap", element: <RoadmapPage /> },
        { path: "/modules", element: <ModulesPage /> },
        { path: "/learn/:stageSlug/:moduleSlug", element: <ModulePage /> },
        { path: "/learn/:stageSlug/:moduleSlug/:lessonSlug", element: <LessonPage /> },
        { path: "/labs", element: <LabsPage /> },
        { path: "/labs/:labSlug", element: <LabPage /> },
        { path: "/assessments", element: <AssessmentsPage /> },
        { path: "/assessments/:assessmentSlug", element: <AssessmentPage /> },
        { path: "/project", element: <ProjectPage /> },
        { path: "/reference", element: <ReferenceIndexPage /> },
        { path: "/reference/:handbookSlug", element: <HandbookPage /> },
        { path: "/reference/:handbookSlug/:entrySlug", element: <ReferenceEntryPage /> },
        { path: "/cheatsheets", element: <CheatsheetsPage /> },
        { path: "/cheatsheets/:sheetSlug", element: <CheatsheetPage /> },
        { path: "/glossary", element: <GlossaryPage /> },
        { path: "/bookmarks", element: <BookmarksPage /> },
        { path: "/notes", element: <NotesPage /> },
        { path: "/progress", element: <ProgressPage /> },
        { path: "/search", element: <SearchPage /> },
        { path: "*", element: <NotFoundPage /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" },
);

export function App() {
  return (
    <AcademyProvider>
      <TooltipProvider delayDuration={200}>
        <RouterProvider router={router} />
      </TooltipProvider>
    </AcademyProvider>
  );
}
