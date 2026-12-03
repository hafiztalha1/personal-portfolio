"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Eye, EyeOff, LogIn } from "lucide-react"

const field = "mt-1.5 h-11 w-full border border-hair-strong bg-card px-3 text-[16px] text-ink outline-none focus:border-blue sm:text-[15px]"

export function LoginForm() {
  const router = useRouter()
  const params = useSearchParams()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [showPassword, setShowPassword] = useState(false)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError("")
    const form = new FormData(event.currentTarget)
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: form.get("username"), password: form.get("password") }),
    })
    if (response.ok) {
      const next = params.get("next")
      router.replace(next && next.startsWith("/admin") ? next : "/admin")
      router.refresh()
      return
    }
    const result = (await response.json().catch(() => ({}))) as { error?: string }
    setError(result.error ?? "Signing in failed.")
    setBusy(false)
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-4">
      <label className="block text-[13px] font-semibold text-ink-700">
        Username
        <input name="username" type="text" autoComplete="username" autoCapitalize="none" spellCheck={false} required className={field} />
      </label>
      <label className="block text-[13px] font-semibold text-ink-700">
        Password
        <span className="relative block">
          <input name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required className={`${field} pr-11`} />
          <button
            type="button"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            aria-pressed={showPassword}
            className="absolute bottom-0 right-0 flex h-11 w-11 items-center justify-center text-ink-500 hover:text-ink"
          >
            {showPassword ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
          </button>
        </span>
      </label>
      {error && <p className="border border-red-200 bg-red-50 px-3 py-2 text-[13.5px] text-red-700">{error}</p>}
      <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 border border-blue-700 bg-blue-700 text-[14.5px] font-semibold text-white hover:bg-blue-800 disabled:opacity-60">
        <LogIn className="h-4 w-4" aria-hidden />
        {busy ? "Signing in" : "Sign in"}
      </button>
    </form>
  )
}
