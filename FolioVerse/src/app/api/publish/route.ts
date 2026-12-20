import { db } from "@/db";
import { portfolios as table } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { basic, schema, themes } from "@/app/model";
import { z } from "zod";
export async function POST(req: Request) {
  const fail = (error: string) => Response.json({ error }, { status: 400 });
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 3900000
  )
    return fail("Use fewer or smaller images (3.9 MB total).");
  const jar = await cookies();
  const token = jar.get("studio")?.value;
  const owner = z.uuid().safeParse(token).success
    ? token!
    : crypto.randomUUID();
  const body = await req.json().catch(() => null);
  if (body?.remove === true && Number.isInteger(body.theme)) {
    const rows = await db
      .delete(table)
      .where(and(eq(table.owner, owner), eq(table.theme, body.theme)))
      .returning({ id: table.id });
    return rows.length
      ? Response.json({ removed: true })
      : fail("No publication found in this browser.");
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success)
    return fail(
      "Check " +
        parsed.error.issues[0].path.join(" · ") +
        ". Use full links starting with https://.",
    );
  const data = parsed.data,
    theme = data.theme;
  if (![themes[theme].color, ...basic].includes(data.color))
    return fail("Choose a free color before publishing.");
  const [result] = await db
    .insert(table)
    .values({ owner, theme, data })
    .onConflictDoUpdate({ target: [table.owner, table.theme], set: { data } })
    .returning({ id: table.id });
  jar.set("studio", owner, {
    httpOnly: true,
    sameSite: "lax",
    secure: req.headers.get("x-forwarded-proto") === "https",
    maxAge: 31536000,
    path: "/",
  });
  return Response.json(result);
}
