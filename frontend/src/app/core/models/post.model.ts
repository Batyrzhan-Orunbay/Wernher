import { Branch } from './branch.model';
import { Media } from './media.model';
import { User } from './user.model';

export type VoteValue = -1 | 0 | 1;

export interface Post {
  id: number;
  body: string;
  branch: Branch;
  author: User | null;
  anon_id: string | null;
  is_anonymous: boolean;
  media: Media[];
  score: number;
  upvotes: number;
  downvotes: number;
  comments_count: number;
  views_count: number;
  my_vote: VoteValue;
  created_at: string;
  updated_at: string;
}

export interface CreatePostRequest {
  body: string;
  branch: string;
  is_anonymous?: boolean;
  media_ids?: number[];
}

export interface UpdatePostRequest {
  body?: string;
  media_ids?: number[];
}

export interface VoteResponse {
  score: number;
  upvotes: number;
  downvotes: number;
  my_vote: VoteValue;
}
