import { useState } from "react";
import { useDashboardFeed } from "./features/dashboard/hooks/useDashboardFeed";
import { useConnectionStatus } from "./features/dashboard/selectors/connectionSelectors";
import { useEvents } from "./features/dashboard/selectors/eventSelectors";
import { useMetric } from "./features/dashboard/selectors/metricSelectors";
import { KpiCard } from "./features/dashboard/components/KpiCard";
import { EventFeed } from "./features/dashboard/components/EventFeed";

function App() {
  const { pause, resume } = useDashboardFeed();

  // НОВОЕ: Сохраняем состояние паузы в React state
  const [isPaused, setIsPaused] = useState(false);

  const status = useConnectionStatus();
  const cpu = useMetric("cpu");
  const memory = useMetric("memory");
  const requests = useMetric("requests");
  const latency = useMetric("latency");
  const events = useEvents();

  const statusConfig = {
    connecting: { color: "bg-yellow-500", text: "Подключение" },
    open: { color: "bg-green-500", text: "В сети" },
    reconnecting: { color: "bg-orange-500", text: "Переподключение" },
    closed: { color: "bg-red-500", text: "Отключено" },
  }[status];

  const handleTogglePause = () => {
    if (isPaused) {
      resume();
    } else {
      pause();
    }
    setIsPaused(!isPaused);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      {/* Заголовок */}
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            ПульсБорд
          </h1>
          <p className="text-slate-400 mt-1">
            Телеметрия системы в реальном времени
          </p>
        </div>

        <div className="flex items-center gap-4 bg-slate-900 px-4 py-2 rounded-lg border border-slate-800">
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${statusConfig.color} animate-pulse`}
            />
            <span className="text-sm font-medium text-slate-300">
              {statusConfig.text}
            </span>
          </div>
          <div className="w-px h-6 bg-slate-700 mx-2" />
          <button
            onClick={handleTogglePause}
            className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
          >
            {isPaused ? "Возобновить данные" : "Приостановить данные"}
          </button>
        </div>
      </header>

      {/* Сетка KPI (4 карточки) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KpiCard
          title="Загрузка ЦП"
          value={cpu.current}
          unit="%"
          history={cpu.history}
          color="#3b82f6"
        />
        <KpiCard
          title="Память"
          value={memory.current}
          unit="МБ"
          history={memory.history}
          color="#8b5cf6"
        />
        <KpiCard
          title="Запросы / сек"
          value={requests.current}
          unit="запр."
          history={requests.history}
          color="#10b981"
        />
        <KpiCard
          title="Задержка"
          value={latency.current}
          unit="мс"
          history={latency.history}
          color="#f59e0b"
        />
      </div>

      {/* Лента событий */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <EventFeed events={events} />
        </div>
      </div>
    </div>
  );
}

export default App;
