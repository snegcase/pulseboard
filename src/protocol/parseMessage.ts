import { WsMessageSchema, type WsMessage } from "./messages";

export type ParseResult =
  | { success: true; data: WsMessage }
  | {
      success: false;
      error: "INVALID_JSON" | "SCHEMA_MISMATCH";
      details: unknown;
    };

/**
 * Безопасно парсит и валидирует необработанную строку WebSocket.
 * Никогда не выбрасывает исключение; вместо этого возвращает дискриминированный результат.
 */
export function parseMessage(raw: string): ParseResult {
  let json: unknown;

  // 1. Проверяем структуру JSON
  try {
    json = JSON.parse(raw);
  } catch (err) {
    return { success: false, error: "INVALID_JSON", details: err };
  }

  // 2. Валидируем с помощью схемы Zod
  const result = WsMessageSchema.safeParse(json);

  if (!result.success) {
    return {
      success: false,
      error: "SCHEMA_MISMATCH",
      details: result.error.format(),
    };
  }

  return { success: true, data: result.data };
}
