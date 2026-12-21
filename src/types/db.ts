// Database rows (column names match the tables)

export interface MemberRow {
  id: string;
  member_code: string;
  name: string;
  father_name: string | null;
  phone: string | null;
  join_date: string;
  paid_until: string;
  has_pt: boolean;
  trainer_id: string | null;
}

export interface PaymentRow {
  id: string;
  amount: number;
  method: "cash" | "card" | "wallet" | "bank";
  months_covered: number;
  paid_at: string;
  receipt_no: string;
  is_reversed: boolean;
}

export interface PickerMember {
  id: string;
  member_code: string;
  name: string;
  phone: string | null;
  paid_until: string;
  has_pt: boolean;
}

export interface DashboardStats {
  out_today_collection: number;
  out_today_payments: number;
  out_month_collection: number;
  out_month_expenses: number;
  out_month_salaries: number;
  out_active_members: number;
  out_due_members: number;
  out_expired_members: number;
  out_today_attendance: number;
  out_new_members: number;
}

export interface MonthlyRow {
  out_month: string;
  out_collection: number;
  out_spending: number;
}

export interface ExpenseRow {
  id: string;
  category: string;
  amount: number;
  description: string | null;
  expense_date: string;
}

export interface StaffRow {
  id: string;
  name: string;
  phone: string | null;
  role: "trainer" | "reception" | "cleaner" | "other";
  join_date: string;
  is_active: boolean;
}

export interface SalaryRow {
  id: string;
  month: string;
  amount: number;
  paid_at: string;
}

export interface AttendanceToday {
  out_attendance_id: string;
  out_member_id: string;
  out_member_name: string;
  out_member_code: string;
  out_paid_until: string;
  out_has_pt: boolean;
  out_checked_in_at: string;
}

export interface AttendanceRow {
  id: string;
  checked_in_at: string;
}
