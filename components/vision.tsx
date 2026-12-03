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
      <div role="tablist" aria-label="Vision" className="grid grid-cols-2 border border-hair">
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
                "flex items-center justify-center gap-2 px-3 py-3.5 text-[14px] font-semibold transition sm:gap-2.5 sm:px-4 sm:py-4 sm:text-[15px]",
                selected && item.key === "tech" && "bg-blue-700 text-white",
                selected && item.key === "leadership" && "bg-lime-400 text-ink",
                !selected && "bg-card text-ink-700 hover:bg-page",
              )}
            >
              <Icon className="h-5 w-5" aria-hidden />
              {item.tab}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${current.key}`} tabIndex={0} className="panel mt-5 px-5 py-7 sm:px-6 sm:py-8 md:mt-6 md:px-10 md:py-10">
        {current.logo && (
          <div className="mb-5 flex items-center justify-center gap-3">
            <Image src={current.logo} alt="" width={44} height={44} unoptimized className="h-9 w-9 sm:h-11 sm:w-11" />
            <span className="text-[19px] sm:text-[22px] font-extrabold tracking-[0.06em] text-ink">AUTONOMIA</span>
          </div>
        )}
        <h3 className="text-center text-[22px] font-bold leading-tight text-ink sm:text-[26px] md:text-[30px]">{current.title}</h3>
        <div className="mx-auto mt-5 max-w-[860px] space-y-4 text-[16px] md:mt-6 md:text-[16.5px] leading-relaxed text-ink-700">
          {current.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        </div>
      </div>
    </div>
  )
}
