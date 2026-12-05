import { describe, expect, it } from "vitest";
import { CHARACTERS, EVENTS, GameStateSchema, defaultContent, newGame, validateContent, EventDefSchema } from "../src/index.js";

describe("content library", () => {
  it("has no schema or cross-reference problems", () => expect(validateContent(defaultContent)).toEqual([]));
  it("keeps the prototype roster and library", () => { expect(CHARACTERS).toHaveLength(10); expect(EVENTS.length).toBeGreaterThanOrEqual(19); });
  it("rejects malformed events and dangling references", () => {
    expect(EventDefSchema.safeParse({ ...EVENTS[0], w: "x" }).success).toBe(false);
    const broken = { ...defaultContent, events: [{ ...EVENTS[0]!, ch: [{ t: "a", o: "b", later: ["nope", 3] as [string, number] }] }] };
    expect(validateContent(broken).join()).toContain("does not exist");
  });
  it("produces states that satisfy the persistence schema", () => {
    for (const c of CHARACTERS) expect(GameStateSchema.safeParse(newGame(c.id, "s").state).success).toBe(true);
  });
});
