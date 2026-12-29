import { describe, expect, it } from "vitest";
import {
  DEFAULT_SCHEDULES,
  generateCollections,
  isAnnualSchedule,
  parseScheduleJson,
  starterSchedule,
} from "./schedules";

describe("Blainville annual collection schedules", () => {
  const base = DEFAULT_SCHEDULES[0];

  it("starts the north sector with household waste on Wednesday, January 6, then recycling one week later", () => {
    const events = generateCollections(base, "north");
    expect(events).toContainEqual({ date: "2027-01-06", bin: "garbage" });
    expect(events).toContainEqual({ date: "2027-01-13", bin: "recycling" });
    expect(events).toContainEqual({ date: "2027-01-20", bin: "garbage" });
  });

  it("starts the south sector one day earlier and keeps weekly organics on Thursdays", () => {
    const events = generateCollections(base, "south");
    expect(events).toContainEqual({ date: "2027-01-05", bin: "garbage" });
    expect(events).toContainEqual({ date: "2027-01-12", bin: "recycling" });
    expect(events).toContainEqual({ date: "2027-01-07", bin: "organics" });
    expect(events).toContainEqual({ date: "2027-01-14", bin: "organics" });
  });

  it("generates only dates in the configured calendar year, including the final 2027 collection week", () => {
    const events = generateCollections(base, "north");
    expect(events.every((event) => event.date.startsWith("2027-"))).toBe(true);
    expect(events).toContainEqual({ date: "2027-12-29", bin: "recycling" });
    expect(events).not.toContainEqual({ date: "2028-01-05", bin: "garbage" });
  });

  it("lets a sector-specific exception replace that date without changing the other sector", () => {
    const changed = {
      ...base,
      overrides: [{ date: "2027-01-06", sector: "north" as const, bins: [] }],
    };
    expect(generateCollections(changed, "north")).not.toContainEqual({ date: "2027-01-06", bin: "garbage" });
    expect(generateCollections(changed, "south")).toContainEqual({ date: "2027-01-05", bin: "garbage" });
  });

  it("validates portable annual records and rejects malformed schedule JSON", () => {
    expect(isAnnualSchedule(starterSchedule(2028))).toBe(true);
    expect(parseScheduleJson(JSON.stringify({ schedules: [starterSchedule(2028)] }))).toHaveLength(1);
    expect(() => parseScheduleJson("{}" )).toThrow();
    expect(isAnnualSchedule({ ...starterSchedule(2028), organicFirstDate: "2028-02-30" })).toBe(false);
  });
});
