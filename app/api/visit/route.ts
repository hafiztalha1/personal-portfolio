import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { SESSION_COOKIE } from "@/lib/admin/session"

/*
 * Visitor email: when someone opens the site, an email says who came, from
 * where and to which page. One email per visitor: the browser is remembered
 * for 12 hours (SEEN_COOKIE), so reading five pages sends one email, not five.
 *
 * Not emailed: bots and crawlers (they rarely run the page script that calls
 * this, and known ones are filtered here), the owner (signed in to /admin, or
 * marked with ?me=1 once in a browser), and any burst from one address.
 *
 * Sent through Resend like the contact form: RESEND_API_KEY, to VISIT_NOTIFY_TO
 * or else CONTACT_TO. Without a key nothing is sent.
 */

const SEEN_COOKIE = "visit_seen"
const OWNER_COOKIE = "visit_owner"
const SEEN_SECONDS = 12 * 60 * 60
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|quora|whatsapp|telegram|discord|slack|linkedin|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|vercel/i

// At most a few emails per address per hour. In memory, per server instance.
const WINDOW_MS = 60 * 60 * 1000
const LIMIT = 5
const sent = new Map<string, number[]>()

const visitSchema = z.object({
  path: z.string().max(300),
  referrer: z.string().max(500).optional().default(""),
  timeZone: z.string().max(80).optional().default(""),
  language: z.string().max(40).optional().default(""),
  screen: z.string().max(20).optional().default(""),
})

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c)

export async function POST(request: NextRequest) {
  const quiet = new NextResponse(null, { status: 204 })
  const agent = request.headers.get("user-agent") ?? ""
  if (request.cookies.get(SEEN_COOKIE) || request.cookies.get(OWNER_COOKIE) || request.cookies.get(SESSION_COOKIE) || agent === "" || BOTS.test(agent)) {
    return quiet
  }

  const parsed = visitSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success || parsed.data.path.startsWith("/admin")) return quiet
  const visit = parsed.data

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
  const now = Date.now()
  const recent = (sent.get(ip) ?? []).filter((time) => now - time < WINDOW_MS)
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.VISIT_NOTIFY_TO || process.env.CONTACT_TO
  if (recent.length >= LIMIT || !apiKey || !to) return quiet

  // Where they are, from Vercel's own request headers (no outside lookup).
  const decode = (value: string | null) => (value ? decodeURIComponent(value) : "")
  const city = decode(request.headers.get("x-vercel-ip-city"))
  const region = decode(request.headers.get("x-vercel-ip-country-region"))
  const country = request.headers.get("x-vercel-ip-country") ?? ""
  const place = [city, region, country].filter(Boolean).join(", ") || "Unknown location"
  const countryName = country ? (new Intl.DisplayNames(["en"], { type: "region" }).of(country) ?? country) : ""

  let cameFrom = "Direct (typed the address or a bookmark)"
  if (visit.referrer) {
    try {
      cameFrom = new URL(visit.referrer).hostname.replace(/^www\./, "")
    } catch {
      cameFrom = visit.referrer
    }
  }
  const device = /mobile|iphone|android/i.test(agent) ? "Phone" : /ipad|tablet/i.test(agent) ? "Tablet" : "Computer"
  const browser = /edg\//i.test(agent) ? "Edge" : /chrome\//i.test(agent) ? "Chrome" : /firefox\//i.test(agent) ? "Firefox" : /safari\//i.test(agent) ? "Safari" : "Other browser"
  const when = new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: process.env.VISIT_NOTIFY_TZ || "Asia/Karachi",
  }).format(new Date())

  const rows: [string, string][] = [
    ["Page", visit.path],
    ["Location", countryName && countryName !== country ? `${place} (${countryName})` : place],
    ["Came from", cameFrom],
    ["Device", `${device}, ${browser}${visit.screen ? `, screen ${visit.screen}` : ""}`],
    ["Their time zone", visit.timeZone || "Unknown"],
    ["Language", visit.language || "Unknown"],
    ["When", when],
    ["IP address", ip],
  ]

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>",
      to: [to],
      subject: `New visitor: ${city || countryName || "someone"} opened ${visit.path}`,
      text: rows.map(([label, value]) => `${label}: ${value}`).join("\n"),
      html: `<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows
        .map(([label, value]) => `<tr><td style="padding:4px 16px 4px 0;color:#666">${escapeHtml(label)}</td><td style="padding:4px 0"><b>${escapeHtml(value)}</b></td></tr>`)
        .join("")}</table>`,
    }),
  }).catch(() => null)

  if (!response?.ok) return quiet
  sent.set(ip, [...recent, now])

  // Remember this browser for 12 hours: its next pages send nothing.
  quiet.cookies.set(SEEN_COOKIE, "1", { maxAge: SEEN_SECONDS, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" })

  return quiet
}

/** Opening any page with ?me=1 marks this browser as the owner's: its visits are never emailed. */
export async function GET(request: NextRequest) {
  const response = NextResponse.json({ ok: true, message: "This browser is marked as yours. Your visits will not be emailed." })
  if (request.nextUrl.searchParams.get("me") === "1") {
    response.cookies.set(OWNER_COOKIE, "1", { maxAge: 365 * 24 * 60 * 60, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" })
  }

  return response
}
