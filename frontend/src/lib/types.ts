export type User = {
  id: number;
  name: string;
  email: string;
  role: "ADMIN" | "EMPLOYEE";
};

export type Project = {
  id: number;
  name: string;
  description: string | null;
  billing_rate: number;
  status: "ACTIVE" | "COMPLETED" | "ARCHIVED";
  created_at: string;
};

export type TimeLog = {
  id: number;
  project_id: number;
  hours: number;
  notes: string | null;
  log_date: string;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  created_at: string;
  user: User;
};

export type BillingSummary = {
  total_hours: number;
  total_amount: number;
  hours_by_user: { user_id: number; name: string; hours: number }[];
  hours_by_date: { date: string; hours: number }[];
};
