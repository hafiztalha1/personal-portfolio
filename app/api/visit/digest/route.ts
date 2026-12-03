import { NextResponse, type NextRequest } from "next/server"
import { readNumber } from "@/lib/visits/store"
import { STRONG_SCORE, describeVisitor, listLinks, listVisitors, scoreVisitor, sendVisitEmail } from "@/lib/visits/visitors"

/*
 * The daily summary, run by Vercel Cron (vercel.json) once a day: every
 * visitor of the last 24 hours, strongest first, and how many bots were
 * dropped yesterday. Vercel sends CRON_SECRET as a Bearer token; nothing runs
 * without it. No visitors, no email.
 */

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Not allowed." }, { status: 401 })

  const since = Date.now() - 86_400_000
  const [visitors, links] = await Promise.all([listVisitors(300), listLinks()])
  const labels = new Map(links.map((link) => [link.ref, link.label]))
  const yesterday = new Date(since).toISOString().slice(0, 10)
  const bots = await readNumber(`bots:${yesterday}`)

  const recent = visitors
    .filter((visitor) => visitor.lastSeen >= since)
    .map((visitor) => ({ visitor, label: visitor.ref ? (labels.get(visitor.ref) ?? null) : null }))
    .map(({ visitor, label }) => ({ visitor, label, ...scoreVisitor(visitor, label) }))
    .sort((a, b) => b.score - a.score)
  if (recent.length === 0) return NextResponse.json({ sent: false, visitors: 0, bots })

  const strong = recent.filter((item) => item.score >= STRONG_SCORE).length
  const sent = await sendVisitEmail(`Portfolio today: ${recent.length} ${recent.length === 1 ? "visitor" : "visitors"}${strong ? `, ${strong} strong` : ""}`, [
    { rows: [["Visitors", String(recent.length)], [`Strong (score ${STRONG_SCORE}+)`, String(strong)], [`Bots dropped on ${yesterday} (UTC)`, String(bots)]] },
    ...recent.slice(0, 30).map(({ visitor, label, score, reasons, seconds }) => ({
      heading: `${describeVisitor(visitor, label)}: ${score} points`,
      rows: [
        ["Did", reasons.join(", ") || "Looked at one page"],
        ["Pages", Object.keys(visitor.pages).join(", ")],
        ["Time", `${Math.round(seconds / 60)} min`],
        ["Location", visitor.place],
        ["Came from", visitor.cameFrom],
      ] as [string, string][],
    })),
  ])

  return NextResponse.json({ sent, visitors: recent.length, bots })
}
