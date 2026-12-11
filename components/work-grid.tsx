"use client"

import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { ArrowRight } from "lucide-react"
import { WORK_CATEGORIES, type CaseStudy, type WorkCategory } from "@/content/work"
import { WorkCover } from "@/components/work-cover"
import { cn } from "@/lib/utils"
import { CompactMore } from "@/components/compact"

/** Every case study, with filters kept in the address (?work=ai). */
export function WorkGrid({ studies }: { studies: CaseStudy[] }) {
  const params = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const active = (WORK_CATEGORIES.find((c) => c.key === params.get("work"))?.key ?? "all") as WorkCategory | "all"
  const shown = active === "all" ? studies : studies.filter((study) => study.categories.includes(active))
  const choose = (key: WorkCategory | "all") => {
    const next = new URLSearchParams(params.toString())
    if (key === "all") next.delete("work")
    else next.set("work", key)
    const query = next.toString()
    router.replace(`${pathname}${query ? `?${query}` : ""}#work`, { scroll: false })
  }

  return (
    <>
      {/* Phones and tablets scroll the filters sideways on one line, and the line sticks under the header. */}
      <div className="-mx-5 mb-6 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none] max-lg:sticky max-md:top-[60px] md:max-lg:top-[68px] max-lg:z-20 max-lg:bg-card/95 max-lg:py-2.5 max-lg:backdrop-blur-sm md:max-lg:-mx-8 md:max-lg:px-8 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-label="Filter work">
        {WORK_CATEGORIES.map((category) => {
          const count = category.key === "all" ? studies.length : studies.filter((s) => s.categories.includes(category.key as WorkCategory)).length
          return (
            <button
              key={category.key}
              type="button"
              aria-pressed={active === category.key}
              onClick={() => choose(category.key)}
              className={cn(
                "inline-flex h-10 flex-none items-center gap-2 border px-3.5 sm:h-9 text-[13.5px] font-semibold transition-colors",
                active === category.key ? "border-ink bg-ink text-white" : "border-hair-strong bg-card text-ink-700 hover:border-ink-400",
              )}
            >
              {category.label}
              <span className={cn("num text-[12px] font-medium", active === category.key ? "text-white/70" : "text-ink-500")}>{count}</span>
            </button>
          )
        })}
      </div>
      {/* Phones and tablets show four first; a new filter starts again at four. */}
      <CompactMore key={active} visible={4} tabletVisible={4} moreLabel={`Show all ${shown.length}`} className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {shown.map((study) => (
          <Link key={study.slug} href={`/work/${study.slug}`} className="group flex flex-col overflow-hidden border border-hair bg-page transition hover:border-blue">
            <div className="overflow-hidden [&_img]:border-b-0 [&_img]:transition-transform [&_img]:duration-500 group-hover:[&_img]:scale-[1.03]">
              <WorkCover study={study} />
            </div>
            <div className="flex flex-1 flex-col border-t-2 border-blue p-4 sm:p-5">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.12em] text-blue-700">{study.context}</p>
              <p className="mt-1.5 text-[19px] font-bold leading-tight text-ink">{study.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink-700 lg:text-[14.5px]">{study.summary}</p>
              <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13.5px] sm:pt-5 font-semibold text-blue-700">
                <span className="lg:hidden">Case study</span>
                <span className="max-lg:hidden">Read the case study</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </span>
            </div>
          </Link>
        ))}
      </CompactMore>
    </>
  )
}
