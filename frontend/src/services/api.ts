
const API_BASE_URL = "https://expensecalc-backend-xeav.onrender.com";

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  age?: number | null;
  gender?: string | null;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface ProfileUpdateData {
  age?: number | null;
  gender?: string | null;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface GroupCreateData {
  name: string;
  description?: string | null;
  category: "Trip" | "Roommates" | "Dinner & Parties" | "Project" | "Family" | "Event" | "Other";
  cover_image_url?: string | null;
  currency: "INR" | "USD" | "EUR" | "GBP";
  banner_color?: string | null;
}

export interface GroupParticipant {
  id: string;
  user_id: string | null;
  guest_name: string | null;
  member_type: "registered" | "guest";
  role: "admin" | "member";
  joined_at: string;
  name: string | null;
  email: string | null;
}

export interface BackendGroup {
  id: string;
  name: string;
  description: string | null;
  category: string;
  cover_image_url: string | null;
  currency: string;
  banner_color: string | null;
  is_archived: boolean;
  created_by: string;
  created_at: string;
}

export interface BackendGroupDetails extends BackendGroup {
  participants: GroupParticipant[];
}

export interface GroupCreateResponse {
  message: string;
  group: BackendGroup;
}

export interface ParticipantCreateData {
  member_type: "registered" | "guest";
  email?: string;
  guest_name?: string;
}

export interface BackendUser {
  id: string;
  name: string;
  email: string;
}

// ===============================
// EXPENSE TYPES
// ===============================

export type ExpenseCategory =
  | "Food"
  | "Accommodation"
  | "Transport"
  | "Shopping"
  | "Entertainment"
  | "Groceries"
  | "Utilities"
  | "Travel"
  | "Other";

export interface ExpenseSplitCreateData {
  participant_id: string;
  amount_owed?: number;
}

export interface ExpenseCreateData {
  description: string;
  notes?: string | null;
  total_amount: number;
  category: ExpenseCategory;
  expense_date: string;
  receipt_url?: string | null;
  paid_by_participant_id: string;
  split_type: "equal" | "custom";
  splits: ExpenseSplitCreateData[];
}

export interface BackendExpenseSplit {
  id: string;
  participant_id: string;
  amount_owed: number;
}

export interface BackendExpense {
  id: string;
  group_id: string;
  description: string;
  notes: string | null;
  total_amount: number;
  category: ExpenseCategory;
  expense_date: string;
  receipt_url: string | null;
  paid_by_participant_id: string;
  created_by: string;
  created_at: string;
  splits: BackendExpenseSplit[];
}

export interface ExpenseDeleteResponse {
  message: string;
  expense_id: string;
}

// ===============================
// RECEIPT TYPES
// ===============================

export interface ReceiptUploadResponse {
  message: string;
  receipt_path: string;
}

export interface ReceiptViewResponse {
  receipt_url: string;
  expires_in: number;
}

// ===============================
// AUTHENTICATION
// ===============================

const TOKEN_KEY = "fairshare_access_token";

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem(TOKEN_KEY);

  return token
    ? { Authorization: `Bearer ${token}` }
    : {};
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || data.message || "Something went wrong"
    );
  }

  return data as T;
}

// ===============================
// AUTHENTICATION APIs
// ===============================

export async function registerUser(data: RegisterData) {
  return apiRequest<{ message: string; user: User }>(
    "/auth/register",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export async function loginUser(data: LoginData) {
  const result = await apiRequest<LoginResponse>(
    "/auth/login",
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );

  localStorage.setItem(TOKEN_KEY, result.access_token);

  return result;
}

export async function getCurrentUser() {
  return apiRequest<User>("/auth/me");
}

// NEW: Update age and gender in the backend database
export async function updateCurrentUserApi(data: ProfileUpdateData) {
  return apiRequest<User>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export function logoutUser() {
  localStorage.removeItem(TOKEN_KEY);
}

// ===============================
// GROUP APIs
// ===============================

export async function createGroupApi(data: GroupCreateData) {
  return apiRequest<GroupCreateResponse>("/groups", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getGroupsApi() {
  return apiRequest<BackendGroup[]>("/groups", {
    method: "GET",
  });
}

export async function getGroupDetailsApi(groupId: string) {
  return apiRequest<BackendGroupDetails>(
    `/groups/${groupId}`,
    {
      method: "GET",
    }
  );
}
// Archive a group
export async function archiveGroupApi(groupId: string) {
  return apiRequest<BackendGroup>(
    `/groups/${groupId}/archive`,
    {
      method: "PATCH",
    }
  );
}

// Restore an archived group
export async function restoreGroupApi(groupId: string) {
  return apiRequest<BackendGroup>(
    `/groups/${groupId}/restore`,
    {
      method: "PATCH",
    }
  );
}

// Permanently delete a group
export async function deleteGroupApi(groupId: string) {
  return apiRequest<{ message: string; group_id: string }>(
    `/groups/${groupId}`,
    {
      method: "DELETE",
    }
  );
}

export async function addGroupParticipantApi(
  groupId: string,
  data: ParticipantCreateData
) {
  return apiRequest<GroupParticipant>(
    `/groups/${groupId}/participants`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export async function getGroupParticipantsApi(groupId: string) {
  return apiRequest<GroupParticipant[]>(
    `/groups/${groupId}/participants`,
    {
      method: "GET",
    }
  );
}

export async function searchUsersApi(query: string) {
  return apiRequest<BackendUser[]>(
    `/users/search?q=${encodeURIComponent(query)}`,
    {
      method: "GET",
    }
  );
}

// ===============================
// EXPENSE APIs
// ===============================

export async function createExpenseApi(
  groupId: string,
  data: ExpenseCreateData
) {
  return apiRequest<BackendExpense>(
    `/groups/${groupId}/expenses`,
    {
      method: "POST",
      body: JSON.stringify(data),
    }
  );
}

export async function getGroupExpensesApi(groupId: string) {
  return apiRequest<BackendExpense[]>(
    `/groups/${groupId}/expenses`,
    {
      method: "GET",
    }
  );
}

export async function getSingleExpenseApi(
  groupId: string,
  expenseId: string
) {
  return apiRequest<BackendExpense>(
    `/groups/${groupId}/expenses/${expenseId}`,
    {
      method: "GET",
    }
  );
}

export async function updateExpenseApi(
  groupId: string,
  expenseId: string,
  data: ExpenseCreateData
) {
  return apiRequest<BackendExpense>(
    `/groups/${groupId}/expenses/${expenseId}`,
    {
      method: "PUT",
      body: JSON.stringify(data),
    }
  );
}

export async function deleteExpenseApi(
  groupId: string,
  expenseId: string
) {
  return apiRequest<ExpenseDeleteResponse>(
    `/groups/${groupId}/expenses/${expenseId}`,
    {
      method: "DELETE",
    }
  );
}

// ===============================
// RECEIPT APIs
// ===============================

export async function uploadReceiptApi(
  groupId: string,
  file: File
): Promise<ReceiptUploadResponse> {
  const formData = new FormData();

  formData.append("file", file);

  const response = await fetch(
    `${API_BASE_URL}/groups/${groupId}/receipts`,
    {
      method: "POST",
      headers: getAuthHeaders(),
      body: formData,
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.detail || "Receipt upload failed"
    );
  }

  return data as ReceiptUploadResponse;
}

export async function getReceiptUrlApi(
  groupId: string,
  receiptPath: string
): Promise<ReceiptViewResponse> {
  const encodedPath = receiptPath
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  return apiRequest<ReceiptViewResponse>(
    `/groups/${groupId}/receipts/${encodedPath}`,
    {
      method: "GET",
    }
  );
}

export async function deleteReceiptApi(
  groupId: string,
  receiptPath: string
): Promise<{ message: string }> {
  const encodedPath = receiptPath
    .split("/")
    .map(encodeURIComponent)
    .join("/");

  return apiRequest<{ message: string }>(
    `/groups/${groupId}/receipts/${encodedPath}`,
    {
      method: "DELETE",
    }
  );
}
