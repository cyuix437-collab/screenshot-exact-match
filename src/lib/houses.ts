import house1 from "@/assets/scenes/house1.webp.asset.json";
import house2 from "@/assets/scenes/house2.webp.asset.json";
import house3 from "@/assets/scenes/house3.webp.asset.json";
import house4 from "@/assets/scenes/house4.webp.asset.json";
import house5 from "@/assets/scenes/house5.webp.asset.json";
import house6 from "@/assets/scenes/house6.webp.asset.json";
import notebook from "@/assets/photos/memory-30408.jpg.asset.json";
import neverLeave from "@/assets/photos/memory-30399.jpg.asset.json";
import wakeMeUp from "@/assets/photos/memory-30411.jpg.asset.json";
import saranghae from "@/assets/photos/memory-30405.jpg.asset.json";
import biscuit from "@/assets/photos/memory-30396.jpg.asset.json";
import loveYouMore from "@/assets/photos/memory-30377.jpg.asset.json";
import winter from "@/assets/photos/memory-30380.jpg.asset.json";
import game from "@/assets/photos/memory-30392.jpg.asset.json";
import everAfter from "@/assets/photos/memory-30402.jpg.asset.json";

export type House = {
  id: number;
  image: string;
  /** centre, as a percentage of the village picture's width */
  x: number;
  /** where the doorstep sits, as a percentage of the picture's height */
  bottom: number;
  /** width, as a percentage of the picture's width */
  width: number;
  /** colour of the little world inside */
  world: string;
  /** this house's own photos: none, or two to three, never shared with another house */
  photos: string[];
};

export const houses: House[] = [
  { id: 1, image: house1.url, x: 33, bottom: 45, width: 27, world: "var(--crimson)", photos: [notebook.url, winter.url] },
  { id: 2, image: house2.url, x: 68, bottom: 47.5, width: 29, world: "oklch(0.5 0.1 60)", photos: [] },
  { id: 3, image: house3.url, x: 30, bottom: 65, width: 33, world: "oklch(0.36 0.1 262)", photos: [neverLeave.url, wakeMeUp.url, everAfter.url] },
  { id: 4, image: house4.url, x: 71, bottom: 68, width: 35, world: "oklch(0.42 0.03 120)", photos: [saranghae.url, biscuit.url] },
  { id: 5, image: house5.url, x: 31, bottom: 87, width: 39, world: "var(--evergreen)", photos: [] },
  { id: 6, image: house6.url, x: 70, bottom: 89, width: 40, world: "oklch(0.55 0.08 80)", photos: [loveYouMore.url, game.url] },
];
