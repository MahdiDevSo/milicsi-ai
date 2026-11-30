import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

// Clean up rendered components after every test
afterEach(() => {
  cleanup();
});

// jsdom does not implement element scrolling
if (typeof Element !== "undefined") {
  Element.prototype.scrollTo = vi.fn();
}
