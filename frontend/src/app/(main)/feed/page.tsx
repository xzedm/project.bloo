"use client";

import { useEffect, useState } from "react";
import { postsApi } from "@/lib/api";
import type { Post, MoodType } from "@/types";
import PostCard from "@/components/PostCard";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/contexts/AuthContext";
import PostCreateDialog from "@/components/PostCreateDialog";

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [moodFilter, setMoodFilter] = useState<string>("all");

  const moods: (MoodType | "all")[] = [
    "all",
    "happy",
    "sad",
    "anxious",
    "excited",
    "angry",
    "neutral",
    "hopeful",
    "stressed",
  ];

  useEffect(() => {
    loadPosts(true);
  }, [moodFilter]);

  const loadPosts = async (reset = false) => {
    try {
      if (reset) {
        setLoading(true);
        setPosts([]);
      } else {
        setLoadingMore(true);
      }

      const skip = reset ? 0 : posts.length;
      const newPosts = await postsApi.getPosts(
        skip,
        20,
        moodFilter === "all" ? undefined : moodFilter
      );

      if (newPosts.length < 20) {
        setHasMore(false);
      }

      setPosts(reset ? newPosts : [...posts, ...newPosts]);
    } catch (error) {
      toast.error("Failed to load posts");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleUpdate = () => {
    loadPosts(true);
  };
  const { user, logout } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      {/* <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Community Feed</h1>
        <p className="text-gray-600">See what others are sharing</p>
      </div> */}

      {/* Mood Filter */}
      {/* <div className="mb-6">
        <Select value={moodFilter} onValueChange={setMoodFilter}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <SelectValue placeholder="Filter by mood" />
          </SelectTrigger>
          <SelectContent>
            {moods.map((mood) => (
              <SelectItem key={mood} value={mood}>
                {mood === "all"
                  ? "All Moods"
                  : mood.charAt(0).toUpperCase() + mood.slice(1)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div> */}

      {/* Create post */}

      <div className="rounded-xl border dark:bg-neutral-900 p-4 mb-4">
        <div
          className="flex items-center justify-between"
          onClick={() => setIsDialogOpen(true)}
        >
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-linear-to-br from-blue-500 to-purple-500 text-white">
                {user?.username.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <p className="text-sm text-neutral-500">What's new?</p>
          </div>

          <Button
            className="cursor-pointer"
            onClick={() => setIsDialogOpen(true)}
            variant={"outline"}
          >
            Create Post
          </Button>
        </div>
        <PostCreateDialog
          open={isDialogOpen}
          onOpenChange={setIsDialogOpen}
          onPostCreated={() => loadPosts(true)}
        />
      </div>

      {/* Posts */}
      <div className="space-y-4">
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No posts yet</p>
            <p className="text-gray-400 text-sm mt-2">
              Be the first to share something!
            </p>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onUpdate={handleUpdate} />
            ))}

            {/* Load More Button */}
            {hasMore && (
              <div className="flex justify-center pt-4">
                <Button
                  variant="outline"
                  onClick={() => loadPosts(false)}
                  disabled={loadingMore}
                >
                  {loadingMore ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    "Load More"
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
