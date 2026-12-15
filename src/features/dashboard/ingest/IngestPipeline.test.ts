import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { IngestPipeline } from "./IngestPipeline";
import { useMetricsStore } from "../store/metricsStore";
import { useEventsStore } from "../store/eventsStore";

describe("IngestPipeline", () => {
  let pipeline: IngestPipeline;

  beforeEach(() => {
    vi.useFakeTimers();
    pipeline = new IngestPipeline();

    // Сбрасываем сторы
    useMetricsStore.setState({
      metrics: {
        cpu: { current: 0, history: [] },
        memory: { current: 0, history: [] },
        requests: { current: 0, history: [] },
        latency: { current: 0, history: [] },
      },
    });
    useEventsStore.setState({ events: [] });
  });

  afterEach(() => {
    pipeline.stop();
    vi.useRealTimers();
  });

  it("должен группировать несколько сообщений и сбрасывать их по интервалу", () => {
    pipeline.start();

    // Имитируем 100 входящих сообщений
    for (let i = 0; i < 100; i++) {
      pipeline.ingest(
        JSON.stringify({
          type: "metric.tick",
          timestamp: Date.now(),
          payload: { metric: "cpu", value: i },
        }),
      );
    }

    // До наступления интервала стор должен быть пуст
    expect(useMetricsStore.getState().metrics.cpu.history.length).toBe(0);

    // Продвигаем время на 250 мс (INGEST_FLUSH_INTERVAL_MS)
    vi.advanceTimersByTime(250);

    // Теперь в сторе должны быть все 100 значений одним пакетом
    const history = useMetricsStore.getState().metrics.cpu.history;
    expect(history.length).toBe(100);
    expect(history[99]).toBe(99); // Последнее значение сохранено
    expect(useMetricsStore.getState().metrics.cpu.current).toBe(99); // KPI обновлен
  });

  it("НЕ должен сбрасывать данные, когда конвейер на паузе", () => {
    pipeline.start();
    pipeline.pause();

    pipeline.ingest(
      JSON.stringify({
        type: "metric.tick",
        timestamp: Date.now(),
        payload: { metric: "cpu", value: 42 },
      }),
    );

    vi.advanceTimersByTime(250);

    // Стор все еще должен быть пуст
    expect(useMetricsStore.getState().metrics.cpu.history.length).toBe(0);
  });
});
