/**
 * Hafiz Talha's mark: an H whose crossbar is also the bar of a T, the T in
 * brand blue. "solid" sits on a near-black square (favicon, avatars); "ink"
 * and "white" have no background, for light and dark surfaces.
 * Same drawing as public/brand/hafiz-talha-mark*.svg and app/icon.svg.
 */
const LETTERS = "M12 12h8v40h-8Z M44 12h8v40h-8Z M20 18h24v8H20Z"

export function BrandMark({ variant = "solid", className, title }: { variant?: "solid" | "ink" | "white"; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {variant === "solid" && <rect width="64" height="64" fill="#16191d" />}
      <path fill={variant === "ink" ? "#16191d" : "#ffffff"} d={LETTERS} />
      <rect x="28" y="26" width="8" height="26" fill="#3493cb" />
    </svg>
  )
}
