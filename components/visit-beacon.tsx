"use client"

import { useEffect, useRef } from "react"
import { usePathname } from "next/navigation"

/**
 * Tells the server what a visitor does (app/api/visit), so the owner hears
 * about visitors who look interested. Nothing is sent until the visitor
 * scrolls, moves the mouse or touches the screen and stays 10 seconds: bots
 * that only load the page never get that far. After that it reports the time
 * and scroll depth per page, and clicks on the CV, the email address and
 * profile links. A ?ref= in the first address names the tracked link they came
 * through.
 *
 * Opening the site once with ?me=1 marks the browser as the owner's.
 */

type Body = Record<string, unknown>

const GATE_MS = 10_000
// The real profile addresses and the site's own short ones (/github and so on).
const PROFILES: [RegExp, string][] = [[/linkedin\.com|^\/linkedin$/i, "LinkedIn"], [/upwork\.com|^\/upwork$/i, "Upwork"], [/github\.com|^\/github$/i, "GitHub"], [/\b(x|twitter)\.com|^\/x$/i, "X"]]

let started = false
const waiting: Body[] = []
let queue = Promise.resolve()

function send(body: Body) {
  if (!started) {
    waiting.push(body)
    return
  }
  // In order, so the visitor cookie from "start" is set before anything else arrives.
  queue = queue.then(() => fetch("/api/visit", { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) }).then(() => undefined, () => undefined))
}

/** Records something the visitor did, such as sending the contact form. */
export function trackVisitEvent(name: "contact" | "form" | "message" | "cv" | "email" | "profile", detail?: string) {
  send({ type: "event", name, detail })
}

export function VisitBeacon() {
  const pathname = usePathname()
  const page = useRef({ path: "", visibleMs: 0, since: 0, scroll: 0 })

  // Sends the time and scroll on the current page so far.
  const flushPage = () => {
    const current = page.current
    if (!current.path) return
    if (current.since) current.visibleMs += Date.now() - current.since
    current.since = document.visibilityState === "visible" ? Date.now() : 0
    if (current.visibleMs < 1000) return
    send({ type: "page", path: current.path, seconds: Math.min(1800, current.visibleMs / 1000), scroll: current.scroll })
    current.visibleMs = 0
  }

  useEffect(() => {
    const { pathname: firstPath, search } = window.location
    if (firstPath.startsWith("/admin")) return
    const params = new URLSearchParams(search)
    if (params.get("me") === "1") {
      void fetch("/api/visit?me=1")
      return
    }

    const openedAt = Date.now()
    let interacted = false
    const onInteract = () => {
      interacted = true
    }
    const onScroll = () => {
      const depth = ((window.scrollY + window.innerHeight) / Math.max(1, document.documentElement.scrollHeight)) * 100
      page.current.scroll = Math.max(page.current.scroll, Math.min(100, Math.round(depth)))
    }
    const onHide = () => {
      if (document.visibilityState === "hidden") flushPage()
      else page.current.since = Date.now()
    }
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest("a")
      const href = link?.getAttribute("href") ?? ""
      if (!href) return
      if (href.startsWith("mailto:")) trackVisitEvent("email")
      else if (/\.pdf($|\?)/i.test(href) || /\b(cv|resume)\b/i.test(link?.textContent ?? "")) trackVisitEvent("cv")
      else if (href.includes("#contact")) trackVisitEvent("contact")
      else {
        const profile = PROFILES.find(([pattern]) => pattern.test(href))
        if (profile) trackVisitEvent("profile", profile[1])
      }
    }

    const interactions = ["scroll", "pointermove", "pointerdown", "touchstart", "keydown"] as const
    interactions.forEach((name) => window.addEventListener(name, onInteract, { passive: true }))
    window.addEventListener("scroll", onScroll, { passive: true })
    document.addEventListener("visibilitychange", onHide)
    window.addEventListener("pagehide", flushPage)
    document.addEventListener("click", onClick, true)

    const gate = window.setInterval(() => {
      if (!interacted || Date.now() - openedAt < GATE_MS || document.visibilityState !== "visible") return
      window.clearInterval(gate)
      started = true
      send({
        type: "start",
        path: page.current.path || firstPath,
        ref: params.get("ref")?.toLowerCase() || undefined,
        referrer: document.referrer,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language,
        screen: `${window.screen.width}x${window.screen.height}`,
        webdriver: navigator.webdriver === true,
      })
      waiting.splice(0).forEach(send)
    }, 1000)

    return () => {
      window.clearInterval(gate)
      interactions.forEach((name) => window.removeEventListener(name, onInteract))
      window.removeEventListener("scroll", onScroll)
      document.removeEventListener("visibilitychange", onHide)
      window.removeEventListener("pagehide", flushPage)
      document.removeEventListener("click", onClick, true)
    }
  }, [])

  // A new page: send the last one, then start counting this one, and watch for the contact section.
  useEffect(() => {
    if (pathname.startsWith("/admin")) return
    flushPage()
    page.current = { path: pathname, visibleMs: 0, since: document.visibilityState === "visible" ? Date.now() : 0, scroll: 0 }

    const contact = document.getElementById("contact")
    if (!contact) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        trackVisitEvent("contact")
        observer.disconnect()
      }
    }, { threshold: 0.3 })
    observer.observe(contact)
    return () => observer.disconnect()
  }, [pathname])

  return null
}
