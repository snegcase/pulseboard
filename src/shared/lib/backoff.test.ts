import { describe, it, expect } from "vitest";
import { calculateBackoff } from "./backoff";
import {
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_DELAY_MS,
} from "../config/constants";

describe("calculateBackoff", () => {
  it("должен вычислять правильную базовую задержку для первой попытки", () => {
    const delay = calculateBackoff(0);
    const jitterRange = RECONNECT_BASE_DELAY_MS * 0.3;

    // Базовая задержка 500 мс ± 30% случайного разброса
    expect(delay).toBeGreaterThanOrEqual(RECONNECT_BASE_DELAY_MS - jitterRange);
    expect(delay).toBeLessThanOrEqual(RECONNECT_BASE_DELAY_MS + jitterRange);
  });

  it("должен увеличиваться экспоненциально", () => {
    const delay0 = calculateBackoff(0); // ~500
    const delay2 = calculateBackoff(2); // ~2000
    expect(delay2).toBeGreaterThan(delay0);
  });

  it("должен ограничиваться максимальной задержкой", () => {
    const delay10 = calculateBackoff(10); // Попытка 10 была бы 512000 мс, но ограничивается 15000
    // 15000 мс ± 30% случайного разброса = от 10500 мс до 19500 мс
    expect(delay10).toBeGreaterThanOrEqual(RECONNECT_MAX_DELAY_MS * 0.7);
    expect(delay10).toBeLessThanOrEqual(RECONNECT_MAX_DELAY_MS * 1.3);
  });
});
