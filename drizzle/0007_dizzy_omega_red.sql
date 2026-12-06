CREATE TABLE "ai_rate_limits" (
	"user_id" text NOT NULL,
	"operation" text NOT NULL,
	"window_start" timestamp with time zone NOT NULL,
	"request_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ai_rate_limits_pk" PRIMARY KEY("user_id","operation","window_start"),
	CONSTRAINT "ai_rate_limits_count_positive" CHECK ("ai_rate_limits"."request_count" >= 0),
	CONSTRAINT "ai_rate_limits_operation_valid" CHECK ("ai_rate_limits"."operation" IN (
        'chat',
        'image-generate',
        'image-edit'
      ))
);
--> statement-breakpoint
CREATE INDEX "ai_rate_limits_window_idx" ON "ai_rate_limits" USING btree ("window_start");