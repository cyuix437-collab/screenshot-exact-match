import { describe, expect, it } from "vitest";

import { houses } from "@/lib/houses";
import { letters } from "@/lib/letters";
import { verifyPin } from "@/lib/pin.server";

describe("entrance PIN", () => {
  it("opens with 520 and nothing else", async () => {
    expect(await verifyPin("520")).toBe(true);
    expect(await verifyPin("521")).toBe(false);
    expect(await verifyPin("025")).toBe(false);
  });
});

describe("village houses", () => {
  it("has six houses", () => {
    expect(houses).toHaveLength(6);
  });

  it("never shows the same photo in two houses", () => {
    const all = houses.flatMap((h) => h.photos);
    expect(new Set(all).size).toBe(all.length);
  });

  it("gives every house either a snowy placeholder or 2-3 photos of its own", () => {
    for (const h of houses) {
      expect([0, 2, 3]).toContain(h.photos.length);
    }
  });
});

describe("present letters", () => {
  it("keeps the three present letters different from each other", () => {
    const bodies = [letters.missMe, letters.reassurance, letters.future].map((l) => l.paragraphs.join("\n"));
    expect(new Set(bodies).size).toBe(3);
    expect(letters.future.heading).toBe("to my future, my baby ♡");
  });
});
