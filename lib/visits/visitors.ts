import "server-only"
import { addToIndex, deleteKey, readIndex, readJson, readJsonMany, removeFromIndex, writeJson } from "@/lib/visits/store"

/*
 * Visitors and tracked links.
 *
 * A visitor is one browser (the visit_id cookie). Each one gets a score from
 * what they did: case studies read, time spent, the contact section, the CV,
 * coming back. A visitor who reaches STRONG_SCORE is emailed once; a visitor
 * who opened a tracked link (?ref=...) is emailed when they open it. Everyone
 * else waits for the daily summary and the portal's Visitors page.
 */

export const STRONG_SCORE = 40
const VISITOR_DAYS = 180
const VISITORS_INDEX = "visitors"
const LINKS_INDEX = "links"

export type VisitorEvent = "contact" | "form" | "message" | "cv" | "email" | "profile"

export type Visitor = {
  id: string
  /** The tracked link they came through, if any. */
  ref: string | null
  firstSeen: number
  lastSeen: number
  /** The dates (UTC) they were here, for "came back". */
  days: string[]
  place: string
  ip: string
  /** The network's owner, from ipapi.is (only with IPAPI_KEY). */
  org: string
  device: string
  screen: string
  timeZone: string
  language: string
  cameFrom: string
  /** Seconds and furthest scroll (0 to 100) per page. */
  pages: Record<string, { seconds: number; scroll: number }>
  events: VisitorEvent[]
  /** Links they opened from the site, such as LinkedIn. */
  profiles: string[]
  strongAlertAt: number | null
  linkAlertAt: number | null
}

export type TrackedLink = { ref: string; label: string; note: string; createdAt: number; opens: number; lastOpenedAt: number | null }

const visitorKey = (id: string) => `visitor:${id}`
const linkKey = (ref: string) => `link:${ref}`

export const readVisitor = (id: string) => readJson<Visitor>(visitorKey(id))

export async function saveVisitor(visitor: Visitor) {
  await writeJson(visitorKey(visitor.id), visitor, VISITOR_DAYS * 86_400)
  await addToIndex(VISITORS_INDEX, visitor.id, visitor.lastSeen)
}

/** The newest visitors, newest first. */
export async function listVisitors(limit: number) {
  const ids = await readIndex(VISITORS_INDEX, limit)
  return (await readJsonMany<Visitor>(ids.map(visitorKey))).filter((visitor): visitor is Visitor => visitor !== null)
}

export const readLink = (ref: string) => readJson<TrackedLink>(linkKey(ref))

export async function saveLink(link: TrackedLink) {
  await writeJson(linkKey(link.ref), link, 5 * 365 * 86_400)
  await addToIndex(LINKS_INDEX, link.ref, link.createdAt)
}

export async function deleteLink(ref: string) {
  await deleteKey(linkKey(ref))
  await removeFromIndex(LINKS_INDEX, ref)
}

export async function listLinks() {
  const refs = await readIndex(LINKS_INDEX, 500)
  return (await readJsonMany<TrackedLink>(refs.map(linkKey))).filter((link): link is TrackedLink => link !== null)
}

const KNOWN_SOURCES = /linkedin|upwork|google|bing|duckduckgo|github|x\.com|t\.co|twitter|indeed|glassdoor|wellfound|toptal|fiverr|chatgpt|perplexity/i

/** The visitor's score and the reasons behind it, strongest first. */
export function scoreVisitor(visitor: Visitor, linkLabel: string | null) {
  const reasons: { points: number; text: string }[] = []
  const add = (points: number, text: string) => reasons.push({ points, text })

  const caseStudies = Object.keys(visitor.pages).filter((path) => path.startsWith("/work/")).length
  if (caseStudies > 0) add(Math.min(caseStudies, 3) * 15, `Read ${caseStudies} case ${caseStudies === 1 ? "study" : "studies"}`)
  if (visitor.events.includes("message")) add(30, "Sent a message")
  else if (visitor.events.includes("form")) add(15, "Started the contact form")
  if (visitor.events.includes("cv")) add(20, "Opened the CV")
  if (visitor.events.includes("email")) add(20, "Clicked the email address")
  if (visitor.events.includes("contact")) add(10, "Reached the contact section")
  if (visitor.profiles.length > 0) add(10, `Opened ${visitor.profiles.join(", ")}`)

  const seconds = Object.values(visitor.pages).reduce((sum, page) => sum + page.seconds, 0)
  if (seconds >= 300) add(25, `Spent ${Math.round(seconds / 60)} min`)
  else if (seconds >= 120) add(15, `Spent ${Math.round(seconds / 60)} min`)
  if ((visitor.pages["/"]?.scroll ?? 0) >= 75) add(10, "Read most of the home page")
  if (visitor.days.length >= 2) add(20, `Came back (${visitor.days.length} days)`)
  if (visitor.ref) add(20, `Opened your link "${linkLabel ?? visitor.ref}"`)
  else if (KNOWN_SOURCES.test(visitor.cameFrom)) add(10, `Came from ${visitor.cameFrom}`)

  reasons.sort((a, b) => b.points - a.points)
  return { score: reasons.reduce((sum, reason) => sum + reason.points, 0), reasons: reasons.map((reason) => reason.text), seconds }
}

/** A short name for the visitor: the link's label, else the network, else the place. */
export const describeVisitor = (visitor: Visitor, linkLabel: string | null) => linkLabel ?? (visitor.ref || visitor.org || visitor.place)

export const formatWhen = (time: number) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: process.env.VISIT_NOTIFY_TZ || "Asia/Karachi" }).format(new Date(time))

/** The rows that describe a visitor in an email. */
export function describeVisitorRows(visitor: Visitor, linkLabel: string | null): [string, string][] {
  const { score, reasons } = scoreVisitor(visitor, linkLabel)
  return [
    ["Score", `${score} (${reasons.join(", ") || "nothing yet"})`],
    ["Pages", Object.keys(visitor.pages).join(", ") || "None yet"],
    ["Location", visitor.place],
    ...(visitor.org ? [["Network", visitor.org] as [string, string]] : []),
    ["Came from", visitor.cameFrom],
    ["Device", `${visitor.device}${visitor.screen ? `, screen ${visitor.screen}` : ""}`],
    ["Their time zone", visitor.timeZone],
    ["Language", visitor.language],
    ["First seen", formatWhen(visitor.firstSeen)],
    ["IP address", visitor.ip],
  ]
}

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] ?? c)

/** Sends one email through Resend: a table of rows per block. Returns false when it was not sent. */
export async function sendVisitEmail(subject: string, blocks: { heading?: string; rows: [string, string][] }[]) {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.VISIT_NOTIFY_TO || process.env.CONTACT_TO
  if (!apiKey || !to) return false

  const text = blocks.map((block) => [block.heading, ...block.rows.map(([label, value]) => `${label}: ${value}`)].filter(Boolean).join("\n")).join("\n\n")
  const html = blocks
    .map((block) => {
      const heading = block.heading ? `<p style="font-family:Arial,sans-serif;font-size:15px;margin:20px 0 6px"><b>${escapeHtml(block.heading)}</b></p>` : ""
      const rows = block.rows
        .map(([label, value]) => `<tr><td style="padding:4px 16px 4px 0;color:#666;vertical-align:top">${escapeHtml(label)}</td><td style="padding:4px 0"><b>${escapeHtml(value)}</b></td></tr>`)
        .join("")
      return `${heading}<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">${rows}</table>`
    })
    .join("")

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.CONTACT_FROM || "Portfolio <onboarding@resend.dev>", to: [to], subject, text, html }),
  }).catch(() => null)

  return Boolean(response?.ok)
}
