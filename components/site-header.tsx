"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { ArrowRight, Menu, X } from "lucide-react"
import { profile } from "@/content/profile"
import { site } from "@/content/site"
import { cn } from "@/lib/utils"
import { Signature } from "@/components/signature"
import { BrandMark } from "@/components/brand-mark"
import { SocialLinks } from "@/components/social-links"

/** `bar` decides where a link shows in the header bar: tablets have room for fewer, and get a Contact button. */
const NAV = [
  { href: "/#about", label: "About", bar: "" },
  { href: "/#achievements", label: site.achievements.eyebrow, bar: "lg:hidden" },
  { href: "/#work", label: "Collaborations", bar: "" },
  { href: "/#experience", label: "Experience", bar: "" },
  { href: "/#skills", label: "Skills", bar: "max-lg:hidden" },
  { href: "/#contact", label: "Contact", bar: "max-lg:hidden" },
]

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])
  // The phone menu covers the page: the page under it does not scroll.
  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setOpen(false)
    window.addEventListener("keydown", onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onKey)
    }
  }, [open])

  return (
    <>
    <header className={cn("sticky top-0 z-40 border-b bg-card/95 backdrop-blur-sm transition-colors", scrolled ? "border-hair" : "border-transparent max-md:border-hair")}>
      <div className="mx-auto flex h-[60px] max-w-[1160px] items-center justify-between pl-5 pr-2 md:h-[68px] md:px-8 lg:h-16">
        <Link href="/" className="flex items-center gap-2.5 md:gap-3" onClick={() => setOpen(false)} aria-label={`${profile.name}, home`}>
          <BrandMark className="h-8 w-8 flex-none sm:h-9 sm:w-9" />
          <span className="text-[16px] font-bold tracking-[-0.01em] text-ink md:text-[17px] lg:hidden">{profile.name}</span>
          <Signature className="hidden h-[54px] w-auto lg:block" />
          <span className="hidden border-l border-hair pl-3 text-[12.5px] text-ink-500 lg:inline">{profile.titles[0]}</span>
        </Link>
        <nav className="hidden items-center md:flex lg:gap-7" aria-label="Main">
          {NAV.map((item) => (
            <Link key={item.href} href={item.href} className={cn("inline-flex h-11 items-center px-3 text-[15px] font-semibold text-ink hover:text-blue-700 lg:h-auto lg:px-0 lg:text-[14px] lg:font-medium lg:text-ink-700", item.bar)}>
              {item.label}
            </Link>
          ))}
          <Link href="/#contact" className="ml-2.5 inline-flex h-11 items-center bg-blue-700 px-[18px] text-[15px] font-semibold text-white hover:bg-blue-800 lg:hidden">
            Contact
          </Link>
        </nav>
        <div className="flex items-center gap-1 md:hidden">
          <Link href="/#contact" className="inline-flex h-10 items-center border border-blue-700 bg-card px-3.5 text-[14px] font-semibold text-blue-700">
            Contact
          </Link>
          <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-ink" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
            <Menu className="h-6 w-6" aria-hidden />
          </button>
        </div>
      </div>
    </header>
    {/* Outside the header: its backdrop blur would trap a fixed overlay inside its 60px. */}
      {open && (
        <div className="fixed inset-0 z-50 flex animate-unfold flex-col bg-card md:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex h-[60px] flex-none items-center justify-between border-b border-hair pl-5 pr-2">
            <span className="text-[16px] font-bold text-ink">{profile.name}</span>
            <button type="button" className="inline-flex h-11 w-11 items-center justify-center text-ink" aria-label="Close menu" onClick={() => setOpen(false)}>
              <X className="h-6 w-6" aria-hidden />
            </button>
          </div>
          <nav className="flex flex-col overflow-y-auto px-5 py-3" aria-label="Main">
            {NAV.map((item) => (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex h-[60px] flex-none items-center justify-between border-b border-hair text-[24px] font-bold text-ink">
                {item.label}
                <ArrowRight className="h-5 w-5 text-blue-700" aria-hidden />
              </Link>
            ))}
          </nav>
          <div className="mt-auto flex flex-col gap-3 px-5 pb-8 pt-5">
            <Link href="/#contact" onClick={() => setOpen(false)} className="flex h-[52px] items-center justify-center bg-blue-700 text-[16px] font-semibold text-white">
              {site.hero.contactButton}
            </Link>
            <SocialLinks className="justify-center" />
          </div>
        </div>
      )}
    </>
  )
}
