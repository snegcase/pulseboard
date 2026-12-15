import { useEffect, useRef } from "react";
import { WebSocketTransport } from "../../../transport/WebSocketTransport";
import { IngestPipeline } from "../ingest/IngestPipeline";
import { useConnectionStore } from "../store/connectionStore";

/**
 * Пользовательский хук для управления жизненным циклом WebSocket-соединения и конвейера приема данных (Ingest Pipeline).
 * Должен вызываться ровно один раз на верхнем уровне дерева компонентов Dashboard.
 */
export function useDashboardFeed() {
  // Используем refs для сохранения стабильности экземпляров между рендерами
  const transportRef = useRef<WebSocketTransport | null>(null);
  const pipelineRef = useRef<IngestPipeline | null>(null);

  useEffect(() => {
    // 1. Инициализация экземпляров
    const transport = new WebSocketTransport();
    const pipeline = new IngestPipeline();

    transportRef.current = transport;
    pipelineRef.current = pipeline;

    // 2. Связываем Транспорт -> Стор (Статус соединения)
    transport.onStatusChange((status) => {
      useConnectionStore.getState().setStatus(status);
    });

    // 3. Связываем Транспорт -> Конвейер (Данные)
    transport.onMessage((rawMessage) => {
      useConnectionStore.getState().markMessageReceived();
      pipeline.ingest(rawMessage);
    });

    // 4. Запускаем конвейер (таймер пакетной очистки)
    pipeline.start();

    // 5. Подключаем транспорт
    transport.connect();

    // 6. Функция очистки (вызывается при размонтировании)
    return () => {
      transport.disconnect();
      pipeline.stop();
      transportRef.current = null;
      pipelineRef.current = null;
    };
  }, []); // Пустой массив зависимостей гарантирует, что это выполнится только при монтировании/размонтировании

  // Опционально: Предоставляем методы паузы/возобновления для панели инструментов UI
  const pause = () => pipelineRef.current?.pause();
  const resume = () => pipelineRef.current?.resume();

  return { pause, resume };
}
