// One colour per crop category, shared by the user dashboard's spending
// donut and most-bought list so a category reads the same in both.
//
// Chosen for maximum separation between neighbouring slices while staying
// harmonious with the site: three exact brand tokens (gold, green, orange)
// plus a warm brown that sits naturally on cream, a clear blue and a
// violet — the brown/yellow/blue/purple family the design mock uses, only
// clearer than dark greens sitting next to each other.
export const CATEGORY_COLORS: Record<string, string> = {
  "Rice & Grain": "#8f5a30",
  Fruit: "var(--color-brand-gold)",
  Fish: "#3d8bc9",
  "Honey & Dairy": "#7c62c8",
  Vegetable: "var(--color-brand-green)",
  Spice: "var(--color-brand-orange)",
}

export const DEFAULT_CATEGORY_COLOR = "#8f5a30"

export function categoryColor(category?: string): string {
  return (category && CATEGORY_COLORS[category]) || DEFAULT_CATEGORY_COLOR
}
