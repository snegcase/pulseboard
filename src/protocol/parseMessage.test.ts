import { describe, it, expect } from "vitest";
import { parseMessage } from "./parseMessage";

describe("parseMessage", () => {
  it("должен парсить валидное сообщение обновления метрики (metric tick)", () => {
    const raw = JSON.stringify({
      type: "metric.tick",
      timestamp: 123456789,
      payload: { metric: "cpu", value: 45.5 },
    });

    const result = parseMessage(raw);

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.type).toBe("metric.tick");
      if (result.data.type === "metric.tick") {
        expect(result.data.payload.metric).toBe("cpu");
        expect(result.data.payload.value).toBe(45.5);
      }
    }
  });

  it("должен возвращать INVALID_JSON для строк с некорректным JSON", () => {
    const result = parseMessage("{ bad json");
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("INVALID_JSON");
    }
  });

  it("должен возвращать SCHEMA_MISMATCH для неизвестных типов сообщений", () => {
    const raw = JSON.stringify({
      type: "unknown.event",
      timestamp: 123,
      payload: {},
    });

    const result = parseMessage(raw);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("SCHEMA_MISMATCH");
    }
  });

  it("должен возвращать SCHEMA_MISMATCH для отсутствующих обязательных полей", () => {
    const raw = JSON.stringify({
      type: "metric.tick",
      timestamp: 123,
      payload: { metric: "cpu" }, // Отсутствует 'value'
    });

    const result = parseMessage(raw);

    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error).toBe("SCHEMA_MISMATCH");
    }
  });
});
