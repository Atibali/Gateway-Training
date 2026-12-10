const millisecondsPerDay = 24 * 60 * 60 * 1000;

export function formatStudentCreationDate(createdAtIso: string, now: Date = new Date()): string {
  const createdAt = new Date(createdAtIso);
  const createdAtTime = createdAt.getTime();
  const currentTime = now.getTime();

  if (!Number.isFinite(createdAtTime) || !Number.isFinite(currentTime)) {
    throw new RangeError("Student creation date and current time must be valid dates");
  }

  const differenceMs = currentTime - createdAtTime;
  const elapsedDays = Math.floor(Math.abs(differenceMs) / millisecondsPerDay);
  let duration: string;
  if (elapsedDays === 0) {
    duration = differenceMs >= 0 ? "less than a day ago" : "in less than a day";
  } else {
    const dayLabel = `${elapsedDays} day${elapsedDays === 1 ? "" : "s"}`;
    duration = differenceMs >= 0 ? `${dayLabel} ago` : `in ${dayLabel}`;
  }

  return `${createdAt.toISOString()} (${duration})`;
}
