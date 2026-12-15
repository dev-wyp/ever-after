const localDateTimePattern = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/;

export function isoToWeddingLocalDateTime(
  isoDateTime: string | null,
  timeZone: string,
): string {
  if (!isoDateTime) return "";
  const date = new Date(isoDateTime);
  if (Number.isNaN(date.getTime())) throw new Error("Wedding date is invalid.");

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((value) => value.type === type)?.value;
  const year = part("year");
  const month = part("month");
  const day = part("day");
  const hour = part("hour");
  const minute = part("minute");
  if (!year || !month || !day || !hour || !minute) {
    throw new Error("Unable to format the wedding date.");
  }
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

export function weddingLocalTimeToIso(
  localDateTime: string,
  timeZone: string,
): string | null {
  const match = localDateTimePattern.exec(localDateTime);
  if (!match) return null;

  const [, yearText, monthText, dayText, hourText, minuteText] = match;
  const parts = [yearText, monthText, dayText, hourText, minuteText].map(Number);
  const [year, month, day, hour, minute] = parts;
  const targetUtc = Date.UTC(year, month - 1, day, hour, minute);
  const checkDate = new Date(targetUtc);
  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() + 1 !== month ||
    checkDate.getUTCDate() !== day ||
    hour > 23 ||
    minute > 59
  ) {
    return null;
  }

  let formatter: Intl.DateTimeFormat;
  try {
    formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    });
  } catch (error) {
    if (error instanceof RangeError) return null;
    throw error;
  }

  let candidateUtc = targetUtc;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const formattedParts = formatter.formatToParts(new Date(candidateUtc));
    const localParts = Object.fromEntries(
      formattedParts
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, Number(part.value)]),
    );
    const representedUtc = Date.UTC(
      localParts.year ?? 0,
      (localParts.month ?? 1) - 1,
      localParts.day ?? 1,
      localParts.hour ?? 0,
      localParts.minute ?? 0,
    );
    const correction = targetUtc - representedUtc;
    candidateUtc += correction;
    if (correction === 0) break;
  }

  const finalParts = formatter.formatToParts(new Date(candidateUtc));
  const localParts = Object.fromEntries(
    finalParts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, Number(part.value)]),
  );
  if (
    localParts.year !== year ||
    localParts.month !== month ||
    localParts.day !== day ||
    localParts.hour !== hour ||
    localParts.minute !== minute
  ) {
    return null;
  }
  return new Date(candidateUtc).toISOString();
}
