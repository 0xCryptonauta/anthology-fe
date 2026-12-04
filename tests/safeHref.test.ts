import { describe, expect, test } from "bun:test";
import { toSafeHref } from "../src/utils/safeHref";

describe("toSafeHref", () => {
  test("keeps http, https, mailto, and tel", () => {
    expect(toSafeHref("https://example.com/a?b=1")).toBe(
      "https://example.com/a?b=1"
    );
    expect(toSafeHref("http://example.com")).toBe("http://example.com/");
    expect(toSafeHref("mailto:ana@example.com")).toBe("mailto:ana@example.com");
    expect(toSafeHref("tel:+123456789")).toBe("tel:+123456789");
  });

  test("rejects executable and local protocols", () => {
    for (const raw of [
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "blob:https://example.com/id",
      "file:///etc/passwd",
      "vbscript:msgbox(1)",
    ]) {
      expect(toSafeHref(raw)).toBeNull();
    }
  });

  test("rejects relative, empty, and invalid values", () => {
    expect(toSafeHref("/relative")).toBeNull();
    expect(toSafeHref("")).toBeNull();
    expect(toSafeHref("   ")).toBeNull();
    expect(toSafeHref("not a url")).toBeNull();
  });

  test("trims surrounding whitespace before parsing", () => {
    expect(toSafeHref("  https://example.com  ")).toBe("https://example.com/");
  });
});
