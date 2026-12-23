import { describe, expect, it } from "@jest/globals"
import {
  assertOrderNote,
  getOrderNote,
  ORDER_NOTE_MAX_LENGTH,
  orderNoteProblem,
} from "../order-note"

describe("getOrderNote", () => {
  it("returns the trimmed note, or null", () => {
    expect(getOrderNote({ order_note: " Ring twice " })).toBe("Ring twice")
    expect(getOrderNote({ order_note: "   " })).toBeNull()
    expect(getOrderNote({ order_note: 5 })).toBeNull()
    expect(getOrderNote(null)).toBeNull()
  })
})

describe("orderNoteProblem", () => {
  it("allows no note, an empty note and a note at the limit", () => {
    expect(orderNoteProblem(undefined)).toBeNull()
    expect(orderNoteProblem(null)).toBeNull()
    expect(orderNoteProblem("")).toBeNull()
    expect(orderNoteProblem("a".repeat(ORDER_NOTE_MAX_LENGTH))).toBeNull()
  })

  it("rejects long notes and non-text", () => {
    expect(orderNoteProblem("a".repeat(ORDER_NOTE_MAX_LENGTH + 1))).toMatch(
      /at most 500/
    )
    expect(orderNoteProblem({ text: "hi" })).toMatch(/must be text/)
  })
})

describe("assertOrderNote", () => {
  it("only looks at metadata.order_note", () => {
    expect(() => assertOrderNote(undefined)).not.toThrow()
    expect(() => assertOrderNote({ email: "a@b.c" })).not.toThrow()
    expect(() =>
      assertOrderNote({ metadata: { other: "x".repeat(900) } })
    ).not.toThrow()
    expect(() =>
      assertOrderNote({ metadata: { order_note: "x".repeat(501) } })
    ).toThrow(/at most 500/)
  })
})
