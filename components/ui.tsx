import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Reveal } from "@/components/reveal"

export function Section({ id, eyebrow, title, intro, children, className, phoneDark = false }: {
  id?: string
  eyebrow: string
  title: string
  intro?: string
  children: React.ReactNode
  className?: string
  /** Light text on a dark band, on phones and tablets. */
  phoneDark?: boolean
}) {
  return (
    <section id={id} className={cn("border-t border-hair py-10 sm:py-16 md:py-20 lg:py-24", className)}>
      <div className="mx-auto max-w-[1160px] px-5 md:px-8">
        <Reveal className="mb-8 max-w-[720px] md:mb-10">
          <p className={cn("eyebrow max-lg:text-[12px]", phoneDark && "max-lg:text-[#7cc0e6]")}>{eyebrow}</p>
          <h2 className={cn("mt-2 text-[clamp(24px,7.2vw,28px)] font-bold leading-tight tracking-[-0.01em] text-ink sm:text-[30px] md:text-[32px] lg:text-[34px]", phoneDark && "max-md:text-[clamp(25px,7.7vw,30px)] max-lg:text-white md:max-lg:text-[36px]")}>{title}</h2>
          {intro && <p className={cn("mt-3 text-[15.5px] leading-relaxed text-ink-700 md:text-[15px] lg:text-[16px]", phoneDark && "max-lg:text-[#c3c9d0]")}>{intro}</p>}
        </Reveal>
        {children}
      </div>
    </section>
  )
}

const buttonStyles = {
  primary: "border border-blue-700 bg-blue-700 text-white hover:bg-blue-800 hover:border-blue-800",
  secondary: "border border-hair-strong bg-card text-ink hover:border-ink-400",
}

export function ButtonLink({ href, children, variant = "primary", download, className }: {
  href: string
  children: React.ReactNode
  variant?: keyof typeof buttonStyles
  download?: boolean
  className?: string
}) {
  const classes = cn("inline-flex h-11 items-center gap-2 px-5 text-[14px] font-semibold transition-colors", buttonStyles[variant], className)
  return download || href.startsWith("http") ? (
    <a href={href} className={classes} download={download || undefined} target={download ? undefined : "_blank"} rel={download ? undefined : "noreferrer"}>
      {children}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {children}
    </Link>
  )
}

export function Tag({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex h-7 items-center border border-hair bg-sub px-2.5 text-[12.5px] font-medium text-ink-700">{children}</span>
}

/** A link that leaves the site: new tab, with the tilted arrow. */
export function ExternalLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={cn("inline-flex items-center gap-1 text-blue-700 underline-offset-4 hover:underline", className)}>
      {children}
      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
    </a>
  )
}
