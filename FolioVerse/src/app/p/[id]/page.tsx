import { Portfolio } from "../../scene";
import { db } from "@/db";
import { portfolios } from "@/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { z } from "zod";
export default async function Published({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const [row] = await db
    .select({ data: portfolios.data })
    .from(portfolios)
    .where(eq(portfolios.id, id));
  if (!row) notFound();
  return <Portfolio data={row.data} />;
}
