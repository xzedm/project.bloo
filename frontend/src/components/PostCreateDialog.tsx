"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { postsApi } from "@/lib/api";
import type { MoodType } from "@/types";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { moodEmojis } from "@/lib/utils";
import { on } from "events";

type PostCreateDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPostCreated?: () => void;
};

export default function PostCreateDialog({
  open,
  onOpenChange,
  onPostCreated,
}: PostCreateDialogProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    content: "",
    mood: "neutral" as MoodType,
    is_anonymous: false,
  });

  const moods: MoodType[] = [
    "happy",
    "sad",
    "anxious",
    "excited",
    "angry",
    "neutral",
    "hopeful",
    "stressed",
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.content.trim().length < 1) {
      toast.error("Please write something");
      return;
    }
    if (formData.content.length > 1000) {
      toast.error("Content must be under 1000 characters");
      return;
    }

    setLoading(true);
    try {
      await postsApi.createPost(formData);
      toast.success("Post created");

      // Reset form
      setFormData({ content: "", mood: "neutral", is_anonymous: false });

      // close dialog
      onOpenChange(false);
      onPostCreated?.();

      //refresh
      router.refresh();
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      } else {
        toast.error("Failed to create post");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <form>
        <DialogContent>
          <DialogTitle>Create a New Post</DialogTitle>

          <Card>
            <CardHeader>
              <CardTitle>Create a Post</CardTitle>
              <CardDescription>
                Share your thoughts with the community
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Content */}
                <div className="space-y-2">
                  <Label htmlFor="content">What's on your mind?</Label>
                  <Textarea
                    id="content"
                    placeholder="Share your thoughts, feelings, or ask for advice..."
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                    rows={6}
                    className="resize-none"
                  />
                  <p className="text-sm text-muted-foreground text-right">
                    {formData.content.length}/1000
                  </p>
                </div>

                {/* Mood Selector */}
                <div className="space-y-2">
                  <Label htmlFor="mood">How are you feeling?</Label>
                  <Select
                    value={formData.mood}
                    onValueChange={(value: MoodType) =>
                      setFormData({ ...formData, mood: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {moods.map((mood) => (
                        <SelectItem key={mood} value={mood}>
                          <span className="flex items-center gap-2">
                            <span>{moodEmojis[mood]}</span>
                            <span>
                              {mood.charAt(0).toUpperCase() + mood.slice(1)}
                            </span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Anonymous Toggle */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <Label htmlFor="anonymous">Post Anonymously</Label>
                    <p className="text-sm text-muted-foreground">
                      Your username will be hidden
                    </p>
                  </div>
                  <Switch
                    id="anonymous"
                    checked={formData.is_anonymous}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, is_anonymous: checked })
                    }
                  />
                </div>

                {/* Buttons */}
                <div className="flex gap-3">
                  <Button type="submit" className="flex-1" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Posting...
                      </>
                    ) : (
                      "Create Post"
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={loading}
                    onClick={() => onOpenChange(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </DialogContent>
      </form>
    </Dialog>
  );
}
