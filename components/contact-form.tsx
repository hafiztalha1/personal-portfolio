"use client"

import { useRef, useState } from "react"
import { CheckCircle2, Loader2, Send } from "lucide-react"
import { contactSchema, TOPICS } from "@/lib/contact"
import { profile } from "@/content/profile"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"
import { trackVisitEvent } from "@/components/visit-beacon"

type State = { status: "idle" | "sending" | "sent" | "error"; message?: string }

/** Phones and tablets get the dark contact band, so the fields turn dark there too. */
const field = "w-full border border-hair-strong bg-card px-3.5 py-2.5 text-[16px] text-ink outline-none lg:text-[15px] transition-colors placeholder:text-ink-400 focus:border-blue max-lg:border-[#3a424c] max-lg:bg-[#1d2228] max-lg:text-white max-lg:placeholder:text-[#7d8792] max-lg:focus:border-[#7cc0e6]"
const label = "mb-1.5 block text-[13px] font-semibold text-ink max-lg:text-[#c3c9d0]"

export function ContactForm() {
  const [state, setState] = useState<State>({ status: "idle" })
  const [topic, setTopic] = useState<string>(TOPICS[0])
  const started = useRef(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = Object.fromEntries(new FormData(form))
    const parsed = contactSchema.safeParse(data)
    if (!parsed.success) {
      setState({ status: "error", message: parsed.error.issues[0]?.message })
      return
    }
    setState({ status: "sending" })
    try {
      const response = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(parsed.data) })
      const result = (await response.json().catch(() => ({}))) as { error?: string }
      if (!response.ok) {
        setState({ status: "error", message: result.error ?? "The message could not be sent." })
        return
      }
      form.reset()
      setTopic(TOPICS[0])
      trackVisitEvent("message")
      setState({ status: "sent" })
    } catch {
      setState({ status: "error", message: "The message could not be sent. Please check your connection." })
    }
  }

  if (state.status === "sent") {
    return (
      <div className="panel flex items-start gap-3 p-6 max-lg:border-[#2f9e6a] max-lg:bg-transparent" role="status">
        <CheckCircle2 className="h-6 w-6 flex-none text-blue max-lg:text-[#2f9e6a]" aria-hidden />
        <div>
          <p className="text-[17px] font-bold text-ink max-lg:text-white">Message sent</p>
          <p className="mt-1 text-[14.5px] text-ink-700 max-lg:text-[#c3c9d0]">Thank you. I will reply to the email address you gave.</p>
          <button type="button" className="mt-3 text-[14px] font-semibold text-blue-700 hover:underline max-lg:text-[#7cc0e6]" onClick={() => setState({ status: "idle" })}>
            Send another message
          </button>
        </div>
      </div>
    )
  }

  return (
    <form
      onSubmit={submit}
      onFocus={() => {
        if (started.current) return
        started.current = true
        trackVisitEvent("form")
      }}
      noValidate
      className="space-y-4"
    >
      <div className="grid gap-4 sm:max-md:grid-cols-2 lg:grid-cols-2">
        <label className="block">
          <span className={label}>Name</span>
          <input name="name" required autoComplete="name" placeholder="Your name" className={cn(field, "max-lg:h-[50px]")} />
        </label>
        <label className="block">
          <span className={label}>Email</span>
          <input name="email" type="email" required autoComplete="email" placeholder="you@company.com" className={cn(field, "max-lg:h-[50px]")} />
        </label>
      </div>
      {/* One topic value: phones and tablets pick it from chips, desktops from a list. */}
      <input type="hidden" name="topic" value={topic} />
      <fieldset className="lg:hidden">
        <legend className={label}>What is it about?</legend>
        {/* Real radio buttons, so arrow keys move between topics. One full-width row each. */}
        <div className="grid gap-2">
          {TOPICS.map((item) => (
            <label key={item} className={cn("flex min-h-12 cursor-pointer items-center gap-3 border px-3.5 py-2.5 text-[15px] font-semibold leading-snug transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#7cc0e6]", topic === item ? "border-[#2a86bd] bg-[#2a86bd]/15 text-white" : "border-[#3a424c] text-[#c3c9d0] hover:border-[#5a646f]")}>
              <input type="radio" name="topic-choice" value={item} checked={topic === item} onChange={() => setTopic(item)} className="sr-only" />
              <span className={cn("flex h-[18px] w-[18px] flex-none items-center justify-center rounded-full border-2 transition-colors", topic === item ? "border-[#7cc0e6]" : "border-[#5a646f]")} aria-hidden>
                <span className={cn("h-2 w-2 rounded-full bg-[#7cc0e6] transition-transform duration-200", topic === item ? "scale-100" : "scale-0")} />
              </span>
              {item}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block max-lg:hidden">
        <span className={label}>What is it about?</span>
        <select value={topic} onChange={(event) => setTopic(event.target.value)} className={field}>
          {TOPICS.map((item) => <option key={item}>{item}</option>)}
        </select>
      </label>
      <label className="block">
        <span className={label}>What are you working on?</span>
        <textarea name="message" required rows={5} placeholder="A few lines about the problem, the role or your question." className={cn(field, "resize-y")} />
      </label>
      {/* Hidden from people: a bot that fills it in is ignored. */}
      <input name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px] h-0 w-0 opacity-0" />
      {state.status === "error" && (
        <p role="alert" className="border border-red-200 bg-red-50 px-3.5 py-2.5 text-[14px] text-red-700">
          {state.message} {state.message?.includes("email me") && <a href={`mailto:${profile.email}`} className="font-semibold underline">{profile.email}</a>}
        </p>
      )}
      <button type="submit" disabled={state.status === "sending"} className="inline-flex h-11 w-full items-center justify-center gap-2 border border-blue-700 bg-blue-700 px-5 text-[14px] font-semibold text-white hover:bg-blue-800 disabled:opacity-70 max-lg:h-[52px] max-lg:border-[#2a86bd] max-lg:bg-[#2a86bd] max-lg:text-[16px] lg:w-auto">
        {state.status === "sending" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
        {state.status === "sending" ? "Sending…" : "Send message"}
      </button>
      <p className="text-[13px] text-ink-500 max-lg:text-[#8d949d]">{site.contact.privacyNote}</p>
    </form>
  )
}
