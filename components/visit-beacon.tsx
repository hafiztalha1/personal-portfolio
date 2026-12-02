"use client"

import { useEffect } from "react"

/**
 * Tells the server a page was opened (app/api/visit), once per page load, so
 * the owner gets an email about the visit. The server decides whether to send
 * one: a browser already seen in the last 12 hours, the owner and bots get none.
 *
 * Opening the site once with ?me=1 marks the browser as the owner's.
 */
export function VisitBeacon() {
  useEffect(() => {
    const { pathname, search } = window.location
    if (pathname.startsWith("/admin")) return
    if (new URLSearchParams(search).get("me") === "1") {
      void fetch("/api/visit?me=1")
      return
    }
    void fetch("/api/visit", {
      method: "POST",
      keepalive: true,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: pathname,
        referrer: document.referrer,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        language: navigator.language,
        screen: `${window.screen.width}x${window.screen.height}`,
      }),
    }).catch(() => {})
  }, [])

  return null
}
