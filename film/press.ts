/** Where an island can be pressed above its name. One job: who presses the name of one library never comes to another. */

/** A name in the window: the middle of its top side, and how wide and high it is. */
export interface Label { readonly x: number; readonly y: number; readonly wide: number; readonly tall: number }
/** How far the area goes up from the name, and how much of its width it leaves free at each side. In pixels. */
export interface Area { readonly up: number; readonly side: number }

/** As high as an island is drawn above its name. */
const ISLAND = 74;
/** Up to the next name that stands above it. Where the names stand close together the area is narrower, and so it comes further up. */
export function areaOf(label: Label, all: readonly Label[]): Area {
  const [full, narrow] = [0, 0.25].map((free) => {
    const half = label.wide * (0.5 - free) + 2;
    const above = all.filter(({ x, y, wide }) => y < label.y && Math.abs(x - label.x) < wide / 2 + half);
    return { up: Math.max(0, Math.min(ISLAND, ...above.map(({ y, tall }) => label.y - y - tall - 1))), side: label.wide * free };
  }) as [Area, Area];
  return full.up > ISLAND / 2 || full.up === narrow.up ? full : narrow;
}
