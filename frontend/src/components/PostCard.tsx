"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, MessageCircle, Trash2 } from "lucide-react";
import type { Post } from "@/types";
import { moodColors, moodEmojis } from "@/lib/utils";
import { likesApi, postsApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Link from "next/link";

import { useNow } from "@/contexts/NowContext";
import { formatRelativeTime } from "@/hooks/relativeTime";

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

export default function PostCard({ post, onUpdate }: PostCardProps) {
  const { user } = useAuth();
  const [likeCount, setLikeCount] = useState(post.like_count);
  const [isLiked, setIsLiked] = useState(post.is_liked_by_current_user);
  const [liking, setLiking] = useState(false);

  const now = useNow();
  const relativeTime = formatRelativeTime(post.created_at, now);

  const isOwner = user?.id === post.user_id;

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (liking) return;

    setLiking(true);
    try {
      const response = await likesApi.toggleLike(post.id);
      setLikeCount(response.like_count);
      setIsLiked(response.liked);
    } catch {
      toast.error("Failed to like post");
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;

    try {
      await postsApi.deletePost(post.id);
      toast.success("Post deleted");
      onUpdate?.();
    } catch {
      toast.error("Failed to delete post");
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="flex items-center gap-3">
          <Avatar className="h-9 w-9">
            <AvatarFallback className="bg-linear-to-br from-blue-500 to-purple-500 text-white">
              {post.is_anonymous ? "?" : post.username?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div>
            <p className="text-sm font-medium">
              {post.is_anonymous ? "Anonymous" : post.username}
            </p>
            <p className="text-xs text-muted-foreground">{relativeTime}</p>
          </div>
        </div>

        <Badge variant="outline" className={moodColors[post.mood]}>
          <span className="mr-1">{moodEmojis[post.mood]}</span>
          {post.mood}
        </Badge>
      </CardHeader>

      <Link href={`/posts/${post.id}`}>
        <CardContent>
          <p className="text-sm whitespace-pre-wrap">{post.content}</p>
        </CardContent>
      </Link>

      <CardFooter className="flex justify-between">
        <div className="flex items-center gap-2">
          <button
            onClick={handleLike}
            disabled={liking}
            className={`cursor-pointer hover:bg-neutral-800 border-0 rounded-xl p-2 transition-discrete duration-150 ease-in ${
              isLiked ? "text-red-500" : ""
            }`}
          >
            <div className="flex items-center text-xs gap-1">
              <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
              {likeCount === 0 ? "" : likeCount}
            </div>
          </button>

          <button>
            <div className="flex items-center text-xs gap-1 cursor-pointer hover:bg-neutral-800 border-0 rounded-xl p-2 transition duration-400 ease-in-out">
              <Link href={`/posts/${post.id}`}>
                <MessageCircle className="h-5 w-5" />
              </Link>
              {post.comment_count === 0 ? "" : post.comment_count}
            </div>
          </button>
        </div>

        {isOwner && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleDelete}
            className="text-red-500"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
