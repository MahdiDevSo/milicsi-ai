"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Ellipsis, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ConversationActionsProps {
  id: string;
  title: string;
  isActive: boolean;
}

type Action = "rename" | "delete" | null;

export function ConversationActions({
  id,
  title,
  isActive,
}: ConversationActionsProps) {
  const router = useRouter();

  // Dialog and request state.
  const [action, setAction] = useState<Action>(null);
  const [name, setName] = useState(title);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  function openDialog(nextAction: Action) {
    setName(title);
    setError("");
    setAction(nextAction);
  }

  // Rename or delete using the secure API.
  async function handleConfirm() {
    if (isPending || !action) return;

    if (action === "rename" && !name.trim()) return;

    setIsPending(true);
    setError("");

    try {
      const isRename = action === "rename";

      const response = await fetch(
        `/api/conversations/${encodeURIComponent(id)}`,
        {
          method: isRename ? "PATCH" : "DELETE",

          ...(isRename
            ? {
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  title: name.trim(),
                }),
              }
            : {}),
        },
      );

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setAction(null);

      // Leave the deleted conversation.
      if (!isRename && isActive) {
        router.replace("/");
      }

      // Reload conversation history.
      router.refresh();
    } catch {
      setError("Unable to complete action. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <>
      {/* Conversation menu */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${title}`}
              className="size-8 shrink-0 text-muted-foreground"
            />
          }
        >
          <Ellipsis size={17} aria-hidden="true" />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-40">
          <DropdownMenuItem onClick={() => openDialog("rename")}>
            <Pencil size={16} />
            Rename
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            onClick={() => openDialog("delete")}
          >
            <Trash2 size={16} />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Shared confirmation dialog */}
      <Dialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open && !isPending) setAction(null);
        }}
      >
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {action === "rename"
                ? "Rename conversation"
                : "Delete conversation?"}
            </DialogTitle>

            <DialogDescription>
              {action === "rename"
                ? "Choose a new name for this conversation."
                : "This conversation will be permanently deleted."}
            </DialogDescription>
          </DialogHeader>

          {action === "rename" && (
            <input
              aria-label="Conversation title"
              value={name}
              maxLength={100}
              disabled={isPending}
              onChange={(event) => setName(event.target.value)}
              className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
          )}

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setAction(null)}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant={action === "delete" ? "destructive" : "default"}
              disabled={isPending || (action === "rename" && !name.trim())}
              onClick={handleConfirm}
            >
              {isPending
                ? "Please wait..."
                : action === "rename"
                  ? "Save"
                  : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
