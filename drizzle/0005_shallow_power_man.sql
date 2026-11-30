ALTER TABLE "image_edits" ADD COLUMN "request_key" uuid;--> statement-breakpoint
CREATE UNIQUE INDEX "image_edits_user_request_key_unique" ON "image_edits" USING btree ("user_id","request_key");