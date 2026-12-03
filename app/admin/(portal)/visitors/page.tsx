import { profile } from "@/content/profile"
import { TrackedLinks } from "@/components/admin/tracked-links"
import { isStoreConnected, readNumber } from "@/lib/visits/store"
import { STRONG_SCORE, describeVisitor, formatWhen, listLinks, listVisitors, scoreVisitor } from "@/lib/visits/visitors"
import { cn } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function VisitorsPage() {
  const [visitors, links] = await Promise.all([listVisitors(150), listLinks()])
  const labels = new Map(links.map((link) => [link.ref, link.label]))
  const botsToday = await readNumber(`bots:${new Date().toISOString().slice(0, 10)}`)
  const rows = visitors.map((visitor) => {
    const label = visitor.ref ? (labels.get(visitor.ref) ?? null) : null
    return { visitor, label, ...scoreVisitor(visitor, label) }
  })

  return (
    <div className="max-w-[1100px]">
      <p className="eyebrow">Portal</p>
      <h1 className="mt-2 text-[30px] font-bold leading-tight text-ink">Visitors</h1>
      <p className="mt-2 text-[15px] leading-relaxed text-ink-700">
        Who looked at the site and what they did. A visitor with {STRONG_SCORE} points or more is emailed to you once, and so is every open of a tracked link. The rest come in the daily summary.
      </p>
      {!isStoreConnected() && (
        <p className="mt-3 border border-red-200 bg-red-50 p-3 text-[14.5px] text-red-700">
          Visit storage is not connected, so visits are kept in memory and lost when the server restarts. Add an Upstash Redis store in Vercel (Storage); it sets KV_REST_API_URL and KV_REST_API_TOKEN.
        </p>
      )}

      <TrackedLinks initial={links} siteUrl={profile.siteUrl} />

      <section className="mt-10">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[20px] font-bold text-ink">Recent visitors</h2>
          <p className="text-[13px] text-ink-500">Bots dropped today: {botsToday}</p>
        </div>
        {rows.length === 0 ? (
          <p className="mt-3 border border-hair bg-card p-5 text-[14.5px] text-ink-500">No visitors yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto border border-hair bg-card">
            <table className="w-full min-w-[860px] text-left text-[13.5px]">
              <thead className="border-b border-hair bg-page text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
                <tr>
                  <th className="px-4 py-2.5">Last seen</th>
                  <th className="px-4 py-2.5">Who</th>
                  <th className="px-4 py-2.5">Score</th>
                  <th className="px-4 py-2.5">What they did</th>
                  <th className="px-4 py-2.5">Came from</th>
                  <th className="px-4 py-2.5">Device</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ visitor, label, score, reasons, seconds }) => (
                  <tr key={visitor.id} className="border-b border-hair align-top last:border-b-0">
                    <td className="whitespace-nowrap px-4 py-3 text-ink-700">{formatWhen(visitor.lastSeen)}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{describeVisitor(visitor, label)}</p>
                      <p className="text-[12.5px] text-ink-500">{visitor.place}{visitor.org && visitor.org !== describeVisitor(visitor, label) ? `, ${visitor.org}` : ""}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className={cn("inline-block min-w-[40px] border px-2 py-0.5 text-center font-bold", score >= STRONG_SCORE ? "border-lime bg-lime-400 text-ink" : "border-hair text-ink-700")}>{score}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-ink">{reasons.join(", ") || "Looked at one page"}</p>
                      <p className="mt-0.5 text-[12.5px] text-ink-500">
                        {Object.keys(visitor.pages).join(", ")} · {Math.max(1, Math.round(seconds / 60))} min · {visitor.days.length} {visitor.days.length === 1 ? "day" : "days"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-ink-700">{visitor.cameFrom}</td>
                    <td className="px-4 py-3 text-ink-700">
                      {visitor.device}
                      <p className="text-[12.5px] text-ink-500">{visitor.timeZone}</p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
