import { describe, it, expect, beforeEach } from "vitest";

import {
  getTextContent,
  offsetToRange,
  wrapRangeWithMark,
  unwrapMarks,
} from "@/services/domText";

let root: HTMLElement;

beforeEach(() => {
  document.body.innerHTML = "";
  root = document.createElement("div");
  root.innerHTML = "<p>Hello <em>brave</em> world</p><p>Second paragraph</p>";
  document.body.appendChild(root);
});

describe("getTextContent", () => {
  it("returns concatenated text", () => {
    expect(getTextContent(root)).toBe("Hello brave worldSecond paragraph");
  });
});

describe("offsetToRange", () => {
  it("maps offsets within a single text node", () => {
    const range = offsetToRange(root, 0, 5);
    expect(range).not.toBeNull();
    expect(range!.toString()).toBe("Hello");
  });

  it("maps offsets spanning element boundaries", () => {
    const range = offsetToRange(root, 6, 17); // "brave world"
    expect(range!.toString()).toBe("brave world");
  });

  it("returns null when out of bounds", () => {
    expect(offsetToRange(root, 500, 510)).toBeNull();
  });
});

describe("wrapRangeWithMark", () => {
  it("wraps a range inside one text node", () => {
    const marks = wrapRangeWithMark(root, 0, 5, "hl", { id: "a1" }, "yellow");
    expect(marks).toHaveLength(1);
    expect(marks[0].textContent).toBe("Hello");
    expect(marks[0].className).toBe("hl");
    expect(marks[0].dataset.id).toBe("a1");
    expect(getTextContent(root)).toBe("Hello brave worldSecond paragraph");
  });

  it("wraps ranges crossing element boundaries with one mark per text node", () => {
    const marks = wrapRangeWithMark(root, 6, 17, "hl");
    expect(marks.length).toBe(2); // "brave" inside <em> + " world"
    expect(marks.map((m) => m.textContent).join("")).toBe("brave world");
  });
});

describe("unwrapMarks", () => {
  it("restores the original text structure", () => {
    wrapRangeWithMark(root, 0, 11, "hl");
    unwrapMarks(root, "hl");
    expect(root.querySelectorAll("mark.hl")).toHaveLength(0);
    expect(getTextContent(root)).toBe("Hello brave worldSecond paragraph");
  });
});
