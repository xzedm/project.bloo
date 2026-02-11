"use client";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Trash2 } from "lucide-react";
import { useNow } from "@/contexts/NowContext";
import { formatRelativeTime } from "@/hooks/relativeTime";
import type { Comment } from "@/types";

export function CommentItem({
  comment,
  isOwner,
  onDelete,
}: {
  comment: Comment;
  isOwner: boolean;
  onDelete: (id: string) => void;
}) {
  const now = useNow();
  const relativeTime = formatRelativeTime(comment.created_at, now);

  return (
    <div className="flex gap-3 p-4 bg-gray-50 rounded-lg dark:bg-neutral-900">
      <Avatar className="h-8 w-8">
        <AvatarFallback className="bg-linear-to-br from-blue-500 to-purple-500 text-white text-xs">
          {comment.username.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>

      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{comment.username}</p>
            <p className="text-xs text-muted-foreground">{relativeTime}</p>
          </div>

          {isOwner && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(comment.id)}
              className="text-red-500 h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>

        <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
      </div>
    </div>
  );
}
