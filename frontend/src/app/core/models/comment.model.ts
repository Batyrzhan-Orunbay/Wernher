import { VoteValue } from './post.model';
import { User } from './user.model';

export interface Comment {
  id: number;
  post: number;
  parent: number | null;
  body: string;
  author: User | null;
  anon_id: string | null;
  score: number;
  my_vote: VoteValue;
  replies: Comment[];
  created_at: string;
}

export interface CreateCommentRequest {
  body: string;
  parent: number | null;
}

export interface UpdateCommentRequest {
  body: string;
}
