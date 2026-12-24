import { cacheLife, cacheTag } from "next/cache";
import {
  parseIssResponse,
  parseJplCloseApproaches,
  parseUpcomingLaunches,
  type IssTelemetryData,
  type JplCloseApproachData,
  type JplCloseApproachItem,
  type RawJplCadResponse,
  type RawLl2Response,
  type RawWhereTheIssResponse,
  type UpcomingLaunchesData,
  type UpcomingLaunchItem,
} from "@/lib/space/live-parsers";

export {
  parseIssResponse,
  parseJplCloseApproaches,
  parseUpcomingLaunches,
  type IssTelemetryData,
  type JplCloseApproachData,
  type JplCloseApproachItem,
  type UpcomingLaunchesData,
  type UpcomingLaunchItem,
};

async function fetchJsonWithTimeout<T>(
  url: string,
  timeoutMs = 4500
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent":
          "CosmosEducationalObservatory/1.0 (https://github.com/gustavinzx/cosmos)",
      },
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} from ${url}`);
    }
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}

let lastIssSnapshot: { atMs: number; data: IssTelemetryData } | null = null;

export async function getLiveIssTelemetry(): Promise<IssTelemetryData> {
  const now = Date.now();
  if (lastIssSnapshot && now - lastIssSnapshot.atMs < 30_000) {
    return lastIssSnapshot.data;
  }

  try {
    const raw = await fetchJsonWithTimeout<RawWhereTheIssResponse>(
      "https://api.wheretheiss.at/v1/satellites/25544",
      2500
    );
    const parsed = parseIssResponse(raw);
    lastIssSnapshot = { atMs: now, data: parsed };
    return parsed;
  } catch (err) {
    if (lastIssSnapshot) {
      return lastIssSnapshot.data;
    }
    throw err;
  }
}

let lastLaunchesCache: UpcomingLaunchesData | null = null;

export async function getUpcomingLaunches(): Promise<UpcomingLaunchesData> {
  "use cache";
  cacheLife({ stale: 1800, revalidate: 1800, expire: 7200 });
  cacheTag("space-upcoming-launches");

  const primaryUrl =
    "https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=6&mode=normal&hide_recent_previous=true";
  const devMirrorUrl =
    "https://lldev.thespacedevs.com/2.2.0/launch/upcoming/?limit=6&mode=normal&hide_recent_previous=true";

  try {
    const raw = await fetchJsonWithTimeout<RawLl2Response>(primaryUrl, 4500);
    const items = parseUpcomingLaunches(raw);
    const result: UpcomingLaunchesData = {
      fetchedAtIso: new Date().toISOString(),
      sourceName: "The Space Devs — Launch Library 2",
      sourceUrl: "https://thespacedevs.com/llapi",
      items,
    };
    if (items.length > 0) lastLaunchesCache = result;
    return result;
  } catch {
    try {
      const rawDev = await fetchJsonWithTimeout<RawLl2Response>(
        devMirrorUrl,
        4500
      );
      const items = parseUpcomingLaunches(rawDev);
      return {
        fetchedAtIso: new Date().toISOString(),
        sourceName: "The Space Devs — Launch Library 2 (Mirror)",
        sourceUrl: "https://thespacedevs.com/llapi",
        items,
      };
    } catch (finalErr) {
      if (lastLaunchesCache) return lastLaunchesCache;
      throw finalErr;
    }
  }
}

export async function getJplCloseApproaches(): Promise<JplCloseApproachData> {
  "use cache";
  cacheLife({ stale: 3600, revalidate: 3600, expire: 14400 });
  cacheTag("jpl-cad-close-approaches");

  const url =
    "https://ssd-api.jpl.nasa.gov/cad.api?dist-max=0.05&date-min=now&date-max=%2B60&sort=dist&limit=6";
  const raw = await fetchJsonWithTimeout<RawJplCadResponse>(url, 4500);
  return parseJplCloseApproaches(raw);
}
