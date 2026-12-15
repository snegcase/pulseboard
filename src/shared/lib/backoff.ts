import {
  RECONNECT_BASE_DELAY_MS,
  RECONNECT_MAX_DELAY_MS,
  RECONNECT_JITTER_FACTOR,
} from "../config/constants";

/**
 * Вычисляет задержку для следующей попытки переподключения.
 * Использует экспоненциальную задержку (exponential backoff) с ограничением и случайным разбросом (jitter).
 */
export function calculateBackoff(attempt: number): number {
  // 2^attempt * baseDelay (например, 500 мс, 1000 мс, 2000 мс, 4000 мс...)
  const exponentialDelay = Math.min(
    RECONNECT_MAX_DELAY_MS,
    RECONNECT_BASE_DELAY_MS * Math.pow(2, attempt),
  );

  // Добавляем случайный разброс, чтобы предотвратить "эффект стада" (thundering herd problem)
  // (когда все клиенты переподключаются одновременно)
  const jitterRange = exponentialDelay * RECONNECT_JITTER_FACTOR;
  const jitter = (Math.random() * 2 - 1) * jitterRange;

  return Math.max(0, Math.floor(exponentialDelay + jitter));
}
