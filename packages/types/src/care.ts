export interface CareEvent {
  id: string;
  pet_id: string;
  kind: string;
  title: string;
  due_at: string;
  completed_at: string | null;
  amount: number | null;
  updated_at: string;
}
