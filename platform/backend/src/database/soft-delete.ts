import { and, isNull, not, type SQL } from "drizzle-orm";
import type { PgTable, PgUpdateSetSource } from "drizzle-orm/pg-core";
import type db from "@/database";
import type { Transaction } from "@/database";
import type { SoftDeletableTable } from "@/database/schemas/_soft-delete";

type Executor = typeof db | Transaction;
type SoftDeletablePgTable = PgTable & SoftDeletableTable;

export async function softDelete<TTable extends SoftDeletablePgTable>(
  executor: Executor,
  table: TTable,
  where: SQL | undefined,
): Promise<number> {
  if (!where) throw new Error("softDelete requires a where clause");

  const rows = await executor
    .update(table)
    .set({ deletedAt: new Date() } as PgUpdateSetSource<TTable>)
    .where(and(where, isNull(table.deletedAt)))
    .returning({ deletedAt: table.deletedAt });

  return rows.length;
}

export async function restore<TTable extends SoftDeletablePgTable>(
  executor: Executor,
  table: TTable,
  where: SQL | undefined,
): Promise<number> {
  if (!where) throw new Error("restore requires a where clause");

  const rows = await executor
    .update(table)
    .set({ deletedAt: null } as PgUpdateSetSource<TTable>)
    .where(and(where, not(isNull(table.deletedAt))))
    .returning({ deletedAt: table.deletedAt });

  return rows.length;
}

export async function hardDelete<TTable extends PgTable>(
  executor: Executor,
  table: TTable,
  where: SQL | undefined,
): Promise<number> {
  if (!where) throw new Error("hardDelete requires a where clause");

  const rows = await executor.delete(table).where(where).returning();
  return rows.length;
}
