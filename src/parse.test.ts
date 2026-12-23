import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { z } from "zod";
import { parseItems } from "./parse.js";

const fixture = z
  .object({ items: z.array(z.unknown()) })
  .parse(JSON.parse(readFileSync(new URL("../fixtures/upload.json", import.meta.url), "utf8")));

describe("parseItems", () => {
  it("accepts the 10 good items in the fixture and turns lastSeen into a Date", () => {
    const { items } = parseItems(fixture.items);

    expect(items).toHaveLength(10);
    expect(items[0]).toEqual({
      host: "web-01",
      software: "nginx",
      version: "1.27.3",
      lastSeen: new Date("2026-12-21T08:00:00Z"),
    });
    for (const item of items) {
      expect(item.lastSeen).toBeInstanceOf(Date);
    }
  });

  it("rejects the item whose lastSeen isn't a date and the item with no host, by position", () => {
    const { rejected } = parseItems(fixture.items);

    expect(rejected).toEqual([
      { index: 4, reason: expect.stringContaining("lastSeen") },
      { index: 11, reason: expect.stringContaining("host") },
    ]);
  });

  it("rejects items that aren't objects instead of throwing", () => {
    const { items, rejected } = parseItems([null, 42, "web-01"]);

    expect(items).toEqual([]);
    expect(rejected.map((r) => r.index)).toEqual([0, 1, 2]);
  });
});
