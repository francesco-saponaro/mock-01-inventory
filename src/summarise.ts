const STALE_AFTER_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;

export type Item = {
  host: string;
  software: string;
  version: string;
  lastSeen: Date;
};

export type Software = {
  name: string;
  version: string;
};

export type Server = {
  host: string;
  lastSeen: Date;
  stale: boolean;
  software: Software[];
};

type Group = {
  lastSeen: Date;
  software: Map<string, { version: string; lastSeen: Date }>;
};

export function summarise(items: readonly Item[], now: Date): Server[] {
  const groups = new Map<string, Group>();

  for (const item of items) {
    const host = item.host.trim().toLowerCase();

    let group = groups.get(host);
    if (!group) {
      group = { lastSeen: item.lastSeen, software: new Map() };
      groups.set(host, group);
    }
    if (item.lastSeen > group.lastSeen) {
      group.lastSeen = item.lastSeen;
    }

    const seen = group.software.get(item.software);
    if (!seen || item.lastSeen > seen.lastSeen) {
      group.software.set(item.software, { version: item.version, lastSeen: item.lastSeen });
    }
  }

  const staleBefore = now.getTime() - STALE_AFTER_DAYS * DAY_MS;

  return [...groups]
    .map(([host, group]) => ({
      host,
      lastSeen: group.lastSeen,
      stale: group.lastSeen.getTime() < staleBefore,
      software: [...group.software]
        .map(([name, { version }]) => ({ name, version }))
        .sort((a, b) => compare(a.name, b.name)),
    }))
    .sort((a, b) => compare(a.host, b.host));
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}
