import { describe, expect, it } from "vitest";
import { TtlCache } from "../utils/ttlCache";

describe("TTL cache", () => {
  it("expires entries after their TTL", () => {
    let now = 100;
    const cache = new TtlCache<string>(50, 2, () => now);
    cache.set("student-page", "cached");

    expect(cache.get("student-page")).toBe("cached");
    now += 50;
    expect(cache.get("student-page")).toBeUndefined();
  });

  it("evicts the least recently used entry when full", () => {
    const cache = new TtlCache<number>(1000, 2);
    cache.set("first", 1);
    cache.set("second", 2);
    cache.get("first");
    cache.set("third", 3);

    expect(cache.get("first")).toBe(1);
    expect(cache.get("second")).toBeUndefined();
    expect(cache.get("third")).toBe(3);
  });
});
