import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { z } from "zod";
import { parseItems } from "./parse.js";
import { summarise } from "./summarise.js";

const MAX_BODY_BYTES = 1024 * 1024;
const MAX_ITEMS = 1000;

const uploadSchema = z.object({
  items: z.array(z.unknown()).min(1).max(MAX_ITEMS),
});

export const app = new Hono();

app.get("/health", (c) => c.json({ status: "ok" }));

app.post("/uploads", bodyLimit({ maxSize: MAX_BODY_BYTES }), async (c) => {
  let json: unknown;
  try {
    json = await c.req.json();
  } catch {
    return c.json({ error: "body is not valid JSON" }, 400);
  }

  const body = uploadSchema.safeParse(json);
  if (!body.success) {
    return c.json({ error: `items must be a list of 1 to ${MAX_ITEMS} entries` }, 400);
  }

  const { items, rejected } = parseItems(body.data.items);
  return c.json({ servers: summarise(items, new Date()), rejected });
});
