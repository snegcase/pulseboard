import { z } from "zod";

/**
 * Общий конверт (envelope) для всех сообщений WebSocket.
 * Поле `type` действует как дискриминатор для объединения (union).
 */
const BaseMessageSchema = z.object({
  type: z.string(),
  timestamp: z.number(),
});

/**
 * Сервер отправляет первоначальное приветственное сообщение (handshake)
 * сразу после подключения.
 */
export const ServerHelloSchema = BaseMessageSchema.extend({
  type: z.literal("server.hello"),
  payload: z.object({
    clientId: z.string(),
    serverTime: z.number(),
  }),
});

/**
 * Высокочастотные обновления метрик (ЦП, Память и т.д.).
 */
export const MetricTickSchema = BaseMessageSchema.extend({
  type: z.literal("metric.tick"),
  payload: z.object({
    metric: z.enum(["cpu", "memory", "requests", "latency"]),
    value: z.number(),
  }),
});

/**
 * Дискретные события (оповещения, логи), добавляемые в ленту в реальном времени.
 */
export const EventLogSchema = BaseMessageSchema.extend({
  type: z.literal("event.log"),
  payload: z.object({
    id: z.string(),
    level: z.enum(["info", "warn", "error"]),
    message: z.string(),
  }),
});

/**
 * Простое сообщение для поддержания соединения (keep-alive),
 * чтобы предотвратить тайм-ауты прокси.
 */
export const HeartbeatSchema = BaseMessageSchema.extend({
  type: z.literal("heartbeat"),
  payload: z.object({
    intervalMs: z.number(),
  }),
});

/**
 * Дискриминированное объединение всех возможных сообщений WebSocket.
 * Это обеспечивает безопасность типов и исчерпывающую проверку на уровне маршрутизации.
 */
export const WsMessageSchema = z.discriminatedUnion("type", [
  ServerHelloSchema,
  MetricTickSchema,
  EventLogSchema,
  HeartbeatSchema,
]);

/**
 * Выведенные типы TypeScript из схем Zod.
 * НЕ пишите эти интерфейсы вручную.
 */
export type ServerHello = z.infer<typeof ServerHelloSchema>;
export type MetricTick = z.infer<typeof MetricTickSchema>;
export type EventLog = z.infer<typeof EventLogSchema>;
export type Heartbeat = z.infer<typeof HeartbeatSchema>;
export type WsMessage = z.infer<typeof WsMessageSchema>;

export type MetricName = MetricTick["payload"]["metric"];
export type EventLevel = EventLog["payload"]["level"];
