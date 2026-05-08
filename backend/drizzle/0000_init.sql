CREATE TYPE "public"."participation_status" AS ENUM('going', 'maybe', 'not_going');

CREATE TABLE "events" (
  "id" uuid PRIMARY KEY NOT NULL,
  "slug" varchar(120) NOT NULL,
  "title" varchar(120) NOT NULL,
  "description" text,
  "event_date" date NOT NULL,
  "event_time" time NOT NULL,
  "location" varchar(255) NOT NULL,
  "participant_limit" integer,
  "price_per_person" numeric(10, 2),
  "pix_key" varchar(255),
  "banner_url" text,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE UNIQUE INDEX "events_slug_unique" ON "events" USING btree ("slug");

CREATE TABLE "participations" (
  "id" uuid PRIMARY KEY NOT NULL,
  "event_id" uuid NOT NULL REFERENCES "events"("id") ON DELETE cascade,
  "participant_name" varchar(120) NOT NULL,
  "participant_phone" varchar(30),
  "status" "participation_status" NOT NULL,
  "companions_count" integer DEFAULT 0 NOT NULL,
  "item_to_bring" varchar(120),
  "notes" text,
  "edit_token" varchar(128) NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX "participations_event_status_idx" ON "participations" USING btree ("event_id", "status");
CREATE UNIQUE INDEX "participations_edit_token_unique" ON "participations" USING btree ("edit_token");
