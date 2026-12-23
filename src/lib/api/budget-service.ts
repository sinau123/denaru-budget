import { callRpc } from "./rpc-client";
import type {
  Account,
  AccountType,
  BudgetMember,
  BudgetSharing,
  Category,
  CategoryType,
  DailyTotal,
  Dashboard,
  Profile,
  TelegramLinkToken,
  TelegramStatus,
  Transaction,
  TransactionCursor,
  TransactionFilters,
  TransactionInput,
  TransactionRow,
  UserNotification,
} from "./api-types";

export const PAGE_SIZE = 50;
export const EXPORT_PAGE_SIZE = 1000;

// Profile -------------------------------------------------------------------

export async function loadProfile(): Promise<Profile> {
  const existing = await callRpc<Profile | null>("get_profile");
  if (existing) return existing;
  return callRpc<Profile>("bootstrap_user", { p_display_name: null });
}

export function bootstrapUser(displayName?: string) {
  return callRpc<Profile>("bootstrap_user", { p_display_name: displayName ?? null });
}

export function updateProfile(displayName: string) {
  return callRpc<Profile>("update_profile", { p_display_name: displayName });
}

// Budget sharing -----------------------------------------------------------

export function getBudgetSharing() {
  return callRpc<BudgetSharing>("get_budget_sharing");
}

export function inviteBudgetMember(id: string, email: string) {
  return callRpc<BudgetMember>("invite_budget_member", { p_id: id, p_email: email });
}

export function respondBudgetInvite(id: string, accept: boolean) {
  return callRpc<BudgetSharing>("respond_budget_invite", { p_id: id, p_accept: accept });
}

/** The owner removes a member or cancels an invite; a member leaves. */
export function removeBudgetMember(id: string) {
  return callRpc<BudgetSharing>("remove_budget_member", { p_id: id });
}

/** Null switches back to the user's own budget. */
export function setActiveBudget(ownerId: string | null) {
  return callRpc<Profile>("set_active_budget", { p_owner_id: ownerId });
}

// Telegram ------------------------------------------------------------------

export function getTelegramStatus() {
  return callRpc<TelegramStatus>("telegram_get_status");
}

/** Starts pairing; the code goes into the bot's deep link. Valid five minutes. */
export function createTelegramLinkToken() {
  return callRpc<TelegramLinkToken>("telegram_create_link_token");
}

export function confirmTelegramLink(tokenId: string) {
  return callRpc<TelegramStatus>("telegram_confirm_link", { p_token_id: tokenId });
}

export function rejectTelegramLink(tokenId: string) {
  return callRpc<TelegramStatus>("telegram_reject_link", { p_token_id: tokenId });
}

export function setTelegramDefaultAccount(accountId: string | null) {
  return callRpc<TelegramStatus>("telegram_set_default_account", { p_account_id: accountId });
}

/** Budget the chat records into; null means the user's own. Clears the default wallet when it changes. */
export function setTelegramBudget(ownerId: string | null) {
  return callRpc<TelegramStatus>("telegram_set_budget", { p_owner_id: ownerId });
}

export function unlinkTelegram() {
  return callRpc<TelegramStatus>("telegram_unlink");
}

// Accounts ------------------------------------------------------------------

export function getAccounts() {
  return callRpc<Account[]>("get_accounts");
}

export type AccountInput = {
  id: string;
  name: string;
  type: AccountType;
  opening_balance_rupiah: string;
  opened_on: string;
};

export function createAccount(input: AccountInput) {
  return callRpc<Account>("create_account", {
    p_id: input.id,
    p_name: input.name,
    p_type: input.type,
    p_opening_balance_rupiah: input.opening_balance_rupiah,
    p_opened_on: input.opened_on,
  });
}

export function updateAccount(input: AccountInput) {
  return callRpc<Account>("update_account", {
    p_id: input.id,
    p_name: input.name,
    p_type: input.type,
    p_opening_balance_rupiah: input.opening_balance_rupiah,
    p_opened_on: input.opened_on,
  });
}

export function setAccountArchived(id: string, archived: boolean) {
  return callRpc<Account>("set_account_archived", { p_id: id, p_archived: archived });
}

export function deleteAccount(id: string) {
  return callRpc<null>("delete_account", { p_id: id });
}

// Categories ----------------------------------------------------------------

export function listCategories() {
  return callRpc<Category[]>("list_categories");
}

export function createCategory(id: string, name: string, type: CategoryType, parentId: string | null = null) {
  return callRpc<Category>("create_category", { p_id: id, p_name: name, p_type: type, p_parent_id: parentId });
}

export function updateCategory(id: string, name: string, parentId: string | null) {
  return callRpc<Category>("update_category", { p_id: id, p_name: name, p_parent_id: parentId });
}

export function setCategoryArchived(id: string, archived: boolean) {
  return callRpc<Category>("set_category_archived", { p_id: id, p_archived: archived });
}

// Transactions --------------------------------------------------------------

export function createTransaction(id: string, input: TransactionInput) {
  return callRpc<Transaction>("create_transaction", {
    p_id: id,
    p_type: input.type,
    p_amount_rupiah: input.amount_rupiah,
    p_account_id: input.account_id,
    p_occurred_on: input.occurred_on,
    p_to_account_id: input.to_account_id,
    p_category_id: input.category_id,
    p_note: input.note,
  });
}

export function getTransaction(id: string) {
  return callRpc<Transaction | null>("get_transaction", { p_id: id });
}

export function updateTransaction(id: string, expectedVersion: number, input: TransactionInput) {
  return callRpc<Transaction>("update_transaction", {
    p_id: id,
    p_expected_version: expectedVersion,
    p_amount_rupiah: input.amount_rupiah,
    p_account_id: input.account_id,
    p_occurred_on: input.occurred_on,
    p_to_account_id: input.to_account_id,
    p_category_id: input.category_id,
    p_note: input.note,
  });
}

export function deleteTransaction(id: string, expectedVersion: number) {
  return callRpc<Transaction>("delete_transaction", { p_id: id, p_expected_version: expectedVersion });
}

function filterArgs(filters: TransactionFilters, cursor: TransactionCursor | null) {
  return {
    p_from: filters.from ?? null,
    p_to: filters.to ?? null,
    p_type: filters.type ?? null,
    p_account_id: filters.accountId ?? null,
    p_category_id: filters.categoryId ?? null,
    p_search: filters.search?.trim() || null,
    p_cursor_occurred_on: cursor?.occurred_on ?? null,
    p_cursor_created_at: cursor?.created_at ?? null,
    p_cursor_id: cursor?.id ?? null,
  };
}

export function listTransactions(filters: TransactionFilters, cursor: TransactionCursor | null) {
  return callRpc<TransactionRow[]>("list_transactions", { ...filterArgs(filters, cursor), p_limit: PAGE_SIZE });
}

export function exportTransactionsPage(filters: TransactionFilters, cursor: TransactionCursor | null) {
  return callRpc<TransactionRow[]>("export_transactions", { ...filterArgs(filters, cursor), p_limit: EXPORT_PAGE_SIZE });
}

export function getDailyTotals(filters: TransactionFilters) {
  return callRpc<DailyTotal[]>("get_daily_totals", {
    p_from: filters.from ?? null,
    p_to: filters.to ?? null,
    p_type: filters.type ?? null,
    p_account_id: filters.accountId ?? null,
    p_category_id: filters.categoryId ?? null,
    p_search: filters.search?.trim() || null,
  });
}

export function cursorOf(row: TransactionRow): TransactionCursor {
  return { occurred_on: row.occurred_on, created_at: row.created_at, id: row.id };
}

// Dashboard -----------------------------------------------------------------

export function getDashboard(from: string, to: string) {
  return callRpc<Dashboard>("get_dashboard", { p_from: from, p_to: to });
}


export function getNotifiedUsersAfterCreateTransaction(creatorId?: string) {
  return callRpc<UserNotification[]>(
    "get_budget_notification_installations",
    creatorId ? { p_creator_id: creatorId } : {},
    true
  );
}

export function registerDeviceID(fcmToken: string) {
  return callRpc<UserNotification[]>("register_push_installation", {
    p_fid: fcmToken,
    p_user_agent: navigator.userAgent,
  });
}