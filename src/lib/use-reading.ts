import { useEffect, useState, type RefObject } from "react";

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export function useTableOfContents(ref: RefObject<HTMLElement | null>, contentKey: string) {
  const [headings, setHeadings] = useState<TocHeading[]>([]);
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    let frame = 0;

    const collect = () => {
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
      setHeadings(
        nodes.map((node) => ({
          id: node.id,
          text: node.textContent?.replace(/#$/, "").trim() ?? "",
          level: node.tagName === "H2" ? 2 : 3,
        })),
      );
    };

    const updateActive = () => {
      frame = 0;
      const nodes = Array.from(root.querySelectorAll<HTMLElement>("h2[id], h3[id]"));
      if (nodes.length === 0) return;
      let current = nodes[0].id;
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= 140) current = node.id;
        else break;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 8) {
        current = nodes[nodes.length - 1].id;
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(updateActive);
    };

    collect();
    updateActive();
    const observer = new MutationObserver(collect);
    observer.observe(root, { childList: true, subtree: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [ref, contentKey]);

  return { headings, activeId };
}

export function useReadingProgress(contentKey: string) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const documentHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (documentHeight <= 0) {
        setProgress(100);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / documentHeight) * 100)));
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [contentKey]);

  return progress;
}

export function useMountReady(delay = 0) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timeout = window.setTimeout(() => setReady(true), delay);
    return () => window.clearTimeout(timeout);
  }, [delay]);
  return ready;
}
