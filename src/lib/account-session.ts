import { cookies } from "next/headers";
import type { Account } from "@/lib/market";
import { getAccount } from "@/lib/store";

export const ACCOUNT_COOKIE = "gm_account";

export async function activeAccount(): Promise<Account | null> {
  const id = cookies().get(ACCOUNT_COOKIE)?.value ?? "";
  if (!id) return null;
  return getAccount(id);
}
