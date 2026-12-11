"use client"

import { useId, useState } from "react"
import Image from "next/image"
import { Lightbulb, Target } from "lucide-react"
import { profile } from "@/content/profile"
import { cn } from "@/lib/utils"

const icons = { tech: Lightbulb, leadership: Target } as const

/** The vision: one tab per theme, one statement per tab. */
export function VisionTabs() {
  const [active, setActive] = useState(profile.vision[0].key)
  const current = profile.vision.find((item) => item.key === active) ?? profile.vision[0]
  const id = useId()

  return (
    <div>
      <div role="tablist" aria-label="Vision" className="grid grid-cols-2 border border-hair md:max-lg:max-w-[420px]">
        {profile.vision.map((item) => {
          const Icon = icons[item.key as keyof typeof icons]
          const selected = item.key === active
          return (
            <button
              key={item.key}
              role="tab"
              type="button"
              id={`${id}-tab-${item.key}`}
              aria-controls={`${id}-panel`}
              aria-selected={selected}
              onClick={() => setActive(item.key)}
              className={cn(
                "flex items-center justify-center gap-2 px-3 py-3.5 text-[clamp(13px,3.6vw,14px)] max-xs:px-2 max-lg:h-[46px] max-lg:py-0 font-semibold transition sm:gap-2.5 sm:px-4 sm:text-[15px] lg:py-4",
                selected && item.key === "tech" && "bg-blue-700 text-white",
                selected && item.key === "leadership" && "bg-ink text-white",
                !selected && "bg-card text-ink-700 hover:bg-page",
              )}
            >
              <Icon className="h-5 w-5 flex-none" aria-hidden />
              {item.tab}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${current.key}`} tabIndex={0} className="panel mt-5 p-5 md:mt-6 lg:px-10 lg:py-10">
        {current.logo && (
          <div className="mb-4 flex items-center gap-3 lg:mb-5 lg:justify-center">
            <Image src={current.logo} alt="" width={44} height={44} unoptimized className="h-9 w-9 sm:h-11 sm:w-11" />
            <span className="text-[19px] sm:text-[22px] font-extrabold tracking-[0.06em] text-ink">AUTONOMIA</span>
          </div>
        )}
        <h3 className="text-[20px] font-bold leading-tight text-ink lg:text-center lg:text-[30px]">{current.title}</h3>
        <div className="mx-auto mt-3 max-w-[860px] space-y-3 text-[15px] leading-relaxed text-ink-700 lg:mt-6 lg:space-y-4 lg:text-[16.5px]">
          {current.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </div>
  )
}
