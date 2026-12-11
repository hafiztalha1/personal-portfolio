import data from "./data/site.json"

/** Section headings, intros, button labels and SEO text. Edited in the portal (/admin). */
export interface SiteText {
  seo: { title: string; description: string; keywords: string[] }
  hero: { contactButton: string; workButton: string; builtForLabel: string }
  about: { eyebrow: string }
  vision: { eyebrow: string; title: string }
  achievements: { eyebrow: string; title: string; intro: string; reviewsTitle: string; reviewsIntro: string; reviewsButton: string }
  collaborations: { eyebrow: string; title: string; intro: string }
  experience: { eyebrow: string; title: string; intro: string }
  skills: { eyebrow: string; title: string; intro: string }
  contact: {
    eyebrow: string
    title: string
    intro: string
    /** A short line with a blue dot: what you are open to right now. */
    availability?: string
    messageTitle: string
    messageIntro: string
    /** Short lines that take away hesitation, shown above the form. */
    reassurance: string[]
    privacyNote: string
    helpTitle: string
    helpWith: string[]
    touchTitle: string
    opportunitiesTitle: string
    opportunities: string[]
  }
  /** The invitation at the end of a case study without its own. */
  caseStudy: { ctaTitle: string; ctaText: string; ctaButton: string }
}

export const site = data as SiteText
