export const calendarTimeZone = 'Europe/Berlin';

export function calendarWindow(now = new Date()) {
  const parts = new Intl.DateTimeFormat('de-DE', {
    timeZone: calendarTimeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now);
  const { year, month, day, hour, minute } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  const endYear = Number(year) + 2;
  const lastDay = new Date(Date.UTC(endYear, Number(month), 0)).getUTCDate();
  const endDay = String(Math.min(Number(day), lastDay)).padStart(2, '0');
  return {
    start: `${year}-${month}-${day}T${hour}:${minute}`,
    end: `${endYear}-${month}-${endDay}T${hour}:${minute}`,
  };
}

export function inWindow(stamp: string, range: ReturnType<typeof calendarWindow>) {
  return range.start <= stamp && stamp < range.end;
}
