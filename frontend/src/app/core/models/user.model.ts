export interface User {
  id: number;
  username: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  created_at: string;
}

export interface UserProfile extends User {
  bio: string;
  posts_count: number;
  comments_count: number;
}
