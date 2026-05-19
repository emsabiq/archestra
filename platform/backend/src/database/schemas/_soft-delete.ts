import { isNull } from "drizzle-orm";
import { type AnyPgColumn, timestamp } from "drizzle-orm/pg-core";

export const softDeleteColumns = {
  deletedAt: timestamp("deleted_at", { mode: "date" }),
};

export type SoftDeletableTable = {
  deletedAt: AnyPgColumn;
};

export function notDeleted(table: SoftDeletableTable) {
  return isNull(table.deletedAt);
}
