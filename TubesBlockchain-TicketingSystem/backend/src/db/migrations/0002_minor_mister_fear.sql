ALTER TABLE "events" ALTER COLUMN "tax_rate" SET DATA TYPE integer;--> statement-breakpoint
ALTER TABLE "ticket_tiers" DROP COLUMN IF EXISTS "sale_start_date";--> statement-breakpoint
ALTER TABLE "ticket_tiers" DROP COLUMN IF EXISTS "sale_end_date";--> statement-breakpoint
ALTER TABLE "tickets" DROP COLUMN IF EXISTS "seat_section";