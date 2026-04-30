export interface Task {
  id: string;
  title: string;
  createdAt: string;
}

export interface CreateTaskPayload {
  title: string;
}

export interface ApiError {
  error: string;
}
