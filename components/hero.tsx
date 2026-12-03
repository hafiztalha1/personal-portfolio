import Image from "next/image"
import { ArrowRight, MessageSquare } from "lucide-react"
import { profile } from "@/content/profile"
import { site } from "@/content/site"
import { ButtonLink } from "@/components/ui"
import { SocialLinks } from "@/components/social-links"

/** The visual area (px²) every company logo is sized to. */
const LOGO_AREA = 3600

/** The first screen. Not faded in: it must paint at once, before any script runs. */
export function Hero() {
  return (
    <section className="bg-card">
      <div className="mx-auto grid max-w-[1160px] items-center gap-8 px-5 py-10 sm:py-14 md:grid-cols-[minmax(0,1fr)_280px] md:gap-10 md:px-8 md:py-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        <div>
          <h1 className="eyebrow">{profile.name} · {profile.titles.join(" · ")}</h1>
          <p className="mt-3 text-[30px] font-bold leading-[1.15] tracking-[-0.02em] text-ink sm:text-[38px] md:text-[40px] lg:text-[48px]">{profile.headline}</p>
          <p className="mt-4 max-w-[620px] text-[16px] leading-relaxed sm:mt-5 sm:text-[17px] text-ink-700">{profile.intro}</p>
          <div className="mt-6 flex flex-wrap gap-3 sm:mt-7">
            <ButtonLink href="/#contact">
              <MessageSquare className="h-4 w-4" aria-hidden />
              {site.hero.contactButton}
            </ButtonLink>
            <ButtonLink href="/#work" variant="secondary">
              {site.hero.workButton}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <SocialLinks className="ml-1" />
          </div>
          <div className="mt-8 sm:mt-10">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink-500">{site.hero.builtForLabel}</p>
            <ul className="mt-4 grid max-w-[560px] grid-cols-3 items-center gap-x-5 gap-y-5 sm:gap-x-8 sm:gap-y-6 lg:gap-x-10">
              {profile.companies.map((company) => (
                <li key={company.name} className="flex h-8 items-center sm:h-10">
                  {/* Same area for every logo: wide logos get shorter, compact ones taller. Grey at rest, brand colours on hover. */}
                  <Image src={company.logo} alt={company.name} width={640} height={Math.round(640 / company.ratio)} sizes="160px" style={{ "--logo-h": `${Math.round(Math.sqrt(LOGO_AREA / company.ratio))}px` } as React.CSSProperties} className="h-[calc(var(--logo-h)*0.72)] w-auto max-w-full object-contain object-left sm:h-[calc(var(--logo-h)*0.85)] lg:h-[var(--logo-h)] lg:max-w-none opacity-60 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0" />
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="order-first mx-auto w-full max-w-[300px] md:order-none md:max-w-[340px]">
          <div className="border border-hair bg-card p-2">
            <Image src={profile.photo} alt={`${profile.name}, ${profile.titles[0]}`} width={900} height={900} preload fetchPriority="high" sizes="(min-width: 768px) 340px, 300px" className="block h-auto w-full" />
          </div>
          <div className="group mt-3 flex items-center justify-between gap-4 border border-hair bg-card px-4 py-4 sm:px-5 sm:py-5">
            <div>
              <p className="text-[19px] font-bold leading-tight tracking-[-0.01em] text-ink sm:text-[21px]">{profile.name}</p>
              <div className="mt-1.5 space-y-0.5 text-[14px] text-ink-700 sm:text-[15px]">
                {profile.roles.map((role) => <p key={role.label}>{role.label}</p>)}
              </div>
            </div>
            {/* Grey at rest, Autonomia's own colours on hover. */}
            <span className="relative h-10 w-10 flex-none">
              <Image src="/logos/autonomia-mono.svg" alt="Autonomia" width={40} height={40} unoptimized className="absolute inset-0 h-10 w-10 transition-opacity duration-300 group-hover:opacity-0" />
              <Image src="/logos/autonomia.svg" alt="" width={40} height={40} unoptimized className="absolute inset-0 h-10 w-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
