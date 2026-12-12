import { useEffect, type RefObject } from "react";

const COPY_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>';
const CHECK_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';

function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  return new Promise<void>((resolve) => {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    resolve();
  });
}

function enhanceFigure(figure: HTMLElement) {
  if (figure.dataset.enhanced === "true") return;
  const pre = figure.querySelector("pre");
  if (!pre) return;
  figure.dataset.enhanced = "true";

  const language = pre.getAttribute("data-language") ?? "code";
  let header = figure.querySelector<HTMLElement>(".code-frame__header");
  const figcaption = figure.querySelector<HTMLElement>("figcaption");

  if (!header) {
    if (figcaption) {
      figcaption.classList.add("code-frame__header");
      header = figcaption;
      const languageTag = document.createElement("span");
      languageTag.className = "ml-auto font-mono text-[9px] uppercase tracking-wide opacity-70";
      languageTag.textContent = language;
      header.appendChild(languageTag);
    } else {
      header = document.createElement("div");
      header.className = "code-frame__header";
      const languageTag = document.createElement("span");
      languageTag.textContent = language;
      header.appendChild(languageTag);
      figure.insertBefore(header, pre);
    }
  }

  if (header.querySelector(".code-frame__copy")) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className =
    "code-frame__copy ml-2 inline-flex shrink-0 items-center gap-1 text-[10px] font-sans";
  button.setAttribute("aria-label", `Copy ${language} code`);
  button.innerHTML = `${COPY_ICON}<span>Copy</span>`;

  button.addEventListener("click", async () => {
    const lines = Array.from(pre.querySelectorAll("[data-line]"));
    const code = (lines.length > 0 ? lines.map((line) => line.textContent ?? "").join("\n") : pre.textContent ?? "")
      .replace(/\n$/, "");
    try {
      await copyText(code);
      button.innerHTML = `${CHECK_ICON}<span>Copied</span>`;
      button.dataset.copied = "true";
      window.setTimeout(() => {
        button.innerHTML = `${COPY_ICON}<span>Copy</span>`;
        delete button.dataset.copied;
      }, 1600);
    } catch {
      button.innerHTML = "<span>Failed</span>";
    }
  });

  header.appendChild(button);
}

export function useCodeEnhancement(ref: RefObject<HTMLElement | null>, contentKey: string) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return;

    const enhance = () => {
      root
        .querySelectorAll<HTMLElement>("figure[data-rehype-pretty-code-figure]")
        .forEach(enhanceFigure);
    };

    enhance();
    const observer = new MutationObserver(enhance);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [ref, contentKey]);
}
