import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { app } from "./app.js";

const fixture = readFileSync(new URL("../fixtures/upload.json", import.meta.url), "utf8");

function post(body: string) {
  return app.request("/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

const good = { host: "web-01", software: "nginx", version: "1.27.3", lastSeen: "2026-12-21T08:00:00Z" };

describe("POST /uploads", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-22T12:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("summarises the fixture and reports its two bad items", async () => {
    const res = await post(fixture);

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      servers: [
        {
          host: "cache-01",
          lastSeen: "2026-11-12T22:00:00.000Z",
          stale: true,
          software: [
            { name: "openssl", version: "3.0.13" },
            { name: "redis", version: "7.2.6" },
          ],
        },
        {
          host: "db-01",
          lastSeen: "2026-12-19T03:00:00.000Z",
          stale: false,
          software: [
            { name: "openssl", version: "3.0.15" },
            { name: "postgresql", version: "17.2" },
          ],
        },
        {
          host: "web-01",
          lastSeen: "2026-12-21T08:00:00.000Z",
          stale: false,
          software: [
            { name: "nginx", version: "1.27.3" },
            { name: "node", version: "22.12.0" },
            { name: "openssl", version: "3.4.0" },
          ],
        },
        {
          host: "web-02",
          lastSeen: "2026-12-20T09:15:00.000Z",
          stale: false,
          software: [
            { name: "nginx", version: "1.26.2" },
            { name: "openssl", version: "3.3.2" },
          ],
        },
      ],
      rejected: [
        { index: 4, reason: expect.stringContaining("lastSeen") },
        { index: 11, reason: expect.stringContaining("host") },
      ],
    });
  });

  it("keeps the good item and reports the bad one next to it", async () => {
    const res = await post(JSON.stringify({ items: [good, { ...good, version: 7 }] }));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({
      servers: [
        {
          host: "web-01",
          lastSeen: "2026-12-21T08:00:00.000Z",
          stale: false,
          software: [{ name: "nginx", version: "1.27.3" }],
        },
      ],
      rejected: [{ index: 1, reason: expect.stringContaining("version") }],
    });
  });

  it("returns 400 for an empty list", async () => {
    const res = await post(JSON.stringify({ items: [] }));

    expect(res.status).toBe(400);
  });

  it("returns 400 for more than 1,000 items", async () => {
    const res = await post(JSON.stringify({ items: Array.from({ length: 1001 }, () => good) }));

    expect(res.status).toBe(400);
  });

  it("returns 400 for broken JSON", async () => {
    const res = await post('{ "items": [');

    expect(res.status).toBe(400);
  });

  it("returns 413 for a body over 1 MB", async () => {
    const res = await post(JSON.stringify({ items: [{ ...good, version: "x".repeat(1024 * 1024) }] }));

    expect(res.status).toBe(413);
  });
});
