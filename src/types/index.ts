export interface User {
  id: number;
  email: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'done';
  priority: 'low' | 'medium' | 'high';
  due_date: string;
  tags: string[];
  order: number;
}

export interface Point {
  x: number;
  y: number;
}

export interface Annotation {
  id: number;
  label: string;
  points: Point[];
  created_at: string;
}

export interface Image {
  id: number;
  file: string;
  uploaded_at: string;
  annotations: Annotation[];
}
