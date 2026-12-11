import data from "./data/profile.json"

/** Who Hafiz is, how to reach him, the companies he has built for and his story. Edited in the portal (/admin). */
export interface Profile {
  name: string
  fullName: string
  titles: string[]
  headline: string
  intro: string
  email: string
  siteUrl: string
  photo: string
  links: {
    linkedin: { label: string; href: string }
    github: { label: string; href: string }
    /** The public Upwork profile, where the client reviews are verified. */
    upwork: string | null
    /** The X (Twitter) profile. */
    x?: string | null
  }
  /** The roles on the name card under the photo. */
  roles: { label: string }[]
  /** Logos in the "Built for" strip. `ratio` is the trimmed logo's width / height, used to give every logo the same visual area. */
  companies: { name: string; logo: string; ratio: number }[]
  vision: { key: string; tab: string; title: string; paragraphs: string[]; logo?: string }[]
  about: {
    title: string
    /** Optional line under the About heading. */
    subtitle?: string
    paragraphs: string[]
    glance: { label: string; value: string; logo?: string }[]
  }
}

export const profile = data as Profile

/**
 * The site's own short addresses for each profile (/github and so on).
 * next.config.mjs redirects them to the real profile, so a changed username
 * only needs a new link in the portal. Structured data keeps the real URLs.
 */
export const profilePaths = { linkedin: "/linkedin", github: "/github", upwork: "/upwork", x: "/x" } as const
