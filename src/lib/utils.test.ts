import { afterEach, describe, expect, it, vi } from "vitest";
import {
  clamp,
  formatDate,
  formatDuration,
  formatPercent,
  initials,
  pad2,
  pluralize,
  relativeTime,
} from "@/lib/utils";

describe("pad2", () => {
  it("pads single digits", () => {
    expect(pad2(1)).toBe("01");
    expect(pad2(12)).toBe("12");
  });
});

describe("formatDuration", () => {
  it("formats minutes under an hour", () => {
    expect(formatDuration(45)).toBe("45 min");
  });

  it("formats whole hours", () => {
    expect(formatDuration(60)).toBe("1 hr");
    expect(formatDuration(120)).toBe("2 hr");
  });

  it("formats hours and minutes", () => {
    expect(formatDuration(90)).toBe("1 hr 30 min");
  });
});

describe("formatPercent", () => {
  it("rounds and appends a percent sign", () => {
    expect(formatPercent(66.6)).toBe("67%");
  });

  it("returns an em dash for null, undefined and NaN", () => {
    expect(formatPercent(null)).toBe("—");
    expect(formatPercent(undefined)).toBe("—");
    expect(formatPercent(Number.NaN)).toBe("—");
  });
});

describe("pluralize", () => {
  it("uses the singular for one", () => {
    expect(pluralize(1, "lesson")).toBe("1 lesson");
  });

  it("uses the plural otherwise", () => {
    expect(pluralize(0, "lesson")).toBe("0 lessons");
    expect(pluralize(3, "entry", "entries")).toBe("3 entries");
  });
});

describe("initials", () => {
  it("takes up to two initials", () => {
    expect(initials("Haimanot Getu")).toBe("HG");
    expect(initials("  ada   lovelace  byron ")).toBe("AL");
  });

  it("handles a single name", () => {
    expect(initials("Plato")).toBe("P");
  });
});

describe("clamp", () => {
  it("bounds values to the range", () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-1, 0, 10)).toBe(0);
    expect(clamp(11, 0, 10)).toBe(10);
  });
});

describe("formatDate", () => {
  it("formats a valid ISO date", () => {
    expect(formatDate("2026-02-14T10:00:00Z")).toBe("Feb 14, 2026");
  });

  it("returns an em dash for an invalid date", () => {
    expect(formatDate("not-a-date")).toBe("—");
  });
});

describe("relativeTime", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("returns just now for very recent timestamps", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));

    expect(relativeTime("2026-01-01T11:59:30Z")).toBe("just now");
  });

  it("formats minutes and hours ago", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T12:00:00Z"));

    expect(relativeTime("2026-01-01T11:50:00Z")).toBe("10 minutes ago");
    expect(relativeTime("2026-01-01T10:00:00Z")).toBe("2 hours ago");
  });

  it("formats days ago within a week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-10T12:00:00Z"));

    expect(relativeTime("2026-01-07T12:00:00Z")).toBe("3 days ago");
  });

  it("falls back to a short date beyond a week", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-20T12:00:00Z"));

    expect(relativeTime("2026-01-01T12:00:00Z")).toBe("Jan 1");
  });

  it("returns an empty string for an invalid timestamp", () => {
    expect(relativeTime("garbage")).toBe("");
  });
});
