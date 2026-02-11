import axios from "axios";
import type {
  User,
  UserCreate,
  UserLogin,
  AuthResponse,
  Post,
  PostCreate,
  Comment,
  CommentCreate,
  LikeResponse,
} from "@/types";
import { skip } from "node:test";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

// create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// add token to requests if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// auth api
export const authApi = {
  register: async (data: UserCreate): Promise<User> => {
    const response = await api.post("/auth/register", data);
    return response.data;
  },

  login: async (data: UserLogin): Promise<AuthResponse> => {
    const response = await api.post("/auth/login", data);
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get("/auth/me");
    return response.data;
  },
};

// post api
export const postsApi = {
  getPosts: async (skip = 0, limit = 20, mood?: string): Promise<Post[]> => {
    const params: any = { skip, limit };
    if (mood) {
      params.mood = mood;
    }

    const response = await api.get("/posts", { params });
    return response.data;
  },

  getPost: async (postId: string): Promise<Post> => {
    const response = await api.get(`/posts/${postId}`);
    return response.data;
  },

  createPost: async (data: PostCreate): Promise<Post> => {
    const response = await api.post("/posts", data);
    return response.data;
  },

  deletePost: async (postId: string): Promise<void> => {
    await api.delete(`/posts/${postId}`);
  },
};

// comments api

export const commentsApi = {
  getComments: async (postId: string): Promise<Comment[]> => {
    const response = await api.get(`/posts/${postId}/comments`);
    return response.data;
  },

  createComment: async (
    postId: string,
    data: CommentCreate
  ): Promise<Comment> => {
    const response = await api.post(`/posts/${postId}/comments`, data);
    return response.data;
  },

  deleteComment: async (commentId: string): Promise<void> => {
    await api.delete(`/comments/${commentId}`);
  },
};

// likes api
export const likesApi = {
  toggleLike: async (postId: string): Promise<LikeResponse> => {
    const response = await api.post(`/posts/${postId}/like`);
    return response.data;
  },
};

export default api;
