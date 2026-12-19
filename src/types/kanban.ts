export type TaskStatus = "pending" | "in_progress" | "completed";


export interface Mapel {
 id: string;
 name: string;
 description: string | null;
 created_at: string;
 updated_at: string;
}


export interface Teacher {
 id: string;
 name: string;
 description: string | null;
 created_at: string;
 updated_at: string;
}


export interface Task {
 id: string;
 name: string;
 mapel_id: string | null;
 teacher_id: string | null;
 start_date: string | null;
 due_date: string | null;
 notes: string | null;
 status: TaskStatus;
 created_at: string;
 updated_at: string;
}

