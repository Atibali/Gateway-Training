import { afterEach, describe, expect, it, vi } from "vitest";
import { formatStudentCreationDate } from "./studentDate";

describe("student creation dates", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("formats UTC ISO dates and recalculates elapsed days as time advances", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2025-01-03T12:00:00.000Z"));

    const createdAt = "2025-01-02T07:00:00-05:00";
    expect(formatStudentCreationDate(createdAt)).toBe(
      "2025-01-02T12:00:00.000Z (1 day ago)",
    );

    vi.setSystemTime(new Date("2025-01-04T12:00:00.000Z"));
    expect(formatStudentCreationDate(createdAt)).toBe(
      "2025-01-02T12:00:00.000Z (2 days ago)",
    );
  });

  it("rejects invalid date values", () => {
    expect(() => formatStudentCreationDate("not-a-date")).toThrow(RangeError);
  });
});
