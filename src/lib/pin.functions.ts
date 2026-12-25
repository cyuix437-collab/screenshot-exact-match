import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { verifyPin } from "./pin.server";

export const checkPin = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ pin: z.string().regex(/^\d{3}$/) }).parse(d))
  .handler(async ({ data }) => ({ ok: await verifyPin(data.pin) }));
