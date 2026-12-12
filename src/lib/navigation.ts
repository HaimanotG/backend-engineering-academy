import {
  Bookmark,
  BookOpen,
  Boxes,
  ClipboardCheck,
  Database,
  FileCode2,
  FlaskConical,
  Layers,
  LayoutDashboard,
  Map,
  Network,
  NotebookPen,
  TrendingUp,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const learningNav: NavItem[] = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Course Roadmap", href: "/roadmap", icon: Map },
  { label: "All Modules", href: "/modules", icon: Layers },
  { label: "Practical Labs", href: "/labs", icon: FlaskConical },
  { label: "Assessments", href: "/assessments", icon: ClipboardCheck },
];

export const referenceNav: NavItem[] = [
  { label: "PHP Handbook", href: "/reference/php", icon: FileCode2 },
  { label: "Laravel Handbook", href: "/reference/laravel", icon: Boxes },
  { label: "Database Engineering", href: "/reference/database", icon: Database },
  { label: "Backend Architecture", href: "/reference/architecture", icon: Network },
  { label: "Cheat Sheets", href: "/cheatsheets", icon: Zap },
  { label: "Glossary", href: "/glossary", icon: BookOpen },
];

export const personalNav: NavItem[] = [
  { label: "Bookmarks", href: "/bookmarks", icon: Bookmark },
  { label: "My Notes", href: "/notes", icon: NotebookPen },
  { label: "Learning Progress", href: "/progress", icon: TrendingUp },
];
