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

import m1 from "@/assets/photos/memory-232159.jpg.asset.json";
import m2 from "@/assets/photos/memory-232206.jpg.asset.json";
import m3 from "@/assets/photos/memory-232214.jpg.asset.json";
import m4 from "@/assets/photos/memory-232312.jpg.asset.json";
import m5 from "@/assets/photos/memory-232319.jpg.asset.json";
import m6 from "@/assets/photos/memory-232409.jpg.asset.json";
import m7 from "@/assets/photos/memory-232415.jpg.asset.json";
import m8 from "@/assets/photos/memory-232443.jpg.asset.json";
import home1 from "@/assets/scenes/home1.jpg.asset.json";
import home2 from "@/assets/scenes/home2.jpg.asset.json";
import home3 from "@/assets/scenes/home3.jpg.asset.json";
import home4 from "@/assets/scenes/home4.jpg.asset.json";
import home5 from "@/assets/scenes/home5.jpg.asset.json";
import home6 from "@/assets/scenes/home6.jpg.asset.json";

export type House = {
  id: number;
  image: string;
  /** centre, as a percentage of the village picture's width */
  x: number;
  /** where the doorstep sits, as a percentage of the picture's height */
  bottom: number;
  /** width, as a percentage of the picture's width */
  width: number;
  /** the room inside, matching the house outside */
  interior: string;
  /** centre of the room's bare wall, as a percentage of the interior picture's width */
  wall: number;
  /** this house's own photos: none, or two to three, never shared with another house */
  photos: string[];
};

export const houses: House[] = [
  { id: 1, image: house1.url, x: 33, bottom: 45, width: 27, interior: home1.url, wall: 57, photos: [notebook.url, winter.url, m1.url] },
  { id: 2, image: house2.url, x: 68, bottom: 47.5, width: 29, interior: home2.url, wall: 41.5, photos: [m2.url, m3.url, m4.url] },
  { id: 3, image: house3.url, x: 30, bottom: 65, width: 33, interior: home3.url, wall: 58, photos: [neverLeave.url, wakeMeUp.url, everAfter.url] },
  { id: 4, image: house4.url, x: 71, bottom: 68, width: 35, interior: home4.url, wall: 43, photos: [saranghae.url, biscuit.url, m5.url] },
  { id: 5, image: house5.url, x: 31, bottom: 87, width: 39, interior: home5.url, wall: 55, photos: [m6.url, m7.url, m8.url] },
  { id: 6, image: house6.url, x: 70, bottom: 89, width: 40, interior: home6.url, wall: 55, photos: [loveYouMore.url, game.url] },
];
