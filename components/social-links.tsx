import type { ComponentType } from "react"
import { Briefcase, Github, Linkedin } from "lucide-react"
import { profile, profilePaths } from "@/content/profile"
import { cn } from "@/lib/utils"

/** The X logo. Lucide only has the old Twitter bird. */
export function XLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.18h1.7L7.4 4.73H5.58l11.09 14.45Z" />
    </svg>
  )
}

const socials: { name: string; href: string; icon: ComponentType<{ className?: string }> }[] = [
  { name: "LinkedIn", href: profilePaths.linkedin, icon: Linkedin },
  { name: "GitHub", href: profilePaths.github, icon: Github },
  ...(profile.links.upwork ? [{ name: "Upwork", href: profilePaths.upwork, icon: Briefcase }] : []),
  ...(profile.links.x ? [{ name: "X", href: profilePaths.x, icon: XLogo }] : []),
]

/** Square icon links to every public profile; used in the hero, the contact section and the footer. */
export function SocialLinks({ className, linkClassName }: { className?: string; linkClassName?: string }) {
  return (
    <ul className={cn("flex items-center gap-2", className)}>
      {socials.map((social) => (
        <li key={social.name}>
          <a
            href={social.href}
            target="_blank"
            rel="noreferrer"
            aria-label={`${profile.name} on ${social.name}`}
            title={`${profile.name} on ${social.name}`}
            className={cn("flex h-10 w-10 items-center justify-center border border-hair bg-card text-ink-700 transition-colors hover:border-blue hover:bg-blue hover:text-white", linkClassName)}
          >
            <social.icon className="h-[18px] w-[18px]" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  )
}

