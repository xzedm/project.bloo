// User types
export interface User {
  id: string;
  email: string;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

export interface UserCreate {
  email: string;
  username: string;
  password: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

// auth types

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

// post types
export interface Post {
  id: string;
  user_id: string;
  content: string;
  mood: MoodType;
  is_anonymous: boolean;
  created_at: string;
  username: string | null;
  like_count: number;
  comment_count: number;
  is_liked_by_current_user: boolean;
}

export interface PostCreate {
  content: string;
  mood: MoodType;
  is_anonymous: boolean;
}

export type MoodType =
  | "happy"
  | "sad"
  | "angry"
  | "excited"
  | "anxious"
  | "neutral"
  | "hopeful"
  | "stressed";

// comment types
export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  username: string;
  created_at: string;
}

export interface CommentCreate {
  content: string;
}

// like types
export interface LikeResponse {
  post_id: string;
  liked: boolean;
  like_count: number;
}

// Api error
export interface ApiError {
  detail: string;
}
