import { afterEach, describe, expect, it, jest } from "@jest/globals"
import { ALERT_TEMPLATES, renderNewOrderAlert } from "../../../modules/ntfy/message"
import type { NewOrderAlertData } from "../../../modules/ntfy/message"
import NtfyProviderService, { STAFF_RECIPIENT } from "../../../modules/ntfy/service"

const context = { adminUrl: "https://admin.example/app" }

const alert = (overrides: Partial<NewOrderAlertData> = {}): NewOrderAlertData => ({
  order_id: "order_123",
  display_id: 45,
  total: 39,
  items: [{ title: "Beef Suya", variant: "200g", quantity: 3 }],
  dispatch_date: "2026-12-28",
  postcode_area: "SW1A",
  ...overrides,
})

describe("new order alert", () => {
  it("has the order, items, day and admin link", () => {
    const rendered = renderNewOrderAlert(alert(), context)

    expect(rendered.title).toBe("New order #45 · £39.00")
    expect(rendered.message).toContain("3 × Beef Suya (200g)")
    expect(rendered.message).toContain("Leaves the kitchen: Monday 28 December")
    expect(rendered.message).toContain("Delivering to: SW1A")
    expect(rendered.url).toBe("https://admin.example/app/orders/order_123")
  })

  it("cuts long orders short", () => {
    const items = Array.from({ length: 20 }, (_, i) => ({
      title: `Item ${i + 1}`,
      variant: null,
      quantity: 1,
    }))
    const { message } = renderNewOrderAlert(alert({ items }), context)
    expect(message).toContain("Item 15")
    expect(message).not.toContain("Item 16")
    expect(message).toContain("…and 5 more")
  })

  it("copes without a dispatch day or postcode", () => {
    const { message } = renderNewOrderAlert(
      alert({ dispatch_date: null, postcode_area: null }),
      context
    )
    expect(message).toContain("Dispatch day: not booked yet")
    expect(message).not.toContain("Delivering to")
  })

  it("flags a note without showing it", () => {
    expect(
      renderNewOrderAlert(alert({ has_note: true }), context).message
    ).toContain("📝 Has a note, see the admin")
    expect(renderNewOrderAlert(alert(), context).message).not.toContain("note")
  })
})

describe("ntfy provider", () => {
  const logger = { info: jest.fn(), warn: jest.fn(), error: jest.fn() } as any
  const notification = {
    to: STAFF_RECIPIENT,
    channel: "push",
    template: ALERT_TEMPLATES.NEW_ORDER,
    data: alert(),
  } as any
  const provider = (options: Record<string, string> = {}) =>
    new NtfyProviderService(
      { logger },
      { server_url: "https://ntfy.example/", admin_url: "https://admin.example/app/", ...options }
    )
  const reply = (status: number, body: object) =>
    ({ ok: status < 300, status, json: async () => body }) as Response

  afterEach(() => {
    jest.restoreAllMocks()
    jest.clearAllMocks()
  })

  it("only logs when there's no topic", async () => {
    const fetch = jest.spyOn(globalThis, "fetch")
    await provider().send(notification)
    expect(fetch).not.toHaveBeenCalled()
    expect(logger.info).toHaveBeenCalledWith(expect.stringContaining("New order #45"))
  })

  it("publishes to the topic with a high priority and a tap-to-open link", async () => {
    const fetch = jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(reply(200, { id: "msg1" }))
    const result = await provider({ topic: "shop-topic" }).send(notification)

    expect(result).toEqual({ id: "msg1" })
    const [url, init] = fetch.mock.calls[0] as [string, RequestInit]
    expect(url).toBe("https://ntfy.example")
    expect((init.headers as Record<string, string>).Authorization).toBeUndefined()
    const body = JSON.parse(String(init.body))
    expect(body).toMatchObject({
      topic: "shop-topic",
      title: "New order #45 · £39.00",
      priority: 4,
      click: "https://admin.example/app/orders/order_123",
    })
    expect(body.actions[0]).toMatchObject({ action: "view", label: "Open in admin" })
  })

  it("logs in with the access token when there is one", async () => {
    const fetch = jest.spyOn(globalThis, "fetch").mockResolvedValue(reply(200, {}))
    await provider({ topic: "t", access_token: "tk_abc" }).send(notification)
    const init = fetch.mock.calls[0][1] as RequestInit
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tk_abc")
  })

  it("fails when ntfy refuses, so it is retried", async () => {
    jest
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(reply(403, { error: "forbidden" }))
    await expect(provider({ topic: "t" }).send(notification)).rejects.toThrow("forbidden")
  })

  it("fails without leaking the token when ntfy can't be reached", async () => {
    jest.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("tk_secret"))
    const error = (await provider({ topic: "t", access_token: "tk_secret" })
      .send(notification)
      .catch((e: Error) => e)) as Error
    expect(error.message).toContain("Couldn't reach ntfy")
    expect(error.message).not.toContain("tk_secret")
  })
})
