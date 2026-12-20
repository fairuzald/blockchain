-- Consolidated Migration: All Schema Updates
-- This migration file applies all necessary schema changes in one go

BEGIN;

-- Change tax_rate from decimal to integer (basis points)
-- Multiply existing percentage values by 100 to convert to basis points
DO $$
BEGIN
    -- Only alter if column exists and is not already integer
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'events' 
        AND column_name = 'tax_rate' 
        AND data_type != 'integer'
    ) THEN
        ALTER TABLE events 
        ALTER COLUMN tax_rate TYPE integer 
        USING (CASE 
            WHEN tax_rate < 100 THEN (tax_rate * 100)::integer  -- Convert percentage to basis points
            ELSE tax_rate::integer  -- Already in correct format
        END);
    END IF;
END $$;

COMMIT;

-- Note: BigInt columns are already properly typed in the schema
-- The mode: 'bigint' change in Drizzle schema ensures proper TypeScript typing
-- No database migration needed since PostgreSQL bigint is already the correct type
