"use client"

import { Children, cloneElement, isValidElement, useEffect, useRef, useState } from "react"

/** How long the extra items take to fade out; matches the fold animation in globals.css. */
const FOLD_MS = 220
import Link from "next/link"
import { ArrowLeft, ArrowRight, ArrowUp, AtSign, ChevronDown, MessageSquare } from "lucide-react"
import { profile } from "@/content/profile"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"

/**
 * Phones show the first `visible` items and a button for the rest.
 * Tablets do the same with `tabletVisible`, when it is given.
 * Desktops always show every item and never see the button.
 */
export function CompactMore({ children, visible, tabletVisible, className, moreLabel, lessLabel = "Show less", variant = "outline" }: {
  children: React.ReactNode
  visible: number
  tabletVisible?: number
  className?: string
  moreLabel: string
  lessLabel?: string
  variant?: "outline" | "text"
}) {
  // "closing" lets the extra items fade out before they are hidden again.
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed")
  const items = Children.toArray(children)
  const onPhone = items.length > visible
  const onTablet = tabletVisible !== undefined && items.length > tabletVisible
  const open = phase === "open"
  const toggle = () => {
    if (phase === "closing") return
    if (!open) return setPhase("open")
    setPhase("closing")
    window.setTimeout(() => setPhase("closed"), FOLD_MS)
  }

  return (
    <>
      <div className={className}>
        {items.map((item, index) => {
          const extraOnPhone = index >= visible
          const extraOnTablet = tabletVisible !== undefined && index >= tabletVisible
          if (!isValidElement<{ className?: string }>(item) || (!extraOnPhone && !extraOnTablet)) return item
          return cloneElement(item, {
            className: cn(
              item.props.className,
              phase === "closed" && [extraOnPhone && "max-md:hidden", extraOnTablet && "md:max-lg:hidden"],
              phase === "open" && [extraOnPhone && "max-md:animate-unfold", extraOnTablet && "md:max-lg:animate-unfold"],
              phase === "closing" && [extraOnPhone && "max-md:animate-fold", extraOnTablet && "md:max-lg:animate-fold"],
            ),
          })
        })}
      </div>
      {(onPhone || onTablet) && (
        <button
          type="button"
          aria-expanded={open}
          onClick={toggle}
          className={cn(
            "hidden items-center gap-2 text-[15px] font-semibold transition-colors",
            onPhone && "max-md:flex",
            onTablet && "md:max-lg:flex",
            variant === "outline" ? "mt-5 h-12 w-full justify-center border border-hair-strong bg-card text-ink hover:border-ink-400" : "mt-2 h-11 w-fit text-blue-700",
          )}
        >
          {open ? lessLabel : moreLabel}
          <ChevronDown className={cn("h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(.22,1,.36,1)]", open && "rotate-180")} aria-hidden />
        </button>
      )}
    </>
  )
}

/**
 * Phones and tablets swipe through the cards, with a counter, arrows and dots.
 * Desktops get the grid from `className`; the card classes decide the card width.
 */
export function CompactCarousel({ children, className }: { children: React.ReactNode; className?: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const count = Children.count(children)
  const step = () => {
    const first = track.current?.firstElementChild as HTMLElement | null
    return first ? first.offsetWidth + 12 : 1
  }
  const go = (next: number) => track.current?.scrollTo({ left: Math.max(0, Math.min(count - 1, next)) * step(), behavior: "smooth" })

  return (
    <>
      <div className="mb-4 flex items-center justify-between lg:hidden">
        <p className="num text-[14px] font-semibold text-ink-500" aria-live="polite">{index + 1} / {count}</p>
        <div className="flex gap-2">
          <button type="button" aria-label="Previous" disabled={index === 0} onClick={() => go(index - 1)} className="flex h-11 w-11 items-center justify-center border border-hair-strong bg-card text-ink disabled:opacity-40">
            <ArrowLeft className="h-5 w-5" aria-hidden />
          </button>
          <button type="button" aria-label="Next" disabled={index === count - 1} onClick={() => go(index + 1)} className="flex h-11 w-11 items-center justify-center border border-hair-strong bg-card text-ink disabled:opacity-40">
            <ArrowRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>
      <div
        ref={track}
        onScroll={(event) => setIndex(Math.max(0, Math.min(count - 1, Math.round(event.currentTarget.scrollLeft / step()))))}
        className={cn("max-lg:-mx-5 max-lg:flex max-lg:snap-x max-lg:snap-mandatory max-lg:scroll-px-5 max-lg:gap-3 max-lg:overflow-x-auto max-lg:px-5 max-lg:[scrollbar-width:none] md:max-lg:-mx-8 md:max-lg:scroll-px-8 md:max-lg:px-8", className)}
      >
        {children}
      </div>
      <div className="mt-4 flex justify-center gap-1.5 lg:hidden" aria-hidden>
        {Array.from({ length: count }, (_, i) => (
          <span key={i} className={cn("h-1 transition-all", i === index ? "w-5 bg-blue" : "w-1.5 bg-hair-strong")} />
        ))}
      </div>
    </>
  )
}

/** One row that phones and tablets open and close; desktops always show the body. */
export function CompactDisclosure({ summary, children, defaultOpen = false }: { summary: React.ReactNode; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-start justify-between gap-4 py-4 text-left lg:hidden">
        <span className="min-w-0">{summary}</span>
        {/* A plus whose upright bar folds away into a minus. */}
        <svg viewBox="0 0 24 24" className="mt-0.5 h-[22px] w-[22px] flex-none text-blue-700" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="square" aria-hidden>
          <path d="M5 12h14" />
          <path d="M12 5v14" className={cn("origin-center transition-transform [transform-box:fill-box] duration-300 ease-[cubic-bezier(.22,1,.36,1)]", open && "rotate-90 scale-y-0")} />
        </svg>
      </button>
      {/* The body slides open by animating its grid row from 0 to its full height. */}
      <div
        className={cn(
          "max-lg:grid max-lg:transition-[grid-template-rows,opacity,visibility] max-lg:duration-300 max-lg:ease-[cubic-bezier(.22,1,.36,1)]",
          open ? "max-lg:visible max-lg:grid-rows-[1fr] max-lg:opacity-100" : "max-lg:invisible max-lg:grid-rows-[0fr] max-lg:opacity-0",
        )}
      >
        <div className="min-h-0 max-lg:overflow-hidden">
          <div className="max-lg:pb-5">{children}</div>
        </div>
      </div>
    </>
  )
}

/**
 * A bar at the bottom of phone screens (tablets do not get it), after the first screen,
 * until the contact section comes into view.
 */
export function PhoneContactBar() {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const contact = document.getElementById("contact")
    const update = () => setShown(window.scrollY > 640 && (!contact || contact.getBoundingClientRect().top > window.innerHeight))
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 grid grid-cols-[1fr_44px_44px] gap-2 border-t border-hair bg-card/95 px-4 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] backdrop-blur-sm transition-[transform,visibility] duration-300 md:hidden",
        shown ? "visible translate-y-0" : "invisible translate-y-full",
      )}
    >
      <Link href="/#contact" className="flex h-11 min-w-0 items-center justify-center gap-2 bg-blue-700 px-3 text-[clamp(14px,3.8vw,15px)] font-semibold whitespace-nowrap text-white">
        <MessageSquare className="h-4 w-4 flex-none" aria-hidden />
        {site.hero.contactButton}
      </Link>
      <a href={`mailto:${profile.email}`} aria-label={`Email ${profile.name}`} title={`Email ${profile.name}`} className="flex h-11 items-center justify-center border border-hair-strong bg-card text-ink">
        <AtSign className="h-[18px] w-[18px]" aria-hidden />
      </a>
      <button type="button" aria-label="Back to top" title="Back to top" onClick={() => window.scrollTo({ top: 0 })} className="flex h-11 items-center justify-center border border-hair-strong bg-card text-ink">
        <ArrowUp className="h-[18px] w-[18px]" aria-hidden />
      </button>
    </div>
  )
}

/**
 * A square "Back to top" icon button in the bottom right corner of every screen,
 * after the first screen. On phones it hides while the contact bar shows, which has its own.
 */
export function BackToTopButton() {
  const [shown, setShown] = useState(false)
  const [barShown, setBarShown] = useState(false)
  useEffect(() => {
    const contact = document.getElementById("contact")
    const update = () => {
      const past = window.scrollY > 640
      setShown(past)
      setBarShown(past && (!contact || contact.getBoundingClientRect().top > window.innerHeight))
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  return (
    <button
      type="button"
      aria-label="Back to top"
      title="Back to top"
      onClick={() => window.scrollTo({ top: 0 })}
      className={cn(
        "fixed bottom-[max(16px,env(safe-area-inset-bottom))] right-4 z-30 flex h-12 w-12 items-center justify-center border border-hair-strong bg-card text-ink shadow-[0_4px_14px_rgba(20,24,29,0.12)] transition-[opacity,transform,visibility] duration-300 hover:border-blue-700 hover:bg-blue-700 hover:text-white md:bottom-6 md:right-6",
        shown ? "visible translate-y-0 opacity-100" : "invisible translate-y-3 opacity-0",
        barShown && "max-md:invisible max-md:translate-y-3 max-md:opacity-0",
      )}
    >
      <ArrowUp className="h-5 w-5" aria-hidden />
    </button>
  )
}
