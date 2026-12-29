export type Sector = "north" | "south";
export type BinType = "recycling" | "organics" | "garbage";
export type MixedBinType = Exclude<BinType, "organics">;

export interface SectorSchedule {
  weekday: number;
  firstDate: string;
  firstBin: MixedBinType;
}

export interface ScheduleOverride {
  date: string;
  sector?: Sector;
  bins: BinType[];
}

export interface AnnualSchedule {
  year: number;
  organicWeekday: number;
  organicFirstDate: string;
  sectorSchedules: Record<Sector, SectorSchedule>;
  overrides?: ScheduleOverride[];
}

export interface CollectionEvent {
  date: string;
  bin: BinType;
}

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export const DEFAULT_SCHEDULES: AnnualSchedule[] = [
  {
    year: 2027,
    organicWeekday: 4,
    organicFirstDate: "2027-01-07",
    sectorSchedules: {
      north: { weekday: 3, firstDate: "2027-01-06", firstBin: "garbage" },
      south: { weekday: 2, firstDate: "2027-01-05", firstBin: "garbage" },
    },
    overrides: [],
  },
];

function isoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function utcDate(date: string): Date {
  return new Date(`${date}T00:00:00.000Z`);
}

function isRealIsoDate(value: unknown, year?: number): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = utcDate(value);
  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value &&
    (year === undefined || date.getUTCFullYear() === year)
  );
}

const isWeekday = (value: unknown): value is number =>
  Number.isInteger(value) && typeof value === "number" && value >= 0 && value <= 6;

const isBinType = (value: unknown): value is BinType =>
  value === "recycling" || value === "organics" || value === "garbage";

export function isAnnualSchedule(value: unknown): value is AnnualSchedule {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AnnualSchedule>;
  const year = candidate.year;
  if (!Number.isInteger(year) || typeof year !== "number" || year < 1900 || year > 2200) return false;
  if (!isWeekday(candidate.organicWeekday) || !isRealIsoDate(candidate.organicFirstDate, year)) return false;
  if (utcDate(candidate.organicFirstDate).getUTCDay() !== candidate.organicWeekday) return false;
  if (!candidate.sectorSchedules || typeof candidate.sectorSchedules !== "object") return false;

  for (const sector of ["north", "south"] as const) {
    const schedule = candidate.sectorSchedules[sector];
    if (
      !schedule ||
      !isWeekday(schedule.weekday) ||
      !isRealIsoDate(schedule.firstDate, year) ||
      utcDate(schedule.firstDate).getUTCDay() !== schedule.weekday ||
      (schedule.firstBin !== "garbage" && schedule.firstBin !== "recycling")
    ) return false;
  }

  if (candidate.overrides !== undefined) {
    if (!Array.isArray(candidate.overrides)) return false;
    for (const override of candidate.overrides) {
      if (
        !override ||
        !isRealIsoDate(override.date, year) ||
        (override.sector !== undefined && override.sector !== "north" && override.sector !== "south") ||
        !Array.isArray(override.bins) ||
        !override.bins.every(isBinType)
      ) return false;
    }
  }

  return true;
}

export function parseScheduleJson(json: string): AnnualSchedule[] {
  const parsed: unknown = JSON.parse(json);
  const rawSchedules = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === "object" && "schedules" in parsed
      ? (parsed as { schedules: unknown }).schedules
      : undefined;
  if (!Array.isArray(rawSchedules) || rawSchedules.length === 0 || !rawSchedules.every(isAnnualSchedule)) {
    throw new Error("The file must contain a non-empty schedules array with valid annual schedule records.");
  }
  const years = rawSchedules.map((schedule) => schedule.year);
  if (new Set(years).size !== years.length) throw new Error("Each schedule year can appear only once.");
  return rawSchedules as AnnualSchedule[];
}

export function mergeSchedules(base: AnnualSchedule[], local: AnnualSchedule[]): AnnualSchedule[] {
  const byYear = new Map<number, AnnualSchedule>();
  for (const schedule of base) byYear.set(schedule.year, schedule);
  for (const schedule of local) {
    if (isAnnualSchedule(schedule)) byYear.set(schedule.year, schedule);
  }
  return [...byYear.values()].sort((a, b) => a.year - b.year);
}

export function generateCollections(schedule: AnnualSchedule, sector: Sector): CollectionEvent[] {
  if (!isAnnualSchedule(schedule)) return [];
  const events: CollectionEvent[] = [];
  const sectorSchedule = schedule.sectorSchedules[sector];
  const organicStart = utcDate(schedule.organicFirstDate).getTime();
  const mixedStart = utcDate(sectorSchedule.firstDate).getTime();

  for (let month = 0; month < 12; month++) {
    const daysInMonth = new Date(Date.UTC(schedule.year, month + 1, 0)).getUTCDate();
    for (let day = 1; day <= daysInMonth; day++) {
      const date = isoDate(schedule.year, month, day);
      const timestamp = utcDate(date).getTime();
      const weekday = utcDate(date).getUTCDay();
      const bins: BinType[] = [];

      if (weekday === schedule.organicWeekday) {
        const weeksSinceOrganicStart = (timestamp - organicStart) / WEEK_MS;
        if (Number.isInteger(weeksSinceOrganicStart) && weeksSinceOrganicStart >= 0) bins.push("organics");
      }

      if (weekday === sectorSchedule.weekday) {
        const weeksSinceMixedStart = (timestamp - mixedStart) / WEEK_MS;
        if (Number.isInteger(weeksSinceMixedStart) && weeksSinceMixedStart >= 0) {
          const startsWithGarbage = sectorSchedule.firstBin === "garbage";
          const garbageWeek = Math.trunc(weeksSinceMixedStart) % 2 === 0;
          bins.push(garbageWeek === startsWithGarbage ? "garbage" : "recycling");
        }
      }

      const applicableOverrides = (schedule.overrides ?? [])
        .filter((override) => override.date === date && (override.sector === undefined || override.sector === sector))
        .sort((a, b) => Number(Boolean(b.sector)) - Number(Boolean(a.sector)));
      const override = applicableOverrides[0];
      const finalBins = override ? override.bins : bins;
      for (const bin of finalBins) events.push({ date, bin });
    }
  }

  return events.sort((a, b) => a.date.localeCompare(b.date) || a.bin.localeCompare(b.bin));
}

export function firstDateForWeekday(year: number, weekday: number): string {
  for (let day = 1; day <= 7; day++) {
    const date = isoDate(year, 0, day);
    if (utcDate(date).getUTCDay() === weekday) return date;
  }
  return isoDate(year, 0, 1);
}

export function starterSchedule(year: number): AnnualSchedule {
  return {
    year,
    organicWeekday: 4,
    organicFirstDate: firstDateForWeekday(year, 4),
    sectorSchedules: {
      north: { weekday: 3, firstDate: firstDateForWeekday(year, 3), firstBin: "garbage" },
      south: { weekday: 2, firstDate: firstDateForWeekday(year, 2), firstBin: "garbage" },
    },
    overrides: [],
  };
}
