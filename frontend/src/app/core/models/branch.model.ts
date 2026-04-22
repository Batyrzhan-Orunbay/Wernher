import { User } from './user.model';

export interface Branch {
  id: number;
  slug: string;
  name: string;
  description: string;
  is_official: boolean;
  is_incognito: boolean;
  created_by: User | null;
  subscribers_count: number;
  posts_count: number;
  is_subscribed: boolean;
  created_at: string;
}

export interface CreateBranchRequest {
  slug: string;
  name: string;
  description: string;
}

export interface UpdateBranchRequest {
  name?: string;
  description?: string;
}
