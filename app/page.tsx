import { Suspense } from "react"
import { SiteHeader } from "@/components/site-header"
import { Hero } from "@/components/hero"
import { WorkGrid } from "@/components/work-grid"
import { About, Achievements, Contact, Experience, SiteFooter, Skills } from "@/components/sections"
import { Section } from "@/components/ui"
import { VisionTabs } from "@/components/vision"
import { BackToTopButton, PhoneContactBar } from "@/components/compact"
import { work } from "@/content/work"
import { site } from "@/content/site"

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <Section id="vision" eyebrow={site.vision.eyebrow} title={site.vision.title} className="max-lg:border-t-0 max-lg:bg-sub">
          <VisionTabs />
        </Section>
        <Achievements />
        <section id="work" className="border-y border-hair bg-card py-10 sm:py-16 md:py-20 lg:py-24">
          <div className="mx-auto max-w-[1160px] px-5 md:px-8">
            <div className="mb-8 max-w-[760px] md:mb-10">
              <p className="text-[11.5px] font-bold uppercase tracking-[0.14em] text-blue-700">{site.collaborations.eyebrow}</p>
              <h2 className="mt-2 text-[clamp(24px,7.2vw,28px)] font-bold leading-tight tracking-[-0.01em] text-ink sm:text-[30px] md:text-[32px] lg:text-[34px]">{site.collaborations.title}</h2>
              <p className="mt-3 text-[15.5px] leading-relaxed text-ink-700 md:text-[15px] lg:text-[16px]">{site.collaborations.intro}</p>
            </div>
            {/* The filters read the address, so the grid renders on the client. */}
            <Suspense fallback={null}>
              <WorkGrid studies={work} />
            </Suspense>
          </div>
        </section>
        <Experience />
        <Skills />
        <Contact />
      </main>
      <SiteFooter />
      <PhoneContactBar />
      <BackToTopButton />
    </>
  )
}
