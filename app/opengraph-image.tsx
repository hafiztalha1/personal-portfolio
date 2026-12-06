import { ImageResponse } from "next/og"
import { readFileSync } from "node:fs"
import { join } from "node:path"
import { profile } from "@/content/profile"

export const alt = `${profile.name}, ${profile.titles.join(" and ")}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

/**
 * The link preview: the HT mark, large and centred on white. The name and
 * description show in the card's text under the image, so the image is the
 * brand alone. Centred, it survives every crop (wide cards and square thumbnails).
 */
export default function OpengraphImage() {
  const mark = `data:image/svg+xml;base64,${readFileSync(join(process.cwd(), "public/brand/hafiz-talha-mark-ink.svg")).toString("base64")}`

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#ffffff" }}>
        <img src={mark} width={600} height={600} alt="" />
      </div>
    ),
    size,
  )
}
