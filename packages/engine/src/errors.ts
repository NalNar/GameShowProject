export type EngineErrorCode = "GAME_OVER" | "EVENT_PENDING" | "NO_PENDING_EVENT" | "INVALID_CHOICE" | "CHOICE_LOCKED" | "UNKNOWN_CHARACTER" | "INVALID_COLLEAGUE" | "INSUFFICIENT_FUNDS" | "INSUFFICIENT_SAVINGS" | "INVALID_LOAN" | "INVALID_DEBT_PAYMENT" | "INVALID_PURCHASE";
export class EngineError extends Error {
  constructor(public readonly code: EngineErrorCode, message: string) { super(message); this.name = "EngineError"; }
}
