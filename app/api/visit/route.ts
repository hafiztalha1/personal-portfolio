import { randomUUID } from "node:crypto"
import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { SESSION_COOKIE } from "@/lib/admin/session"
import { increment } from "@/lib/visits/store"
import { STRONG_SCORE, describeVisitor, describeVisitorRows, readLink, readVisitor, saveLink, saveVisitor, scoreVisitor, sendVisitEmail, type Visitor } from "@/lib/visits/visitors"

/*
 * Visit tracking (components/visit-beacon.tsx posts here).
 *
 * start: sent once per page load, only after the visitor scrolled, moved the
 * mouse or touched the screen and stayed 10 seconds. Bots are dropped here
 * (user-agent, automation flag, a UTC time zone, a phone with a desktop
 * screen, a data-center network) and only counted for the daily summary.
 * page: time and scroll depth on one page. event: the contact section, the
 * CV, the email address, a profile link, a sent message.
 *
 * Emails: when a tracked link (?ref=) is opened, and once when a visitor's
 * score reaches STRONG_SCORE. The owner (signed in to /admin, or marked with
 * ?me=1) is never tracked.
 */

const VISITOR_COOKIE = "visit_id"
const OWNER_COOKIE = "visit_owner"
const NEW_SESSION_MS = 30 * 60 * 1000
const LINK_ALERT_GAP_MS = 12 * 60 * 60 * 1000
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|embedly|quora|whatsapp|telegram|discord|slack|linkedin|headless|lighthouse|pingdom|uptime|monitor|curl|wget|python|axios|node-fetch|vercel/i

// At most a few new visitors per address per hour. In memory, per server instance.
const WINDOW_MS = 60 * 60 * 1000
const NEW_VISITOR_LIMIT = 20
const created = new Map<string, number[]>()

const path = z.string().max(300).transform((value) => (value.length > 1 ? value.replace(/\/+$/, "") : value))
const visitSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("start"),
    path,
    ref: z.string().regex(/^[a-z0-9-]{1,60}$/).optional().catch(undefined),
    referrer: z.string().max(500).optional().default(""),
    timeZone: z.string().max(80).optional().default(""),
    language: z.string().max(40).optional().default(""),
    screen: z.string().max(20).optional().default(""),
    webdriver: z.boolean().optional().default(false),
  }),
  z.object({ type: z.literal("page"), path, seconds: z.number().min(0).max(1800), scroll: z.number().min(0).max(100) }),
  z.object({ type: z.literal("event"), name: z.enum(["contact", "form", "message", "cv", "email", "profile"]), detail: z.string().max(40).optional() }),
])

const today = () => new Date().toISOString().slice(0, 10)
const countBot = () => increment(`bots:${today()}`, 3 * 86_400)

/** Signs of a scanner or headless browser that passed the user-agent check. */
function looksAutomated(agent: string, start: { timeZone: string; screen: string; webdriver: boolean }) {
  const [width, height] = start.screen.split("x").map(Number)
  const longSide = Math.max(width || 0, height || 0)
  return (
    start.webdriver ||
    start.timeZone === "" ||
    /^(UTC|GMT|Etc\/)/i.test(start.timeZone) ||
    longSide === 0 ||
    start.screen === "800x600" ||
    (/mobile|iphone|android/i.test(agent) && longSide > 1100)
  )
}

/**
 * Who owns the visitor's network, from ipapi.is (only with IPAPI_KEY): the
 * company or provider name, and whether it is a data center (AWS, Google
 * Cloud and the like), which a real person almost never browses from.
 */
async function lookupNetwork(ip: string) {
  const key = process.env.IPAPI_KEY
  if (!key || ip === "unknown") return { org: "", isDatacenter: false }
  const response = await fetch(`https://api.ipapi.is/?q=${encodeURIComponent(ip)}&key=${encodeURIComponent(key)}`, { signal: AbortSignal.timeout(2000) }).catch(() => null)
  if (!response?.ok) return { org: "", isDatacenter: false }
  const result = (await response.json().catch(() => ({}))) as { is_datacenter?: boolean; company?: { name?: string }; asn?: { org?: string } }
  return { org: result.company?.name || result.asn?.org || "", isDatacenter: result.is_datacenter === true }
}

function describeSource(referrer: string, request: NextRequest) {
  if (!referrer) return "Direct (typed the address or a bookmark)"
  try {
    const host = new URL(referrer).hostname.replace(/^www\./, "")
    return host === request.nextUrl.hostname.replace(/^www\./, "") ? "Direct (typed the address or a bookmark)" : host
  } catch {
    return referrer
  }
}

export async function POST(request: NextRequest) {
  const quiet = new NextResponse(null, { status: 204 })
  const agent = request.headers.get("user-agent") ?? ""
  if (request.cookies.get(OWNER_COOKIE) || request.cookies.get(SESSION_COOKIE)) return quiet

  // sendBeacon posts as text/plain, so read the body as text.
  const parsed = visitSchema.safeParse(await request.text().then((body) => JSON.parse(body) as unknown).catch(() => null))
  if (!parsed.success) return quiet
  const visit = parsed.data
  const now = Date.now()
  let visitorId = request.cookies.get(VISITOR_COOKIE)?.value
  let visitor = visitorId ? await readVisitor(visitorId) : null

  if (visit.type === "start") {
    if (visit.path.startsWith("/admin")) return quiet
    if (agent === "" || BOTS.test(agent) || looksAutomated(agent, visit)) {
      await countBot()
      return quiet
    }

    const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown"
    if (!visitor) {
      const recent = (created.get(ip) ?? []).filter((time) => now - time < WINDOW_MS)
      if (recent.length >= NEW_VISITOR_LIMIT) return quiet
      created.set(ip, [...recent, now])

      const network = await lookupNetwork(ip)
      if (network.isDatacenter) {
        await countBot()
        return quiet
      }

      // Where they are, from Vercel's own request headers.
      const decode = (value: string | null) => (value ? decodeURIComponent(value) : "")
      const country = request.headers.get("x-vercel-ip-country") ?? ""
      const countryName = country ? (new Intl.DisplayNames(["en"], { type: "region" }).of(country) ?? country) : ""
      const place = [decode(request.headers.get("x-vercel-ip-city")), decode(request.headers.get("x-vercel-ip-country-region")), countryName].filter(Boolean).join(", ")
      const device = /mobile|iphone|android/i.test(agent) ? "Phone" : /ipad|tablet/i.test(agent) ? "Tablet" : "Computer"
      const browser = /edg\//i.test(agent) ? "Edge" : /chrome\//i.test(agent) ? "Chrome" : /firefox\//i.test(agent) ? "Firefox" : /safari\//i.test(agent) ? "Safari" : "Other browser"

      visitorId = randomUUID()
      visitor = {
        id: visitorId,
        ref: null,
        firstSeen: now,
        lastSeen: 0,
        days: [],
        place: place || "Unknown location",
        ip,
        org: network.org,
        device: `${device}, ${browser}`,
        screen: visit.screen,
        timeZone: visit.timeZone,
        language: visit.language || "Unknown",
        cameFrom: describeSource(visit.referrer, request),
        pages: {},
        events: [],
        profiles: [],
        strongAlertAt: null,
        linkAlertAt: null,
      } satisfies Visitor
    }

    // A new visit (30 minutes since the last one) or a different tracked link counts as one more open.
    const isNewOpen = now - visitor.lastSeen > NEW_SESSION_MS || (visit.ref !== undefined && visit.ref !== visitor.ref)
    if (visit.ref) visitor.ref = visit.ref
    if (visit.ref && isNewOpen) {
      const link = await readLink(visit.ref)
      if (link) await saveLink({ ...link, opens: link.opens + 1, lastOpenedAt: now })
    }
    if (!visitor.days.includes(today())) visitor.days.push(today())
    visitor.pages[visit.path] ??= { seconds: 0, scroll: 0 }
  } else {
    if (!visitor) return quiet
    if (visit.type === "page") {
      if (visit.path.startsWith("/admin")) return quiet
      const page = (visitor.pages[visit.path] ??= { seconds: 0, scroll: 0 })
      page.seconds += Math.round(visit.seconds)
      page.scroll = Math.max(page.scroll, Math.round(visit.scroll))
    } else {
      if (!visitor.events.includes(visit.name)) visitor.events.push(visit.name)
      if (visit.name === "profile" && visit.detail && !visitor.profiles.includes(visit.detail)) visitor.profiles.push(visit.detail)
    }
  }
  visitor.lastSeen = now

  const linkLabel = visitor.ref ? ((await readLink(visitor.ref))?.label ?? null) : null
  const who = describeVisitor(visitor, linkLabel)

  if (visitor.ref && (!visitor.linkAlertAt || now - visitor.linkAlertAt > LINK_ALERT_GAP_MS)) {
    if (await sendVisitEmail(`${who} opened your portfolio`, [{ rows: [["Tracked link", linkLabel ?? visitor.ref], ...describeVisitorRows(visitor, linkLabel)] }])) visitor.linkAlertAt = now
  }
  const { score } = scoreVisitor(visitor, linkLabel)
  if (!visitor.strongAlertAt && score >= STRONG_SCORE) {
    if (await sendVisitEmail(`Strong visitor: ${who} (${score} points)`, [{ rows: describeVisitorRows(visitor, linkLabel) }])) visitor.strongAlertAt = now
  }

  await saveVisitor(visitor)
  quiet.cookies.set(VISITOR_COOKIE, visitor.id, { maxAge: 365 * 86_400, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" })

  return quiet
}

/** Opening any page with ?me=1 marks this browser as the owner's: its visits are never tracked. */
export async function GET(request: NextRequest) {
  const response = NextResponse.json({ ok: true, message: "This browser is marked as yours. Your visits will not be tracked." })
  if (request.nextUrl.searchParams.get("me") === "1") {
    response.cookies.set(OWNER_COOKIE, "1", { maxAge: 365 * 24 * 60 * 60, httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" })
  }

  return response
}
