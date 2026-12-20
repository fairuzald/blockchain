#!/bin/bash
# Apply analytics triggers to the database
# This script extracts and applies only the trigger portion of the migration

docker exec -i ticketing-postgres psql -U postgres -d ticketing_db <<'EOF'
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

-- Verify triggers
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public' 
ORDER BY event_object_table;
EOF

echo ""
echo "✅ Triggers applied successfully!"
