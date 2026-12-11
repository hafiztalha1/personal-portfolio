import Image from "next/image"
import Link from "next/link"
import { ArrowRight, ArrowUp, ArrowUpRight, CheckCircle2, Landmark, Handshake, Mail, MessageSquare, Star } from "lucide-react"
import { experience, alongside } from "@/content/experience"
import { skills, principles } from "@/content/skills"
import { reviews } from "@/content/reviews"
import { achievements } from "@/content/achievements"
import { work } from "@/content/work"
import { profile, profilePaths } from "@/content/profile"
import { site } from "@/content/site"
import { ButtonLink, Section, Tag } from "@/components/ui"
import { Reveal } from "@/components/reveal"
import { ContactForm } from "@/components/contact-form"
import { Signature } from "@/components/signature"
import { BrandMark } from "@/components/brand-mark"
import { SocialLinks } from "@/components/social-links"
import { CompactCarousel, CompactDisclosure, CompactMore } from "@/components/compact"

/** A four-point sparkle, the same shape as the Bernard mark. */
const SPARKLE = "M12 1.5C12.95 8.1 15.9 11.05 22.5 12C15.9 12.95 12.95 15.9 12 22.5C11.05 15.9 8.1 12.95 1.5 12C8.1 11.05 11.05 8.1 12 1.5Z"

const titleOf = (slug: string) => work.find((study) => study.slug === slug)?.title ?? slug

export function About() {
  const { about } = profile
  return (
    <Section id="about" eyebrow={site.about.eyebrow} title={about.title} intro={about.subtitle} className="max-lg:bg-sub">
      <div className="grid gap-8 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
        <Reveal className="text-[clamp(15px,4.1vw,16px)] leading-relaxed text-ink-700 md:text-[15.5px] lg:text-[16.5px]">
          <CompactMore visible={1} variant="text" moreLabel="More about me" className="flex flex-col gap-4 md:gap-5">
            {about.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </CompactMore>
        </Reveal>
        <Reveal delay={100}>
          <dl className="panel divide-y divide-hair">
            {about.glance.map((item) => (
              <div key={item.label} className="px-4 py-3 sm:px-5 sm:py-3.5">
                <dt className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-500 lg:text-[11.5px]">{item.label}</dt>
                <dd className="mt-1 flex items-center gap-2 text-[clamp(14px,3.9vw,15px)] font-semibold text-ink lg:text-[14.5px]">
                  {item.logo && <Image src={item.logo} alt="" width={20} height={20} unoptimized className="h-5 w-5 flex-none" />}
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </Section>
  )
}

export function Achievements() {
  return (
    <Section id="achievements" eyebrow={site.achievements.eyebrow} title={site.achievements.title} intro={site.achievements.intro}>
      <CompactCarousel className="grid gap-px border border-hair bg-hair max-lg:border-0 max-lg:bg-transparent sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((achievement, index) => (
          <Reveal key={achievement.title} delay={(index % 3) * 60} className="bg-card max-md:w-[82%] md:max-lg:w-[44%] max-lg:flex-none max-lg:snap-start max-lg:border max-lg:border-hair">
            <Link href={`/work/${achievement.work}`} className="group relative flex h-full flex-col p-5 transition-colors md:p-6 hover:bg-page">
              <span className="pointer-events-none absolute right-5 top-5" aria-hidden>
                <svg viewBox="0 0 24 24" className="sparkle h-4 w-4 fill-blue" style={{ animationDelay: `${index * 0.4}s` }}><path d={SPARKLE} /></svg>
                <svg viewBox="0 0 24 24" className="sparkle absolute -right-1.5 -top-1.5 h-2 w-2 fill-blue" style={{ animationDelay: `${index * 0.4 + 1.6}s` }}><path d={SPARKLE} /></svg>
              </span>
              <div className="flex h-7 items-center gap-2">
                {achievement.logo ? (
                  <Image src={achievement.logo} alt={achievement.company} width={160} height={48} unoptimized={achievement.logo.endsWith(".svg")} sizes="120px" className="h-6 w-auto max-w-[120px] object-contain object-left" />
                ) : (
                  <Landmark className="h-6 w-6 text-blue" aria-hidden />
                )}
                {achievement.logoLabel && <span className="text-[17px] font-bold tracking-[-0.01em] text-ink">{achievement.logoLabel}</span>}
              </div>
              <p className="num mt-5 text-[clamp(28px,8.7vw,34px)] font-bold leading-none tracking-[-0.01em] text-blue-700 md:mt-6 lg:text-[28px] lg:text-ink">{achievement.value}</p>
              <p className="mt-3 text-[18px] lg:text-[15px] lg:min-h-[2lh] font-semibold leading-snug text-ink">{achievement.title}</p>
              <p className="mb-5 mt-2 text-[13.5px] leading-relaxed text-ink-500">{achievement.text}</p>
              <p className="mt-auto flex items-center justify-between border-t border-hair pt-3.5 text-[12px] font-bold uppercase tracking-[0.1em] text-blue-700">
                {achievement.company}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
              </p>
            </Link>
          </Reveal>
        ))}
      </CompactCarousel>

      <h3 className="mt-12 text-[24px] font-bold text-ink md:mt-14 md:text-[26px] lg:text-[20px]">{site.achievements.reviewsTitle}</h3>
      <p className="mt-1.5 text-[15px] text-ink-700">{`${reviews.length} ${site.achievements.reviewsIntro}`}</p>
      {/* Phones and tablets swipe through the reviews sideways; desktops get a grid. */}
      <div className="-mx-5 mt-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:-mx-8 md:mt-6 md:scroll-px-8 md:px-8 lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0 lg:pb-0">
        {reviews.map((review, index) => (
          <Reveal key={review.quote} delay={(index % 3) * 70} className="w-[85%] flex-none snap-start sm:w-[60%] md:w-[48%] lg:w-auto">
            <figure className="panel flex h-full flex-col p-5">
              <div className="flex gap-0.5" role="img" aria-label={`${review.rating} out of 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} className={i < review.rating ? "h-4 w-4 fill-blue text-blue" : "h-4 w-4 text-hair-strong"} aria-hidden />
                ))}
              </div>
              <blockquote className="mt-3 text-[17px] leading-relaxed text-ink lg:text-[15.5px]">&ldquo;{review.quote}&rdquo;</blockquote>
              {review.endorsements.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {review.endorsements.map((item) => <span key={item} className="border border-hair-strong bg-blue-50 px-2 py-0.5 text-[11.5px] font-semibold text-ink-700">{item}</span>)}
                </div>
              )}
              <figcaption className="mt-auto border-t border-hair pt-3 text-[12.5px] leading-snug text-ink-500">
                <span className="block font-semibold text-ink-700">{review.project}</span>
                {[review.country, review.period].filter(Boolean).join(" · ")}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
      {profile.links.upwork && (
        <div className="mt-6">
          <ButtonLink href={profilePaths.upwork} variant="secondary">
            {site.achievements.reviewsButton}
            <ArrowUpRight className="h-4 w-4" aria-hidden />
          </ButtonLink>
        </div>
      )}
    </Section>
  )
}

export function Experience() {
  return (
    <Section id="experience" eyebrow={site.experience.eyebrow} title={site.experience.title} intro={site.experience.intro} className="max-lg:bg-sub">
      {/* Phones and tablets: one row per role that opens and closes. Desktops: the timeline. */}
      <ol className="max-lg:border-t max-lg:border-hair lg:border-l-2 lg:border-hair">
        {experience.map((role, index) => (
          <li key={role.company} className="relative max-lg:border-b max-lg:border-hair lg:pb-10 lg:pl-8 lg:last:pb-0">
            <span className={`absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-card max-lg:hidden ${role.current ? "bg-blue" : "bg-ink-400"}`} aria-hidden />
            <Reveal>
              <CompactDisclosure
                defaultOpen={index === 0}
                summary={
                  <>
                    <span className="block text-[16px] font-bold leading-snug text-ink">{role.title}</span>
                    <span className="mt-0.5 block text-[14px] font-semibold text-ink-700">{role.company}</span>
                    <span className="num mt-0.5 block text-[13px] text-ink-500">{role.period}</span>
                  </>
                }
              >
              <div className="flex flex-wrap max-lg:hidden items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-[17px] font-bold leading-snug text-ink md:text-[19px]">
                  {role.title} <span className="font-semibold text-ink-500">at {role.company}</span>
                </h3>
                <p className="num text-[13.5px] font-semibold text-ink-500">{role.period}</p>
              </div>
              <ul className="space-y-1.5 text-[15px] leading-relaxed text-ink-700 lg:mt-3">
                {role.points.map((point) => (
                  <li key={point} className="flex gap-2.5">
                    <span className="mt-[9px] h-1.5 w-1.5 flex-none bg-blue" aria-hidden />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {role.tags.map((tag) => <Tag key={tag}>{tag}</Tag>)}
              </div>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px]">
                {role.work.map((slug) => (
                  <Link key={slug} href={`/work/${slug}`} className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline">
                    {titleOf(slug)}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                ))}
              </p>
              </CompactDisclosure>
            </Reveal>
          </li>
        ))}
      </ol>
      <div className="mt-10 grid gap-4 md:mt-12 md:grid-cols-2 md:gap-5">
        {alongside.map((item) => (
          <Reveal key={item.title}>
            <Link href={`/work/${item.work}`} className="panel block h-full p-5 hover:border-hair-strong">
              <p className="eyebrow">Alongside</p>
              <p className="mt-1.5 text-[17px] font-bold text-ink">{item.title}</p>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-700">{item.text}</p>
            </Link>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Skills() {
  return (
    <Section id="skills" eyebrow={site.skills.eyebrow} title={site.skills.title} intro={site.skills.intro}>
      <CompactMore visible={3} tabletVisible={4} moreLabel={`Show all ${skills.length} groups`} className="grid gap-px border border-hair bg-hair max-lg:gap-y-0 max-lg:border-x-0 max-lg:border-t-0 max-lg:bg-transparent md:grid-cols-2 md:max-lg:gap-x-8">
        {skills.map((group) => (
          <div key={group.group} className="bg-card p-4 max-lg:border-t max-lg:border-hair max-lg:bg-transparent max-lg:px-0 max-lg:py-5 lg:p-5 lg:odd:last:col-span-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink-500 lg:text-[13px] lg:tracking-[0.08em]">{group.group}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {group.items.map((item) => <Tag key={item}>{item}</Tag>)}
            </div>
          </div>
        ))}
      </CompactMore>
      <h3 className="mt-12 text-[24px] font-bold text-ink md:mt-14 md:text-[26px] lg:text-[21px]">How I work</h3>
      <div className="mt-5 grid gap-4 max-lg:gap-y-0 max-lg:border-b max-lg:border-hair md:grid-cols-2 md:max-lg:gap-x-8 lg:grid-cols-4 lg:gap-5">
        {principles.map((principle, index) => (
          <Reveal key={principle.title} delay={index * 80}>
            <div className="h-full border-t-2 border-ink bg-card p-5 max-lg:grid max-lg:grid-cols-[36px_minmax(0,1fr)] max-lg:border-t max-lg:border-hair max-lg:bg-transparent max-lg:px-0 max-lg:py-4">
              <p className="num text-[13px] font-bold text-blue-700 lg:text-[12px]">0{index + 1}</p>
              <div>
                <p className="text-[16px] font-bold text-ink lg:mt-1.5">{principle.title}</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-700 lg:mt-2">{principle.text}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  )
}

export function Contact() {
  const { contact } = site
  const arrowList = (items: string[]) => (
    <ul className="mt-3 space-y-2.5 max-lg:hidden">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2.5 text-[15px] text-ink-700">
          <ArrowRight className="h-4 w-4 flex-none text-blue" aria-hidden />
          {item}
        </li>
      ))}
    </ul>
  )

  return (
    <Section id="contact" eyebrow={contact.eyebrow} title={contact.title} intro={contact.intro} phoneDark className="max-lg:border-0 max-lg:bg-[#14181d] max-md:py-11">
      <div className="grid gap-6 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] md:max-lg:gap-12 lg:grid-cols-[minmax(0,1fr)_400px]">
        <Reveal className="panel border-t-2 border-t-blue p-5 max-lg:border-0 max-lg:bg-transparent max-lg:p-0 lg:p-8">
          {contact.availability && (
            <p className="mb-5 inline-flex items-center gap-2 border border-blue bg-blue-50 max-lg:hidden px-3 py-1.5 text-[13px] font-semibold text-ink">
              <span className="h-2 w-2 flex-none rounded-full bg-blue" aria-hidden />
              {contact.availability}
            </p>
          )}
          <h3 className="flex items-center gap-2.5 text-[19px] font-bold text-ink max-lg:hidden md:text-[21px]">
            <MessageSquare className="h-5 w-5 text-blue" aria-hidden />
            {contact.messageTitle}
          </h3>
          <p className="mt-2 text-[15px] text-ink-700 max-lg:hidden">{contact.messageIntro}</p>
          {contact.reassurance.length > 0 && (
            <ul className="mt-4 space-y-2 max-lg:mt-0">
              {contact.reassurance.map((line) => (
                <li key={line} className="flex items-start gap-2.5 text-[14.5px] leading-relaxed text-ink-700 max-lg:text-[#c3c9d0]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-blue max-lg:text-[#7cc0e6]" aria-hidden />
                  {line}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-6 text-[14px] font-bold text-ink max-lg:hidden">{contact.helpTitle}</p>
          {arrowList(contact.helpWith)}
          <div className="mt-6 border-t border-hair pt-6 max-lg:border-[#2b323a] md:mt-7 md:pt-7">
            <ContactForm />
          </div>
        </Reveal>
        <div className="grid gap-6 lg:content-start">
          <Reveal delay={80} className="panel border-t-2 border-t-ink p-5 max-md:mt-4 max-lg:border-0 max-lg:bg-transparent max-lg:p-0 lg:p-6">
            <h3 className="text-[19px] font-bold text-ink max-lg:text-[12px] max-lg:uppercase max-lg:tracking-[0.14em] max-lg:text-[#8d949d]">{contact.touchTitle}</h3>
            {/* Email keeps its address so people can read or copy it. Profiles are icons only. */}
            <a href={`mailto:${profile.email}`} title={`Email ${profile.name}`} className="mt-4 flex items-center gap-3 text-[15px] font-medium text-ink hover:text-blue-700 max-lg:mt-3 max-lg:h-[52px] max-lg:border-y max-lg:border-[#2b323a] max-lg:text-white">
              <Mail className="h-[18px] w-[18px] flex-none text-blue max-lg:text-[#7cc0e6]" aria-hidden />
              <span className="truncate">{profile.email}</span>
              <ArrowRight className="ml-auto h-4 w-4 flex-none text-[#7cc0e6] lg:hidden" aria-hidden />
            </a>
            <SocialLinks className="mt-4 max-lg:mt-5" linkClassName="max-lg:border-[#2b323a] max-lg:bg-transparent max-lg:text-[#c3c9d0] max-lg:hover:border-[#7cc0e6] max-lg:hover:bg-[#7cc0e6] max-lg:hover:text-[#14181d]" />
          </Reveal>
          <Reveal delay={140} className="panel border-t-2 border-t-ink p-5 max-lg:hidden lg:p-6">
            <h3 className="flex items-center gap-2.5 text-[19px] font-bold text-ink">
              <Handshake className="h-5 w-5 text-blue" aria-hidden />
              {contact.opportunitiesTitle}
            </h3>
            {arrowList(contact.opportunities)}
          </Reveal>
        </div>
      </div>
    </Section>
  )
}

export function SiteFooter() {
  return (
    <footer className="border-t border-hair bg-card max-lg:border-0 max-lg:bg-[#0e1114]">
      <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-4 px-5 py-6 text-[13px] text-ink-500 max-lg:text-[#8d949d] md:px-8">
        <div className="flex items-center gap-3 md:gap-4">
          <BrandMark className="h-7 w-7 flex-none" />
          <Signature className="h-9 w-auto max-lg:hidden" />
          <p>© {new Date().getFullYear()} {profile.fullName}</p>
        </div>
        <div className="flex items-center gap-4">
          <SocialLinks className="max-lg:hidden" />
          <a href="#" aria-label="Back to top" title="Back to top" className="flex h-10 w-10 items-center justify-center border border-[#3a424c] text-white hover:border-blue hover:bg-blue lg:border-hair lg:bg-card lg:text-ink-700 lg:hover:text-white">
            <ArrowUp className="h-[18px] w-[18px]" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  )
}
