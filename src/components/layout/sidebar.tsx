import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Check,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Circle,
} from "lucide-react";
import { Brand } from "@/components/brand";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
  Progress,
} from "@/components/ui/data-display";
import { Tooltip } from "@/components/ui/overlay";
import { useAcademy } from "@/lib/store/academy-store";
import {
  lessonHref,
  moduleHref,
  modulesForStage,
  stages,
} from "@/lib/content/loaders";
import { moduleStats, stageStats } from "@/lib/progress";
import { learningNav, personalNav, referenceNav, type NavItem } from "@/lib/navigation";
import { cn } from "@/lib/utils";

function SidebarLink({
  item,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  const link = (
    <NavLink
      to={item.href}
      end={item.href === "/"}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          "group relative flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] font-medium text-foreground-muted transition-colors duration-150 hover:bg-surface-2 hover:text-foreground",
          isActive &&
            "nav-active-bar bg-accent-soft/70 text-foreground [&>svg]:text-accent",
          collapsed && "justify-center px-0",
        )
      }
    >
      <Icon className="h-4 w-4 shrink-0" strokeWidth={1.7} />
      {!collapsed ? <span className="truncate">{item.label}</span> : null}
    </NavLink>
  );

  return collapsed ? (
    <Tooltip label={item.label} side="right">
      {link}
    </Tooltip>
  ) : (
    link
  );
}

function GroupLabel({ children, collapsed }: { children: React.ReactNode; collapsed: boolean }) {
  if (collapsed) return <div className="mx-2 my-2 h-px bg-border" />;
  return (
    <p className="px-2.5 pb-1.5 pt-3 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
      {children}
    </p>
  );
}

export function SidebarContent({
  mobile = false,
  onNavigate,
}: {
  mobile?: boolean;
  onNavigate?: () => void;
}) {
  const { state, actions } = useAcademy();
  const collapsed = !mobile && state.sidebarCollapsed;
  const location = useLocation();
  const segments = location.pathname.split("/").filter(Boolean);
  const activeStage = segments[0] === "learn" ? segments[1] : undefined;
  const activeModule = segments[0] === "learn" ? segments[2] : undefined;
  const activeLesson = segments[0] === "learn" ? segments[3] : undefined;

  const [openStages, setOpenStages] = useState<Set<string>>(
    new Set(activeStage ? [activeStage] : []),
  );
  const [openModules, setOpenModules] = useState<Set<string>>(
    new Set(activeModule ? [activeModule] : []),
  );

  useEffect(() => {
    if (activeStage) {
      setOpenStages((previous) => new Set(previous).add(activeStage));
    }
    if (activeModule) {
      setOpenModules((previous) => new Set(previous).add(activeModule));
    }
  }, [activeStage, activeModule]);

  const completed = new Set(state.completedLessons);

  return (
    <div className="flex h-full min-h-0 flex-col bg-sidebar">
      {mobile ? (
        <div className="flex h-14 shrink-0 items-center border-b border-border px-4">
          <Brand />
        </div>
      ) : null}

      <nav
        aria-label="Primary"
        className={cn(
          "min-h-0 flex-1 overflow-y-auto overflow-x-hidden pb-4",
          collapsed ? "px-1.5 pt-2" : "px-2 pt-1",
        )}
      >
        <GroupLabel collapsed={collapsed}>Learning</GroupLabel>
        <div className="space-y-0.5">
          {learningNav.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        <GroupLabel collapsed={collapsed}>Reference</GroupLabel>
        <div className="space-y-0.5">
          {referenceNav.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        <GroupLabel collapsed={collapsed}>Personal</GroupLabel>
        <div className="space-y-0.5">
          {personalNav.map((item) => (
            <SidebarLink
              key={item.href}
              item={item}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          ))}
        </div>

        {!collapsed ? (
          <>
            <div className="mt-4 border-t border-border pt-3">
              <div className="flex items-center justify-between px-2.5">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/80">
                  Curriculum
                </p>
                <span className="text-[10px] tabular-nums text-muted-foreground/70">
                  {stages.length} stages
                </span>
              </div>
            </div>

            <div className="mt-1.5 space-y-0.5">
              {stages.map((stage) => {
                const stats = stageStats(stage, state);
                const stageOpen = openStages.has(stage.slug);
                return (
                  <Collapsible
                    key={stage.slug}
                    open={stageOpen}
                    onOpenChange={(open) => {
                      setOpenStages((previous) => {
                        const next = new Set(previous);
                        if (open) next.add(stage.slug);
                        else next.delete(stage.slug);
                        return next;
                      });
                    }}
                  >
                    <CollapsibleTrigger className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[11.5px] font-medium text-foreground-muted transition-colors hover:bg-surface-2 hover:text-foreground">
                      <span className="font-mono text-[9.5px] text-muted-foreground/80">
                        S{stage.number}
                      </span>
                      <span className="flex-1 truncate">{stage.shortTitle}</span>
                      <span className="font-mono text-[9.5px] tabular-nums text-muted-foreground/70">
                        {stats.percent === null ? "—" : `${Math.round(stats.percent)}%`}
                      </span>
                      <ChevronRight
                        className={cn(
                          "h-3 w-3 shrink-0 text-muted-foreground transition-transform duration-150",
                          stageOpen && "rotate-90",
                        )}
                      />
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <div className="mb-1 ml-[13px] border-l border-border pl-2">
                        <div className="px-2 pb-1.5 pt-1">
                          <Progress value={stats.percent ?? 0} className="h-0.5" />
                        </div>
                        {modulesForStage(stage.slug).map((module) => {
                          const moduleOpen = openModules.has(module.slug);
                          const mStats = moduleStats(module, completed);
                          const isActiveModule = module.slug === activeModule;
                          return (
                            <Collapsible
                              key={module.slug}
                              open={moduleOpen}
                              onOpenChange={(open) => {
                                setOpenModules((previous) => {
                                  const next = new Set(previous);
                                  if (open) next.add(module.slug);
                                  else next.delete(module.slug);
                                  return next;
                                });
                              }}
                            >
                              <div
                                className={cn(
                                  "flex items-center rounded-md transition-colors",
                                  isActiveModule && "bg-accent-soft/45",
                                )}
                              >
                                <NavLink
                                  to={moduleHref(module)}
                                  onClick={onNavigate}
                                  className={({ isActive }) =>
                                    cn(
                                      "flex min-w-0 flex-1 items-center gap-1.5 rounded-md py-1.5 pl-2 pr-1 text-[11.5px] text-foreground-muted transition-colors hover:text-foreground",
                                      (isActive || isActiveModule) && "text-foreground",
                                    )
                                  }
                                >
                                  <span className="w-[15px] shrink-0 font-mono text-[9px] text-muted-foreground/70">
                                    {String(module.number).padStart(2, "0")}
                                  </span>
                                  <span className="min-w-0 flex-1 truncate">{module.title}</span>
                                  {mStats.complete ? (
                                    <Check className="h-3 w-3 shrink-0 text-success" />
                                  ) : null}
                                </NavLink>
                                <CollapsibleTrigger
                                  className="flex h-7 w-6 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
                                  aria-label={`Toggle ${module.title} lessons`}
                                >
                                  <ChevronRight
                                    className={cn(
                                      "h-3 w-3 transition-transform duration-150",
                                      moduleOpen && "rotate-90",
                                    )}
                                  />
                                </CollapsibleTrigger>
                              </div>
                              <CollapsibleContent>
                                <div className="mb-1 ml-3 space-y-px border-l border-border/80 pl-2 pt-0.5">
                                  {module.lessons.map((lesson) => {
                                    const done = completed.has(lesson.id);
                                    const active = lesson.slug === activeLesson && isActiveModule;
                                    return (
                                      <NavLink
                                        key={lesson.id}
                                        to={lessonHref(module, lesson)}
                                        onClick={onNavigate}
                                        className={cn(
                                          "flex items-start gap-2 rounded-md py-1 pl-2 pr-1.5 text-[11px] leading-[1.45] transition-colors",
                                          active
                                            ? "bg-accent-soft/55 text-foreground"
                                            : "text-muted-foreground hover:bg-surface-2/60 hover:text-foreground",
                                          lesson.status === "outline" && !active && "opacity-70",
                                        )}
                                      >
                                        <span className="mt-[3px] flex h-3 w-3 shrink-0 items-center justify-center">
                                          {done ? (
                                            <Check className="h-3 w-3 text-accent" strokeWidth={3} />
                                          ) : active ? (
                                            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                                          ) : (
                                            <Circle
                                              className="h-2 w-2 text-muted-foreground/45"
                                              strokeWidth={2}
                                            />
                                          )}
                                        </span>
                                        <span className="line-clamp-2">{lesson.title}</span>
                                      </NavLink>
                                    );
                                  })}
                                </div>
                              </CollapsibleContent>
                            </Collapsible>
                          );
                        })}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                );
              })}
            </div>
          </>
        ) : null}
      </nav>

      <div className="shrink-0 border-t border-border p-2">
        {!collapsed ? (
          <p className="px-2 pb-2 pt-0.5 text-[10px] leading-relaxed text-muted-foreground/80">
            Local-first profile. Progress is stored in this browser.
          </p>
        ) : null}
        {!mobile ? (
          <button
            type="button"
            onClick={actions.toggleSidebar}
            className={cn(
              "flex h-8 w-full items-center gap-2 rounded-md px-2.5 text-[11.5px] font-medium text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground",
              collapsed && "justify-center px-0",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
            {!collapsed ? <span>Collapse sidebar</span> : null}
            <span className="sr-only">Toggle sidebar</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}

export function Sidebar() {
  const { state } = useAcademy();
  return (
    <aside
      className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] shrink-0 border-r border-border bg-sidebar transition-[width] duration-200 lg:block"
      style={{ width: state.sidebarCollapsed ? 72 : 272 }}
    >
      <SidebarContent />
    </aside>
  );
}
