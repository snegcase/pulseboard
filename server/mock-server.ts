import { WebSocketServer, WebSocket } from "ws";
import type {
  WsMessage,
  MetricName,
  EventLevel,
} from "../src/protocol/messages";

// Конфигурация
const PORT = 8080;
const METRICS: MetricName[] = ["cpu", "memory", "requests", "latency"];
const EVENT_LEVELS: EventLevel[] = ["info", "warn", "error"];

// Парсинг аргументов для режима хаоса: `npm run mock-server -- --chaos`
const isChaosMode = process.argv.includes("--chaos");

const wss = new WebSocketServer({ port: PORT });

console.log(`🚀 Тестовый WebSocket-сервер запущен на ws://localhost:${PORT}`);
if (isChaosMode) {
  console.log(`РЕЖИМ ХАОСА ВКЛЮЧЕН: Соединения будут случайно обрываться.`);
}

wss.on("connection", (ws: WebSocket) => {
  console.log("Клиент подключен");

  // 1. Отправляем первоначальное приветственное сообщение
  const helloMsg: WsMessage = {
    type: "server.hello",
    timestamp: Date.now(),
    payload: {
      clientId: Math.random().toString(36).substring(7),
      serverTime: Date.now(),
    },
  };
  ws.send(JSON.stringify(helloMsg));

  // 2. Настраиваем интервал метрик (например, 100 мс для высокой частоты)
  const metricsInterval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) return;

    const metric = METRICS[Math.floor(Math.random() * METRICS.length)]!;
    // Генерируем значение случайного блуждания (имитация реалистичных колеблющихся данных)
    let baseValue = 50;
    if (metric === "latency") baseValue = 200;

    const value = baseValue + (Math.random() * 20 - 10);

    const msg: WsMessage = {
      type: "metric.tick",
      timestamp: Date.now(),
      payload: { metric, value: Number(value.toFixed(2)) },
    };
    ws.send(JSON.stringify(msg));
  }, 100); // 10 сообщений в секунду

  // 3. Настраиваем интервал событий (например, каждые 3 секунды)
  const eventsInterval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) return;

    const level =
      EVENT_LEVELS[Math.floor(Math.random() * EVENT_LEVELS.length)]!;
    const msg: WsMessage = {
      type: "event.log",
      timestamp: Date.now(),
      payload: {
        id: crypto.randomUUID(),
        level,
        message: `Системное событие произошло в ${new Date().toISOString()}`,
      },
    };
    ws.send(JSON.stringify(msg));
  }, 3000);

  // 4. Настраиваем проверку связи (heartbeat)
  const heartbeatInterval = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN) return;
    const msg: WsMessage = {
      type: "heartbeat",
      timestamp: Date.now(),
      payload: { intervalMs: 5000 },
    };
    ws.send(JSON.stringify(msg));
  }, 5000);

  // 5. Режим хаоса: Случайное обрывание соединения
  let chaosTimeout: NodeJS.Timeout;
  if (isChaosMode) {
    const dropConnection = () => {
      if (Math.random() < 0.3) {
        console.log("ХАОС: Обрыв соединения!");
        ws.close();
        return;
      }
      chaosTimeout = setTimeout(dropConnection, Math.random() * 5000 + 2000);
    };
    chaosTimeout = setTimeout(dropConnection, 5000);
  }

  // Очистка при закрытии
  ws.on("close", () => {
    console.log("🔌 Клиент отключен");
    clearInterval(metricsInterval);
    clearInterval(eventsInterval);
    clearInterval(heartbeatInterval);
    if (chaosTimeout) clearTimeout(chaosTimeout);
  });
});
