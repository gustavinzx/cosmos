import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  parseIssResponse,
  parseJplCloseApproaches,
  parseUpcomingLaunches,
} from "./live-parsers.ts";

describe("live-apis parsers", () => {
  it("normaliza a telemetria da ISS (Where the ISS at?)", () => {
    const parsed = parseIssResponse({
      name: "iss",
      id: 25544,
      latitude: -23.5505,
      longitude: -46.6333,
      altitude: 418.7,
      velocity: 27602.4,
      visibility: "daylight",
      footprint: 4501.2,
      timestamp: 1796931849,
    });

    assert.equal(parsed.noradId, 25544);
    assert.ok(Math.abs(parsed.latitude - -23.5505) < 1e-4);
    assert.ok(Math.abs(parsed.longitude - -46.6333) < 1e-4);
    assert.ok(Math.abs(parsed.altitudeKm - 418.7) < 0.1);
    assert.ok(Math.abs(parsed.velocityKmh - 27602.4) < 0.1);
    assert.equal(parsed.visibility, "daylight");
  });

  it("normaliza a lista de próximos lançamentos da Launch Library 2", () => {
    const items = parseUpcomingLaunches({
      results: [
        {
          id: "launch-1",
          name: "Falcon 9 Block 5 | Starlink Group 12-4",
          net: "2026-12-12T14:30:00Z",
          image:
            "https://thespacedevs-prod.nyc3.digitaloceanspaces.com/test.jpg",
          status: { abbrev: "Go", name: "Go for Launch" },
          launch_service_provider: { name: "SpaceX" },
          rocket: { configuration: { full_name: "Falcon 9 Block 5" } },
          mission: {
            name: "Starlink Group 12-4",
            description: "Lançamento de satélites em órbita baixa.",
            orbit: { name: "Low Earth Orbit" },
          },
          pad: {
            name: "SLC-40",
            location: { name: "Cape Canaveral, FL, USA" },
          },
        },
      ],
    });

    assert.equal(items.length, 1);
    assert.equal(items[0].missionName, "Starlink Group 12-4");
    assert.equal(items[0].providerName, "SpaceX");
    assert.equal(items[0].statusAbbrev, "Go");
    assert.equal(items[0].orbitName, "Low Earth Orbit");
  });

  it("converte distâncias em UA para distâncias lunares e km no JPL CAD", () => {
    const parsed = parseJplCloseApproaches({
      count: "1",
      fields: ["des", "cd", "dist", "v_rel", "h"],
      data: [["2026 XE4", "2026-Dec-11 12:14", "0.0024473", "19.45", "28.4"]],
    });

    assert.equal(parsed.totalCount, 1);
    assert.equal(parsed.items.length, 1);
    assert.equal(parsed.items[0].designation, "2026 XE4");
    assert.ok(parsed.items[0].distanceLunar > 0.9);
    assert.ok(parsed.items[0].distanceLunar < 1.1);
  });
});
