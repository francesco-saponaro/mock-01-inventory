import { z } from "zod";
import type { Item } from "./summarise.js";

const itemSchema = z.object({
  host: z.string().trim().min(1),
  software: z.string().trim().min(1),
  version: z.string().trim().min(1),
  lastSeen: z.iso.datetime({ offset: true }).transform((value) => new Date(value)),
});

export type Rejected = {
  index: number;
  reason: string;
};

export function parseItems(input: readonly unknown[]): { items: Item[]; rejected: Rejected[] } {
  const items: Item[] = [];
  const rejected: Rejected[] = [];

  input.forEach((raw, index) => {
    const result = itemSchema.safeParse(raw);
    if (result.success) {
      items.push(result.data);
    } else {
      rejected.push({ index, reason: describe(result.error) });
    }
  });

  return { items, rejected };
}

function describe(error: z.ZodError): string {
  const issue = error.issues[0];
  if (!issue) return "invalid item";
  const path = issue.path.join(".");
  return path ? `${path}: ${issue.message}` : issue.message;
}
