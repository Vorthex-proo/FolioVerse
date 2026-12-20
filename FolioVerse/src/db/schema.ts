import { pgTable, uuid, jsonb, integer, unique } from "drizzle-orm/pg-core";
import type { Data } from "@/app/model";
export const portfolios = pgTable(
  "portfolios",
  {
    id: uuid().defaultRandom().primaryKey(),
    owner: uuid().notNull(),
    theme: integer().notNull(),
    data: jsonb().$type<Data>().notNull(),
  },
  (t) => [unique().on(t.owner, t.theme)],
);
