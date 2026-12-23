export type Role = "admin" | "user";
export interface User { id: number; name: string; email: string; role: Role; created_at: string; registrations_count?: number }
export interface Category { id: number; name: string; events_count?: number }
export type EventStatus = "open" | "closed" | "cancelled";
export interface EventItem {
  id: number; category_id: number; title: string; description: string; location: string;
  event_date: string; quota: number; status: EventStatus; created_at: string;
  category?: Category; registrations_count: number; remaining: number; is_registered: boolean;
}
export interface Registration { id: number; user_id: number; event_id: number; created_at: string; event: EventItem }
export interface ActivityLog { id: number; user_id: number | null; action: string; description: string | null; ip_address: string | null; created_at: string; user?: Pick<User, "id" | "name" | "email"> | null }
export interface Paginated<T> { data: T[]; current_page: number; last_page: number; total: number }
