import { NextResponse, type NextRequest } from "next/server"
import { z } from "zod"
import { deleteLink, readLink, saveLink } from "@/lib/visits/visitors"

/** Tracked links for the portal's Visitors page. The proxy only lets a signed-in owner reach this. */

const createSchema = z.object({
  label: z.string().trim().min(2, "Please name the link, such as the company or the person.").max(80),
  ref: z.string().trim().toLowerCase().regex(/^[a-z0-9-]{2,60}$/, "Use 2 to 60 lowercase letters, numbers or dashes."),
  note: z.string().trim().max(300).optional().default(""),
})

export async function POST(request: NextRequest) {
  const parsed = createSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please check the link." }, { status: 422 })
  if (await readLink(parsed.data.ref)) return NextResponse.json({ error: "A link with this code already exists." }, { status: 409 })

  const link = { ...parsed.data, createdAt: Date.now(), opens: 0, lastOpenedAt: null }
  await saveLink(link)

  return NextResponse.json({ link })
}

export async function DELETE(request: NextRequest) {
  const ref = request.nextUrl.searchParams.get("ref") ?? ""
  if (!ref) return NextResponse.json({ error: "Which link?" }, { status: 422 })
  await deleteLink(ref)

  return NextResponse.json({ ok: true })
}
