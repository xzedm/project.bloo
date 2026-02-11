"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { postsApi } from "@/lib/api";
import type { Post } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { ArrowLeft, Heart, Loader2, Trash2 } from "lucide-react";
import { moodColors, moodEmojis, formatDate } from "@/lib/utils";
import { likesApi } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import CommentList from "@/components/CommentList";
import PostCard from "@/components/PostCard";

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [liking, setLiking] = useState(false);

  useEffect(() => {
    loadPost();
  }, [params.id]);

  const loadPost = async () => {
    try {
      const data = await postsApi.getPost(params.id as string);
      setPost(data);
    } catch (error) {
      toast.error("Post not found");
      router.push("/feed");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!post || liking) return;

    setLiking(true);
    try {
      const response = await likesApi.toggleLike(post.id);
      setPost({
        ...post,
        like_count: response.like_count,
        is_liked_by_current_user: response.liked,
      });
    } catch (error) {
      toast.error("Failed to like post");
    } finally {
      setLiking(false);
    }
  };

  const handleDelete = async () => {
    if (!post) return;
    if (!confirm("Are you sure you want to delete this post?")) return;

    try {
      await postsApi.deletePost(post.id);
      toast.success("Post deleted");
      router.push("/feed");
    } catch (error) {
      toast.error("Failed to delete post");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (!post) return null;

  const isOwner = user?.id === post.user_id;

  return (
    <div className="max-w-2xl mx-auto space-y-6 dark:bg-neutral-950">
      {/* Back Button */}
      <Button variant="ghost" onClick={() => router.back()}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back
      </Button>

      {/* Post Card */}
      {/* <Card>
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-linear-to-br from-blue-500 to-purple-500 text-white">
                {post.is_anonymous
                  ? "?"
                  : post.username?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">
                {post.is_anonymous ? "Anonymous" : post.username}
              </p>
              <p className="text-sm text-muted-foreground">
                {formatDate(post.created_at)}
              </p>
            </div>
          </div>

          <Badge variant="outline" className={moodColors[post.mood]}>
            <span className="mr-1">{moodEmojis[post.mood]}</span>
            {post.mood}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm whitespace-pre-wrap leading-relaxed ml-2">
            {post.content}
          </p>
        </CardContent>

        <CardFooter className="flex justify-between">
          <Button
            variant="ghost"
            onClick={handleLike}
            disabled={liking}
            className={post.is_liked_by_current_user ? "text-red-500" : ""}
          >
            <Heart
              className={`h-5 w-5 ${
                post.is_liked_by_current_user ? "fill-current" : ""
              }`}
            />
            {post.like_count}
          </Button>

          {isOwner && (
            <Button
              variant="ghost"
              onClick={handleDelete}
              className="text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </CardFooter>
      </Card> */}
      <PostCard key={post.id} post={post} />
      {/* Comments Section */}
      <Card>
        <CardContent className="pt-6">
          <CommentList postId={post.id} />
        </CardContent>
      </Card>
    </div>
  );
}
