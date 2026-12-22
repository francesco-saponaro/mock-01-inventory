import { describe, expect, it } from "vitest";
import { summarise } from "./summarise.js";

const now = new Date("2026-12-22T12:00:00Z");
const DAY = 24 * 60 * 60 * 1000;

function daysAgo(days: number): Date {
  return new Date(now.getTime() - days * DAY);
}

describe("summarise", () => {
  it("groups two servers with two items each, sorted by host and by software name", () => {
    const items = [
      { host: "web-01", software: "nginx", version: "1.27.3", lastSeen: daysAgo(1) },
      { host: "db-01", software: "postgresql", version: "17.2", lastSeen: daysAgo(3) },
      { host: "web-01", software: "node", version: "22.12.0", lastSeen: daysAgo(2) },
      { host: "db-01", software: "openssl", version: "3.0.15", lastSeen: daysAgo(5) },
    ];

    expect(summarise(items, now)).toEqual([
      {
        host: "db-01",
        lastSeen: daysAgo(3),
        stale: false,
        software: [
          { name: "openssl", version: "3.0.15" },
          { name: "postgresql", version: "17.2" },
        ],
      },
      {
        host: "web-01",
        lastSeen: daysAgo(1),
        stale: false,
        software: [
          { name: "nginx", version: "1.27.3" },
          { name: "node", version: "22.12.0" },
        ],
      },
    ]);
  });

  it("treats host names that differ only in case and surrounding spaces as the same server", () => {
    const items = [
      { host: "Web-01 ", software: "nginx", version: "1.27.3", lastSeen: daysAgo(1) },
      { host: "web-01", software: "node", version: "22.12.0", lastSeen: daysAgo(2) },
    ];

    expect(summarise(items, now)).toEqual([
      {
        host: "web-01",
        lastSeen: daysAgo(1),
        stale: false,
        software: [
          { name: "nginx", version: "1.27.3" },
          { name: "node", version: "22.12.0" },
        ],
      },
    ]);
  });

  it("keeps the version with the newest lastSeen when the same software appears twice", () => {
    const items = [
      { host: "db-01", software: "postgresql", version: "17.2", lastSeen: daysAgo(3) },
      { host: "db-01", software: "postgresql", version: "16.4", lastSeen: daysAgo(10) },
    ];

    expect(summarise(items, now)).toEqual([
      {
        host: "db-01",
        lastSeen: daysAgo(3),
        stale: false,
        software: [{ name: "postgresql", version: "17.2" }],
      },
    ]);
  });

  it.each([
    { days: 29, stale: false },
    { days: 30, stale: false },
    { days: 31, stale: true },
  ])("marks a server last seen $days days ago as stale: $stale", ({ days, stale }) => {
    const items = [{ host: "cache-01", software: "redis", version: "7.2.6", lastSeen: daysAgo(days) }];

    const [server] = summarise(items, now);

    expect(server?.stale).toBe(stale);
  });

  it("returns an empty list for an empty list", () => {
    expect(summarise([], now)).toEqual([]);
  });
});
