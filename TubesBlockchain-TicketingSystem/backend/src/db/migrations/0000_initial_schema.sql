-- Consolidated Initial Schema Migration
-- All tables, enums, constraints, and analytics triggers
-- Created: 2026-01-05

-- ============================================================================
-- DROP EXISTING OBJECTS (Fresh Install)
-- ============================================================================

-- Drop all tables first with CASCADE
DROP TABLE IF EXISTS "verification_tokens" CASCADE;
DROP TABLE IF EXISTS "users" CASCADE;
DROP TABLE IF EXISTS "user_settings" CASCADE;
DROP TABLE IF EXISTS "user_analytics" CASCADE;
DROP TABLE IF EXISTS "organizer_analytics" CASCADE;
DROP TABLE IF EXISTS "sessions" CASCADE;
DROP TABLE IF EXISTS "oracle_logs" CASCADE;
DROP TABLE IF EXISTS "venue_entries" CASCADE;
DROP TABLE IF EXISTS "transactions" CASCADE;
DROP TABLE IF EXISTS "tier_analytics" CASCADE;
DROP TABLE IF EXISTS "tickets" CASCADE;
DROP TABLE IF EXISTS "ticket_tiers" CASCADE;
DROP TABLE IF EXISTS "events" CASCADE;
DROP TABLE IF EXISTS "event_organizations" CASCADE;
DROP TABLE IF EXISTS "event_images" CASCADE;
DROP TABLE IF EXISTS "event_analytics" CASCADE;
DROP TABLE IF EXISTS "categories" CASCADE;
DROP TABLE IF EXISTS "analytics" CASCADE;

-- Drop all types
DROP TYPE IF EXISTS "public"."event_status" CASCADE;
DROP TYPE IF EXISTS "public"."ticket_status" CASCADE;
DROP TYPE IF EXISTS "public"."transaction_status" CASCADE;
DROP TYPE IF EXISTS "public"."transaction_type" CASCADE;
DROP TYPE IF EXISTS "public"."venue_entry_status" CASCADE;
DROP TYPE IF EXISTS "public"."oracle_request_type" CASCADE;
DROP TYPE IF EXISTS "public"."oracle_result" CASCADE;
DROP TYPE IF EXISTS "public"."user_role" CASCADE;
DROP TYPE IF EXISTS "public"."verification_token_type" CASCADE;

-- ============================================================================
-- CREATE ENUMS
-- ============================================================================

CREATE TYPE "public"."event_status" AS ENUM('DRAFT', 'ACTIVE', 'SOLD_OUT', 'CANCELLED', 'COMPLETED');
CREATE TYPE "public"."ticket_status" AS ENUM('VALID', 'USED', 'EXPIRED', 'CANCELLED');
CREATE TYPE "public"."transaction_status" AS ENUM('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED');
CREATE TYPE "public"."transaction_type" AS ENUM('PURCHASE', 'REFUND', 'TRANSFER_IN', 'TRANSFER_OUT');
CREATE TYPE "public"."venue_entry_status" AS ENUM('ADMITTED', 'REJECTED');
CREATE TYPE "public"."oracle_request_type" AS ENUM('TAX_RATE', 'VENUE_VERIFICATION', 'ARTIST_VERIFICATION');
CREATE TYPE "public"."oracle_result" AS ENUM('SUCCESS', 'FAILURE');
CREATE TYPE "public"."user_role" AS ENUM('BUYER', 'ORGANIZER', 'VENUE', 'ADMIN');
CREATE TYPE "public"."verification_token_type" AS ENUM('EMAIL_VERIFICATION', 'PASSWORD_RESET');

-- ============================================================================
-- CREATE TABLES
-- ============================================================================

CREATE TABLE "analytics" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"event_id" varchar(255) NOT NULL,
	"date" date NOT NULL,
	"tickets_sold" integer DEFAULT 0 NOT NULL,
	"revenue" bigint DEFAULT 0 NOT NULL,
	"page_views" integer DEFAULT 0 NOT NULL,
	"unique_visitors" integer DEFAULT 0 NOT NULL,
	"conversion_rate" numeric(5, 2) DEFAULT '0.00' NOT NULL,
	"hourly_distribution" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"tier_breakdown" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "analytics_event_id_date_unique" UNIQUE("event_id","date")
);

CREATE TABLE "categories" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"name" varchar(255) NOT NULL,
	"icon_url" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "categories_name_unique" UNIQUE("name")
);

CREATE TABLE "event_analytics" (
	"event_id" varchar(255) PRIMARY KEY NOT NULL,
	"tickets_sold" integer DEFAULT 0 NOT NULL,
	"tickets_available" integer DEFAULT 0 NOT NULL,
	"total_revenue" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "event_images" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"event_id" varchar(255) NOT NULL,
	"image_url" text NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"alt_text" varchar(500),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "event_organizations" (
	"event_id" varchar(255) NOT NULL,
	"organizer_id" varchar(255) NOT NULL,
	"venue_id" varchar(255) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "events" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"blockchain_event_id" integer,
	"name" varchar(500) NOT NULL,
	"artist_name" varchar(255),
	"description" text,
	"venue" varchar(500) NOT NULL,
	"city" varchar(255) NOT NULL,
	"address" text,
	"category_id" varchar(255) NOT NULL,
	"event_start_date_time" timestamp NOT NULL,
	"event_end_date_time" timestamp NOT NULL,
	"tax_rate" numeric(5, 2) NOT NULL,
	"organizer_id" varchar(255) NOT NULL,
	"ipfs_metadata_hash" text,
	"status" "event_status" DEFAULT 'DRAFT' NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"tx_hash" varchar(66),
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "events_blockchain_event_id_unique" UNIQUE("blockchain_event_id")
);

CREATE TABLE "ticket_tiers" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"event_id" varchar(255) NOT NULL,
	"tier_name" varchar(255) NOT NULL,
	"description" text,
	"price" bigint NOT NULL,
	"max_capacity" integer NOT NULL,
	"requires_seat" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "tickets" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"token_id" integer NOT NULL,
	"event_id" varchar(255) NOT NULL,
	"tier_id" varchar(255) NOT NULL,
	"owner_id" varchar(255) NOT NULL,
	"purchase_price" bigint NOT NULL,
	"seat_number" varchar(50),
	"seat_row" varchar(50),
	"qr_code_url" text NOT NULL,
	"metadata_uri" text,
	"is_used" boolean DEFAULT false NOT NULL,
	"used_at" timestamp,
	"tx_hash" varchar(66) NOT NULL,
	"status" "ticket_status" DEFAULT 'VALID' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "tickets_token_id_unique" UNIQUE("token_id"),
	CONSTRAINT "uq_tickets_seat" UNIQUE("event_id", "tier_id", "seat_number")
);

CREATE TABLE "tier_analytics" (
	"tier_id" varchar(255) PRIMARY KEY NOT NULL,
	"event_id" varchar(255) NOT NULL,
	"tickets_sold" integer DEFAULT 0 NOT NULL,
	"revenue_generated" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "transactions" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"tx_hash" varchar(66) NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"event_id" varchar(255),
	"token_id" integer,
	"type" "transaction_type" NOT NULL,
	"amount" bigint NOT NULL,
	"status" "transaction_status" DEFAULT 'PENDING' NOT NULL,
	"from_address" varchar(42) NOT NULL,
	"to_address" varchar(42) NOT NULL,
	"block_number" bigint,
	"gas_used" bigint,
	"gas_fee" bigint,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "transactions_tx_hash_unique" UNIQUE("tx_hash")
);

CREATE TABLE "venue_entries" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"token_id" integer NOT NULL,
	"event_id" varchar(255) NOT NULL,
	"buyer_address" varchar(42) NOT NULL,
	"status" "venue_entry_status" NOT NULL,
	"reason" text,
	"scanned_by" varchar(42) NOT NULL,
	"scanned_at" timestamp NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "oracle_logs" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"request_type" "oracle_request_type" NOT NULL,
	"parameters" jsonb NOT NULL,
	"region" varchar(255),
	"result" "oracle_result" NOT NULL,
	"response_data" jsonb,
	"signature" text,
	"error" text,
	"timestamp" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "sessions" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"refresh_token" varchar(500) NOT NULL,
	"access_token" varchar(500) NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "organizer_analytics" (
	"user_id" varchar(255) PRIMARY KEY NOT NULL,
	"total_events" integer DEFAULT 0 NOT NULL,
	"active_events" integer DEFAULT 0 NOT NULL,
	"completed_events" integer DEFAULT 0 NOT NULL,
	"cancelled_events" integer DEFAULT 0 NOT NULL,
	"total_tickets_sold" integer DEFAULT 0 NOT NULL,
	"total_revenue" bigint DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "user_analytics" (
	"user_id" varchar(255) PRIMARY KEY NOT NULL,
	"total_tickets_purchased" integer DEFAULT 0 NOT NULL,
	"total_spent" bigint DEFAULT 0 NOT NULL,
	"events_attended" integer DEFAULT 0 NOT NULL,
	"upcoming_events" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE "user_settings" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"privacy" jsonb DEFAULT '{"showAddress":true,"analytics":true}'::jsonb NOT NULL,
	"advanced" jsonb DEFAULT '{"gasSpeed":"medium","txTimeout":300}'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_settings_user_id_unique" UNIQUE("user_id")
);

CREATE TABLE "users" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"wallet_address" varchar(42),
	"full_name" varchar(255),
	"display_name" varchar(255),
	"email" varchar(255) NOT NULL,
	"password_hash" varchar(255) NOT NULL,
	"phone" varchar(50),
	"avatar_url" text,
	"ens_name" varchar(255),
	"role" "user_role" DEFAULT 'BUYER' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"is_email_verified" boolean DEFAULT false NOT NULL,
	CONSTRAINT "users_wallet_address_unique" UNIQUE("wallet_address"),
	CONSTRAINT "users_email_unique" UNIQUE("email")
);

CREATE TABLE "verification_tokens" (
	"id" varchar(255) PRIMARY KEY NOT NULL,
	"user_id" varchar(255) NOT NULL,
	"token" varchar(255) NOT NULL,
	"type" "verification_token_type" NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);

-- ============================================================================
-- ADD FOREIGN KEY CONSTRAINTS
-- ============================================================================

ALTER TABLE "analytics" ADD CONSTRAINT "analytics_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "event_analytics" ADD CONSTRAINT "event_analytics_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "event_images" ADD CONSTRAINT "event_images_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "event_organizations" ADD CONSTRAINT "event_organizations_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "event_organizations" ADD CONSTRAINT "event_organizations_organizer_id_users_id_fk" FOREIGN KEY ("organizer_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "events" ADD CONSTRAINT "events_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "events" ADD CONSTRAINT "events_organizer_id_users_id_fk" FOREIGN KEY ("organizer_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "ticket_tiers" ADD CONSTRAINT "ticket_tiers_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_tier_id_ticket_tiers_id_fk" FOREIGN KEY ("tier_id") REFERENCES "public"."ticket_tiers"("id") ON DELETE restrict ON UPDATE no action;
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "tier_analytics" ADD CONSTRAINT "tier_analytics_tier_id_ticket_tiers_id_fk" FOREIGN KEY ("tier_id") REFERENCES "public"."ticket_tiers"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "tier_analytics" ADD CONSTRAINT "tier_analytics_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "transactions" ADD CONSTRAINT "transactions_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "venue_entries" ADD CONSTRAINT "venue_entries_token_id_tickets_token_id_fk" FOREIGN KEY ("token_id") REFERENCES "public"."tickets"("token_id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "venue_entries" ADD CONSTRAINT "venue_entries_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "organizer_analytics" ADD CONSTRAINT "organizer_analytics_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "user_analytics" ADD CONSTRAINT "user_analytics_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "user_settings" ADD CONSTRAINT "user_settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "verification_tokens" ADD CONSTRAINT "verification_tokens_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;

-- ============================================================================
-- ANALYTICS TRIGGERS
-- ============================================================================

-- Function: Update event and tier analytics when ticket is created
CREATE OR REPLACE FUNCTION update_analytics_on_ticket_create()
RETURNS TRIGGER AS $$
BEGIN
    -- Update tier analytics
    UPDATE tier_analytics
    SET 
        tickets_sold = tickets_sold + 1,
        revenue_generated = revenue_generated + NEW.purchase_price,
        updated_at = NOW()
    WHERE tier_id = NEW.tier_id;

    -- Update event analytics
    UPDATE event_analytics
    SET 
        tickets_sold = tickets_sold + 1,
        tickets_available = tickets_available - 1,
        total_revenue = total_revenue + NEW.purchase_price,
        updated_at = NOW()
    WHERE event_id = NEW.event_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: On ticket INSERT
DROP TRIGGER IF EXISTS trigger_update_analytics_on_ticket_create ON tickets;
CREATE TRIGGER trigger_update_analytics_on_ticket_create
    AFTER INSERT ON tickets
    FOR EACH ROW
    EXECUTE FUNCTION update_analytics_on_ticket_create();

-- Function: Update event and tier analytics when ticket is deleted/refunded
CREATE OR REPLACE FUNCTION update_analytics_on_ticket_delete()
RETURNS TRIGGER AS $$
BEGIN
    -- Update tier analytics
    UPDATE tier_analytics
    SET 
        tickets_sold = GREATEST(tickets_sold - 1, 0),
        revenue_generated = GREATEST(revenue_generated - OLD.purchase_price, 0),
        updated_at = NOW()
    WHERE tier_id = OLD.tier_id;

    -- Update event analytics
    UPDATE event_analytics
    SET 
        tickets_sold = GREATEST(tickets_sold - 1, 0),
        tickets_available = tickets_available + 1,
        total_revenue = GREATEST(total_revenue - OLD.purchase_price, 0),
        updated_at = NOW()
    WHERE event_id = OLD.event_id;

    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Trigger: On ticket DELETE
DROP TRIGGER IF EXISTS trigger_update_analytics_on_ticket_delete ON tickets;
CREATE TRIGGER trigger_update_analytics_on_ticket_delete
    AFTER DELETE ON tickets
    FOR EACH ROW
    EXECUTE FUNCTION update_analytics_on_ticket_delete();

-- Function: Update organizer analytics when event is confirmed
CREATE OR REPLACE FUNCTION update_organizer_analytics_on_event_confirm()
RETURNS TRIGGER AS $$
BEGIN
    -- Only update if status changed from DRAFT to ACTIVE
    IF OLD.status = 'DRAFT' AND NEW.status = 'ACTIVE' THEN
        -- Update organizer analytics
        UPDATE organizer_analytics
        SET 
            total_events = total_events + 1,
            active_events = active_events + 1,
            updated_at = NOW()
        WHERE user_id = NEW.organizer_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: On event status UPDATE
DROP TRIGGER IF EXISTS trigger_update_organizer_analytics_on_event_confirm ON events;
CREATE TRIGGER trigger_update_organizer_analytics_on_event_confirm
    AFTER UPDATE OF status ON events
    FOR EACH ROW
    EXECUTE FUNCTION update_organizer_analytics_on_event_confirm();

-- Function: Update organizer analytics when event is cancelled
CREATE OR REPLACE FUNCTION update_organizer_analytics_on_event_cancel()
RETURNS TRIGGER AS $$
BEGIN
    -- Only update if status changed to CANCELLED
    IF NEW.status = 'CANCELLED' AND OLD.status != 'CANCELLED' THEN
        -- Update organizer analytics
        UPDATE organizer_analytics
        SET 
            active_events = GREATEST(active_events - 1, 0),
            cancelled_events = cancelled_events + 1,
            updated_at = NOW()
        WHERE user_id = NEW.organizer_id;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: On event cancellation
DROP TRIGGER IF EXISTS trigger_update_organizer_analytics_on_event_cancel ON events;
CREATE TRIGGER trigger_update_organizer_analytics_on_event_cancel
    AFTER UPDATE OF status ON events
    FOR EACH ROW
    EXECUTE FUNCTION update_organizer_analytics_on_event_cancel();

-- Function: Initialize event analytics when tiers are created
CREATE OR REPLACE FUNCTION ensure_event_analytics_capacity()
RETURNS TRIGGER AS $$
BEGIN
    -- Update event analytics to include new tier capacity
    UPDATE event_analytics
    SET 
        tickets_available = tickets_available + NEW.max_capacity,
        updated_at = NOW()
    WHERE event_id = NEW.event_id;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger: On tier INSERT (safeguard)
DROP TRIGGER IF EXISTS trigger_ensure_event_analytics_capacity ON ticket_tiers;
CREATE TRIGGER trigger_ensure_event_analytics_capacity
    AFTER INSERT ON ticket_tiers
    FOR EACH ROW
    EXECUTE FUNCTION ensure_event_analytics_capacity();
