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
      <div className="mx-auto grid max-w-[1160px] items-center gap-8 px-5 pb-8 pt-6 sm:py-14 md:grid-cols-[minmax(0,1fr)_220px] md:gap-12 md:px-8 md:py-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16">
        {/* A size container, so the buttons row can react to the column's own width. */}
        <div className="@container">
          {/* Phones: a small photo and name row in place of the big photo card. */}
          <div className="mb-5 flex items-center gap-3.5 md:hidden">
            {/* Round frames crop in on the face: the photo is zoomed from its top edge, so the head and collar fill the circle. */}
            <span className="h-16 w-16 flex-none overflow-hidden rounded-full bg-sub">
              <Image src={profile.photo} alt={`${profile.name}, ${profile.titles[0]}`} width={160} height={200} preload sizes="96px" className="h-full w-full origin-top scale-[1.27] object-cover object-top" />
            </span>
            <div>
              <p className="text-[16px] font-bold text-ink">{profile.name}</p>
              <p className="mt-0.5 text-[14px] text-ink-500">{profile.roles.map((role) => role.label).join(" · ")}</p>
            </div>
          </div>
          {site.contact.availability && (
            <p className="mb-5 inline-flex items-center gap-2 border border-[#cfe3ee] bg-[#eaf3f8] px-3 py-1.5 text-[13px] font-semibold text-ink lg:hidden">
              <span className="h-2 w-2 flex-none rounded-full bg-[#2f9e6a]" aria-hidden />
              {site.contact.availability}
            </p>
          )}
          <h1 className="eyebrow max-lg:sr-only">{profile.name} · {profile.titles.join(" · ")}</h1>
          <p className="text-[clamp(30px,9.4vw,36px)] font-bold leading-[1.08] tracking-[-0.02em] text-ink sm:text-[38px] md:text-[clamp(40px,5.6vw,48px)] md:leading-[1.08] lg:mt-3 lg:text-[48px] lg:leading-[1.15]">{profile.headline}</p>
          <p className="mt-4 max-w-[620px] text-[clamp(15px,4.1vw,16px)] leading-relaxed sm:mt-5 sm:text-[17px] text-ink-700">{profile.intro}</p>
          {/* Desktops: one row. When the column is too narrow for that (under 570px), the icons drop to their own row, centred under the two buttons. */}
          <div className="mt-6 grid grid-cols-2 gap-3 max-[429px]:grid-cols-1 sm:mt-7 md:max-w-[480px] lg:flex lg:max-w-none lg:flex-wrap lg:@max-[570px]:grid lg:@max-[570px]:w-fit lg:@max-[570px]:grid-cols-[auto_auto]">
            <ButtonLink href="/#contact" className="max-md:h-[50px] max-md:justify-center max-md:px-3 md:max-lg:h-12 md:max-lg:justify-center md:max-lg:px-4 md:max-lg:text-[15px]">
              <MessageSquare className="h-4 w-4" aria-hidden />
              {site.hero.contactButton}
            </ButtonLink>
            <ButtonLink href="/#work" variant="secondary" className="max-md:h-[50px] max-md:justify-center max-md:px-3 md:max-lg:h-12 md:max-lg:justify-center md:max-lg:px-4 md:max-lg:text-[15px]">
              {site.hero.workButton}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </ButtonLink>
            <SocialLinks className="ml-1 max-lg:hidden lg:@max-[570px]:col-span-2 lg:@max-[570px]:ml-0 lg:@max-[570px]:justify-center" />
          </div>
          <SocialLinks className="mt-5 justify-center md:max-w-[480px] lg:hidden" />
          <div className="mt-8 sm:mt-10">
            <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-ink-500">{site.hero.builtForLabel}</p>
            {/* Phones scroll the logos sideways on one line. */}
            <ul className="-mx-5 mt-4 flex items-center gap-7 overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:grid md:max-w-[560px] md:grid-cols-3 md:gap-x-8 md:gap-y-6 md:overflow-visible md:px-0 lg:gap-x-10">
              {profile.companies.map((company) => (
                <li key={company.name} className="flex h-8 flex-none items-center sm:h-10">
                  {/* Same area for every logo: wide logos get shorter, compact ones taller. Desktops: grey at rest, brand colours on hover. Phones and tablets have no hover, so they always show the colours. */}
                  <Image src={company.logo} alt={company.name} width={640} height={Math.round(640 / company.ratio)} sizes="160px" style={{ "--logo-h": `${Math.round(Math.sqrt(LOGO_AREA / company.ratio))}px` } as React.CSSProperties} className="h-[calc(var(--logo-h)*0.72)] w-auto max-w-full object-contain object-left sm:h-[calc(var(--logo-h)*0.85)] lg:h-[var(--logo-h)] lg:max-w-none transition duration-300 lg:opacity-60 lg:grayscale lg:hover:opacity-100 lg:hover:grayscale-0" />
                </li>
              ))}
            </ul>
          </div>
        </div>
        {/* Tablets: a round photo with the name card under it, level with the top of the text. */}
        <div className="hidden flex-col items-center gap-3.5 text-center md:max-lg:flex md:max-lg:self-start">
          <span className="h-[200px] w-[200px] overflow-hidden rounded-full bg-sub">
            <Image src={profile.photo} alt={`${profile.name}, ${profile.titles[0]}`} width={400} height={500} sizes="260px" className="h-full w-full origin-top scale-[1.27] object-cover object-top" />
          </span>
          <div>
            <p className="text-[17px] font-bold text-ink">{profile.name}</p>
            {profile.roles.map((role) => <p key={role.label} className="mt-0.5 text-[14px] text-ink-500">{role.label}</p>)}
          </div>
        </div>
        <div className="mx-auto hidden w-full lg:block lg:max-w-[340px]">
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
