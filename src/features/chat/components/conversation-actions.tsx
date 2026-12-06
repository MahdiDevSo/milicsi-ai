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

/**
 * Milicsi AI conversation actions.
 *
 * Preserves existing API endpoints and
 * supports the persistent global sidebar.
 */
export function ConversationActions({
  id,
  title,
  isActive,
}: ConversationActionsProps) {
  const router = useRouter();

  const [action, setAction] = useState<Action>(null);
  const [name, setName] = useState(title);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState("");

  const trimmedName = name.trim();

  const isRename = action === "rename";

  const isValidRename = trimmedName.length > 0 && trimmedName !== title;

  function openDialog(nextAction: Action) {
    setName(title);
    setError("");
    setAction(nextAction);
  }

  function closeDialog() {
    if (isPending) return;

    setAction(null);
    setError("");
  }

  async function handleConfirm() {
    if (isPending || !action) return;

    if (isRename && !isValidRename) return;

    setIsPending(true);
    setError("");

    try {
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
                  title: trimmedName,
                }),
              }
            : {}),
        },
      );

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setAction(null);

      // Notify the persistent sidebar to reload history.
      window.dispatchEvent(new Event("milicsi:conversations-changed"));

      // Preserve existing navigation behavior.
      if (!isRename && isActive) {
        router.replace("/");
      }

      router.refresh();
    } catch {
      setError("Unable to complete this action. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <>
      {/* Conversation action menu */}
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${title}`}
              className="size-8 shrink-0 rounded-md text-muted-foreground transition-colors hover:bg-surface-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
          }
        >
          <Ellipsis
            className="size-[18px]"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          sideOffset={6}
          className="w-44 rounded-lg p-1"
        >
          <DropdownMenuItem
            onClick={() => openDialog("rename")}
            className="flex min-h-10 items-center gap-3 rounded-md px-3 text-sm"
          >
            <Pencil className="size-4" strokeWidth={1.8} aria-hidden="true" />
            Rename
          </DropdownMenuItem>

          <DropdownMenuItem
            variant="destructive"
            onClick={() => openDialog("delete")}
            className="flex min-h-10 items-center gap-3 rounded-md px-3 text-sm"
          >
            <Trash2 className="size-4" strokeWidth={1.8} aria-hidden="true" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Rename / Delete dialog */}
      <Dialog
        open={action !== null}
        onOpenChange={(open) => {
          if (!open) closeDialog();
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-md gap-0 overflow-hidden rounded-xl border border-border bg-background p-0 sm:max-w-md">
          <DialogHeader className="space-y-2 px-6 pb-5 pt-6 text-left">
            <DialogTitle className="text-lg font-semibold tracking-tight text-foreground">
              {isRename ? "Rename conversation" : "Delete conversation?"}
            </DialogTitle>

            <DialogDescription className="text-sm leading-6 text-muted-foreground">
              {isRename
                ? "Give this conversation a clear, descriptive name."
                : "This conversation will be permanently deleted. This action cannot be undone."}
            </DialogDescription>
          </DialogHeader>

          {/* Rename field */}
          {isRename && (
            <div className="px-6 pb-6">
              <label
                htmlFor="conversation-title"
                className="mb-2 block text-sm font-medium text-foreground"
              >
                Conversation name
              </label>

              <input
                id="conversation-title"
                type="text"
                value={name}
                maxLength={100}
                autoFocus
                disabled={isPending}
                autoComplete="off"
                onChange={(event) => {
                  setName(event.target.value);

                  if (error) {
                    setError("");
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && isValidRename && !isPending) {
                    event.preventDefault();
                    void handleConfirm();
                  }
                }}
                aria-invalid={Boolean(error)}
                aria-describedby={
                  error ? "conversation-action-error" : undefined
                }
                className="h-11 w-full rounded-lg border border-input bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60"
              />

              <p className="mt-2 text-xs text-muted-foreground">
                Maximum 100 characters.
              </p>
            </div>
          )}

          {/* Error feedback */}
          {error && (
            <div className="px-6 pb-5">
              <p
                id="conversation-action-error"
                role="alert"
                className="text-sm leading-5 text-destructive"
              >
                {error}
              </p>
            </div>
          )}

          {/* Footer actions */}
          <DialogFooter className="m-0 flex w-full flex-col-reverse gap-2 rounded-b-xl border-t border-border bg-surface px-6 py-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={closeDialog}
              className="min-h-10 rounded-lg px-4"
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant={isRename ? "default" : "destructive"}
              disabled={isPending || (isRename && !isValidRename)}
              onClick={handleConfirm}
              className="min-h-10 rounded-lg px-4"
            >
              {isPending
                ? "Please wait..."
                : isRename
                  ? "Save changes"
                  : "Delete conversation"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}