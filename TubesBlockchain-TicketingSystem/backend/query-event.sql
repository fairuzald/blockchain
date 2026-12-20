SELECT 
    e.id as event_id,
    e.name,
    e.blockchain_event_id,
    e.tax_rate,
    t.id as tier_id,
    t.tier_name,
    t.price,
    t.max_capacity,
    ta.tickets_sold
FROM events e
LEFT JOIN ticket_tiers t ON e.id = t.event_id
LEFT JOIN tier_analytics ta ON t.id = ta.tier_id
WHERE e.id = 'evt_vjjoqCX5PUqO9VI6VyHbv';
