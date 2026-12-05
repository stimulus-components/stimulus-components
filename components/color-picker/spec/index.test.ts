/**
 * @vitest-environment jsdom
 */

import { it, expect, vi } from "vitest"
import { Application } from "@hotwired/stimulus"
import ColorPicker from "../src/"

it("restores a working picker without keeping the old popup", async () => {
  document.body.innerHTML = `
    <div data-controller="picker">
      <button data-picker-target="button">Pick</button>
      <input data-picker-target="input" value="#123456">
    </div>
  `
  const application = Application.start()
  application.register("picker", ColorPicker)
  try {
    await vi.waitFor(() => {
      const button = document.querySelector(".pcr-button")
      expect(button?.closest('[data-picker-target="button"]')).toBeInstanceOf(HTMLElement)
    })

    const body = document.body.cloneNode(true) as HTMLElement
    body.querySelectorAll("[data-turbo-temporary]").forEach((el) => el.remove())
    expect(body.querySelectorAll(".pcr-app")).toHaveLength(0)
    const clone = body.firstElementChild as HTMLElement
    const cachedButton = clone.querySelector(".pcr-button")

    document.body.replaceChildren()
    await vi.waitFor(() => expect(document.querySelectorAll(".pcr-app")).toHaveLength(0))

    document.body.append(clone)
    await vi.waitFor(() => {
      const button = clone.querySelector(".pcr-button")
      expect(button).toBeInstanceOf(HTMLElement)
      expect(button).not.toBe(cachedButton)
    })
    clone.querySelector<HTMLElement>(".pcr-button")!.click()
    await vi.waitFor(() => {
      expect(document.querySelectorAll(".pcr-app.visible")).toHaveLength(1)
      expect(document.querySelectorAll(".pcr-app")).toHaveLength(1)
    })

    const oldButton = clone.querySelector(".pcr-button")
    expect(oldButton).not.toBeNull()
    clone.removeAttribute("data-controller")
    await vi.waitFor(() => {
      expect(document.querySelectorAll(".pcr-app")).toHaveLength(0)
    })
    clone.setAttribute("data-controller", "picker")
    await vi.waitFor(() => {
      const newButton = clone.querySelector(".pcr-button")
      expect(newButton).not.toBeNull()
      expect(newButton).not.toBe(oldButton)
    })
  } finally {
    document.body.replaceChildren()
    try {
      await vi.waitFor(() => expect(document.querySelectorAll(".pcr-app")).toHaveLength(0))
    } finally {
      application.stop()
    }
  }
})
