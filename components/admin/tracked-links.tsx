"use client"

import { useState } from "react"
import { Check, Copy, Link2, Trash2 } from "lucide-react"
import type { TrackedLink } from "@/lib/visits/visitors"

const field = "mt-1.5 h-10 w-full border border-hair-strong bg-card px-3 text-[14.5px] text-ink outline-none focus:border-blue"
const toRef = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60)
const formatDate = (time: number) => new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(new Date(time))

/** Create, copy and delete tracked links: each one emails you when it is opened. */
export function TrackedLinks({ initial, siteUrl }: { initial: TrackedLink[]; siteUrl: string }) {
  const [links, setLinks] = useState(initial)
  const [label, setLabel] = useState("")
  const [ref, setRef] = useState("")
  const [note, setNote] = useState("")
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState("")

  const urlOf = (code: string) => `${siteUrl.replace(/\/$/, "")}/?ref=${code}`

  async function create(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError("")
    const response = await fetch("/api/admin/links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ label, ref: ref || toRef(label), note }) })
    const result = (await response.json().catch(() => ({}))) as { link?: TrackedLink; error?: string }
    setBusy(false)
    if (!response.ok || !result.link) {
      setError(result.error ?? "The link could not be created.")
      return
    }
    setLinks([result.link, ...links])
    setLabel("")
    setRef("")
    setNote("")
  }

  async function remove(code: string) {
    const response = await fetch(`/api/admin/links?ref=${encodeURIComponent(code)}`, { method: "DELETE" })
    if (response.ok) setLinks(links.filter((link) => link.ref !== code))
  }

  async function copy(code: string) {
    await navigator.clipboard.writeText(urlOf(code))
    setCopied(code)
    window.setTimeout(() => setCopied(""), 1500)
  }

  return (
    <section className="mt-8">
      <h2 className="text-[20px] font-bold text-ink">Tracked links</h2>
      <p className="mt-1 text-[14px] leading-relaxed text-ink-500">Make one link per application, proposal or profile. When someone opens it, the email names them.</p>

      <form onSubmit={create} className="mt-4 grid gap-3 border border-hair bg-card p-4 md:grid-cols-[1.2fr_1fr_1.4fr_auto] md:items-end">
        <label className="block text-[13px] font-semibold text-ink-700">
          Who it is for
          <input value={label} onChange={(event) => setLabel(event.target.value)} placeholder="Acme, Sarah (hiring manager)" required className={field} />
        </label>
        <label className="block text-[13px] font-semibold text-ink-700">
          Code in the link
          <input value={ref} onChange={(event) => setRef(toRef(event.target.value))} placeholder={toRef(label) || "acme-sarah"} className={field} />
        </label>
        <label className="block text-[13px] font-semibold text-ink-700">
          Note <span className="font-normal text-ink-400">optional</span>
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="Applied Dec 3 for Lead Engineer" className={field} />
        </label>
        <button type="submit" disabled={busy || label.trim().length < 2} className="inline-flex h-10 items-center justify-center gap-2 border border-blue-700 bg-blue-700 px-4 text-[14px] font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
          <Link2 className="h-4 w-4" aria-hidden />
          {busy ? "Creating" : "Create link"}
        </button>
        {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-[13.5px] text-red-700 md:col-span-4">{error}</p>}
      </form>

      {links.length > 0 && (
        <div className="mt-3 overflow-x-auto border border-hair bg-card">
          <table className="w-full min-w-[760px] text-left text-[13.5px]">
            <thead className="border-b border-hair bg-page text-[12px] font-semibold uppercase tracking-[0.06em] text-ink-500">
              <tr>
                <th className="px-4 py-2.5">For</th>
                <th className="px-4 py-2.5">Link</th>
                <th className="px-4 py-2.5">Opens</th>
                <th className="px-4 py-2.5">Last opened</th>
                <th className="px-4 py-2.5" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {links.map((link) => (
                <tr key={link.ref} className="border-b border-hair align-top last:border-b-0">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">{link.label}</p>
                    {link.note && <p className="text-[12.5px] text-ink-500">{link.note}</p>}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12.5px] text-ink-700">{urlOf(link.ref)}</td>
                  <td className="px-4 py-3 font-bold text-ink">{link.opens}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-ink-700">{link.lastOpenedAt ? formatDate(link.lastOpenedAt) : "Not yet"}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <button type="button" onClick={() => copy(link.ref)} className="inline-flex items-center gap-1.5 px-2 py-1 text-[13px] font-semibold text-blue-700 hover:underline">
                      {copied === link.ref ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
                      {copied === link.ref ? "Copied" : "Copy"}
                    </button>
                    <button type="button" onClick={() => remove(link.ref)} className="inline-flex items-center gap-1.5 px-2 py-1 text-[13px] font-semibold text-red-700 hover:underline">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
