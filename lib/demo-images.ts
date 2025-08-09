export type DemoItem = {
  src: string
  name?: string
  type: string
}

// Demo seed data (API will replace this later)
export const demoItems: DemoItem[] = [
  { src: "/placeholder.svg?height=900&width=1400", name: "Factory smoke", type: "air" },
  { src: "/placeholder.svg?height=900&width=1400", name: "Oil slick", type: "water" },
  { src: "/placeholder.svg?height=900&width=1400", name: "River waste", type: "water" },
  { src: "/placeholder.svg?height=900&width=1400", name: "Landfill", type: "solid" },
  { src: "/placeholder.svg?height=900&width=1400", name: "Open burning", type: "air" },
  { src: "/placeholder.svg?height=900&width=1400", name: "Sewage outflow", type: "water" },
  { src: "/placeholder.svg?height=900&width=1400", name: "Illegal dump", type: "solid" },
  { src: "/placeholder.svg?height=900&width=1400", name: "Urban smog", type: "air" },
]

// Back-compat: array of URLs (not used by the new reviewer but safe to export)
export const demoImages = demoItems.map((d) => d.src)
