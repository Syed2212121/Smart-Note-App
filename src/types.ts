export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  tags: string[];
  category: string;
  createdAt: number;
  updatedAt: number;
  aiSummary?: string;
  aiCategory?: string;
  isFavorite?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  createdAt: number;
}
