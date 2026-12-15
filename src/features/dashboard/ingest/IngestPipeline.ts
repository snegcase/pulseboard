import { parseMessage } from "../../../protocol/parseMessage";
import type { MetricName, EventLog } from "../../../protocol/messages";
import { useMetricsStore } from "../store/metricsStore";
import { useEventsStore } from "../store/eventsStore";
import { INGEST_FLUSH_INTERVAL_MS } from "../../../shared/config/constants";

export class IngestPipeline {
  private intervalId: ReturnType<typeof setInterval> | null = null;
  private isPaused = false;

  // Буферы
  private metricBuffer: Record<MetricName, number[]> = {
    cpu: [],
    memory: [],
    requests: [],
    latency: [],
  };
  private eventBuffer: EventLog["payload"][] = [];

  start(): void {
    if (this.intervalId) return;
    this.isPaused = false;

    this.intervalId = setInterval(() => {
      this.flush();
    }, INGEST_FLUSH_INTERVAL_MS);
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  pause(): void {
    this.isPaused = true;
  }

  resume(): void {
    this.isPaused = false;
  }

  /**
   * Принимает необработанное строковое сообщение от транспорта.
   */
  ingest(rawMessage: string): void {
    const result = parseMessage(rawMessage);

    if (!result.success) {
      // Молча отбрасываем неверные сообщения (в реальном приложении здесь можно увеличить счетчик)
      return;
    }

    const msg = result.data;

    if (msg.type === "metric.tick") {
      this.metricBuffer[msg.payload.metric].push(msg.payload.value);

      // Жесткое ограничение размера буфера для предотвращения утечек памяти, если пауза включена навсегда
      if (this.metricBuffer[msg.payload.metric].length > 100) {
        this.metricBuffer[msg.payload.metric].shift();
      }
    } else if (msg.type === "event.log") {
      this.eventBuffer.push(msg.payload);
      if (this.eventBuffer.length > 50) this.eventBuffer.shift();
    }
  }

  /**
   * Сбрасывает содержимое буферов в сторы Zustand.
   */
  private flush(): void {
    if (this.isPaused) return;

    let hasMetrics = false;
    let hasEvents = false;

    // 1. Обработка метрик (приоритет последнего значения для KPI, добавление в историю)
    const metricsToUpdate: Partial<Record<MetricName, number[]>> = {};
    for (const [key, values] of Object.entries(this.metricBuffer) as [
      MetricName,
      number[],
    ][]) {
      if (values.length > 0) {
        metricsToUpdate[key] = values;
        this.metricBuffer[key] = [];
        hasMetrics = true;
      }
    }

    // 2. Обработка событий
    const eventsToUpdate = [...this.eventBuffer];
    if (eventsToUpdate.length > 0) {
      this.eventBuffer = [];
      hasEvents = true;
    }

    // 3. Применение к сторам (единое пакетное обновление)
    if (hasMetrics) {
      useMetricsStore
        .getState()
        .applyBatch(metricsToUpdate as Record<MetricName, number[]>);
    }
    if (hasEvents) {
      useEventsStore.getState().addEvents(eventsToUpdate);
    }
  }
}
