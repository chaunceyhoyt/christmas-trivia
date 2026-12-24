// The holiday and event calendar for Movie Time Trivia. During a theme's window, TVs without PRO get that theme's
// free sample (rewind_packs.free_source); PRO TVs always have the whole pack. Dates are worked out here, on the
// server's clock, so nobody has to switch anything on or off and a TV's own clock can't unlock anything.

/* The Oscars move every year. Add each year's nominations day and ceremony as soon as the Academy announces them.
   A year that isn't listed falls back to late January through mid-March. */
const OSCARS: Record<number, [string, string]> = {
  2027: ["2027-01-21", "2027-03-14"], /* 99th Academy Awards */
};

type Day = [number, number, number]; /* year, month (1-12), day */
const day = (y: number, m: number, d: number): Day => {
  const t = new Date(Date.UTC(y, m - 1, d));
  return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()];
};
const plus = ([y, m, d]: Day, n: number) => day(y, m, d + n);
const iso = ([y, m, d]: Day) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const parse = (s: string): Day => s.split("-").map(Number) as Day;

/* Easter Sunday (Western), by the anonymous Gregorian method. */
function easter(y: number): Day {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), dd = ((h + l - 7 * m + 114) % 31) + 1;
  return [y, month, dd];
}
/* US Thanksgiving: the fourth Thursday of November. */
function thanksgiving(y: number): Day {
  const first = new Date(Date.UTC(y, 10, 1)).getUTCDay(); /* 0 Sunday … 4 Thursday */
  return [y, 11, 1 + ((4 - first + 7) % 7) + 21];
}
/* A week either side of a date. */
const around = (d: Day): [Day, Day] => [plus(d, -7), plus(d, 7)];

/* Each theme's window in a given year: [first day, last day], both included. */
export const SEASONS: Record<string, (y: number) => [Day, Day]> = {
  newyear: y => [day(y, 12, 25), day(y + 1, 1, 8)],
  valentines: y => around([y, 2, 14]),
  mario: y => around([y, 3, 10]), /* MAR10 Day */
  stpatricks: y => around([y, 3, 17]),
  oscars: y => { const o = OSCARS[y]; return o ? [parse(o[0]), plus(parse(o[1]), 7)] : [day(y, 1, 22), day(y, 3, 20)]; },
  easter: y => around(easter(y)),
  starwars: y => around([y, 5, 4]), /* May the 4th */
  july4: y => around([y, 7, 4]),
  halloween: y => [day(y, 10, 1), day(y, 11, 2)],
  horror: y => around([y, 10, 31]),
  thanksgiving: y => around(thanksgiving(y)),
  xmas: y => [day(y, 12, 1), day(y, 12, 31)], /* Christmas is free all December in the TV's own code; listed for its label */
};

/* A window opens when its first day starts anywhere on Earth (UTC+14) and closes when its last day ends everywhere (UTC-12),
   so nobody's holiday is cut short by time zones. */
const startMs = (d: Day) => Date.UTC(d[0], d[1] - 1, d[2]) - 14 * 3600_000;
const endMs = (d: Day) => Date.UTC(d[0], d[1] - 1, d[2] + 1) + 12 * 3600_000;

export type Window = { theme: string; start: string; end: string; from: string; to: string; open: boolean };

/* For every theme: the window that's open now, or else the next one. */
export function windows(now = Date.now()): Window[] {
  const y = new Date(now).getUTCFullYear();
  return Object.entries(SEASONS).map(([theme, f]) => {
    let best: Window | null = null;
    for (const yy of [y - 1, y, y + 1]) {
      const [a, b] = f(yy), from = startMs(a), to = endMs(b);
      if (to <= now) continue;
      const w = { theme, start: iso(a), end: iso(b), from: new Date(from).toISOString(), to: new Date(to).toISOString(), open: from <= now };
      if (!best || Date.parse(w.from) < Date.parse(best.from)) best = w;
    }
    return best!;
  });
}
