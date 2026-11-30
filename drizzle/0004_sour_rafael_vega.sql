ALTER TABLE "generated_images" ADD COLUMN "deleted_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "generated_images" ADD COLUMN "blob_deleted_at" timestamp with time zone;