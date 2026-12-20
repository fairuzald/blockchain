CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TYPE user_role AS ENUM ('BUYER', 'ORGANIZER', 'VENUE', 'ADMIN');

CREATE TYPE event_status AS ENUM ('DRAFT', 'ACTIVE', 'SOLD_OUT', 'CANCELLED', 'COMPLETED');

CREATE TYPE ticket_status AS ENUM ('VALID', 'USED', 'EXPIRED', 'CANCELLED');

CREATE TYPE transaction_type AS ENUM ('PURCHASE', 'REFUND', 'TRANSFER_IN', 'TRANSFER_OUT');

CREATE TYPE transaction_status AS ENUM ('PENDING', 'COMPLETED', 'FAILED', 'CANCELLED');

CREATE TYPE venue_entry_status AS ENUM ('ADMITTED', 'REJECTED');

CREATE TYPE oracle_request_type AS ENUM ('TAX_RATE', 'VENUE_VERIFICATION', 'ARTIST_VERIFICATION');

CREATE TYPE oracle_result AS ENUM ('SUCCESS', 'FAILURE');

CREATE TYPE theme_type AS ENUM ('light', 'dark', 'system');

CREATE TYPE language_type AS ENUM ('en', 'id');

CREATE TYPE gas_speed AS ENUM ('slow', 'medium', 'fast');

-- TABLE: users
CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY,
    wallet_address VARCHAR(42) NOT NULL UNIQUE,
    full_name VARCHAR(255),
    display_name VARCHAR(255), -- Only visible for organizer
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(50),
    avatar_url TEXT,
    ens_name VARCHAR(255), -- ETH Name Service
    role user_role NOT NULL DEFAULT 'BUYER',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    is_email_verified BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TYPE verification_token_type AS ENUM ('EMAIL_VERIFICATION', 'PASSWORD_RESET');

CREATE TABLE verification_tokens (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    user_id VARCHAR(255) NOT NULL,
    token VARCHAR(255) NOT NULL,
    type verification_token_type NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_verification_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE user_analytics (
    user_id VARCHAR(255) PRIMARY KEY,
    total_tickets_purchased INTEGER NOT NULL DEFAULT 0,
    total_spent BIGINT NOT NULL DEFAULT 0,
    events_attended INTEGER NOT NULL DEFAULT 0,
    upcoming_events INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_analytics_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE organizer_analytics (
    user_id VARCHAR(255) PRIMARY KEY,
    total_events INTEGER NOT NULL DEFAULT 0,
    active_events INTEGER NOT NULL DEFAULT 0,
    completed_events INTEGER NOT NULL DEFAULT 0,
    cancelled_events INTEGER NOT NULL DEFAULT 0,
    total_tickets_sold INTEGER NOT NULL DEFAULT 0,
    total_revenue BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_organizer_analytics_organizer FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE sessions (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    user_id VARCHAR(255) NOT NULL,
    refresh_token VARCHAR(255) NOT NULL,
    access_token VARCHAR(255) NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- TABLE: categories
CREATE TABLE categories (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    name VARCHAR(255) NOT NULL UNIQUE,
    icon_url TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- TABLE: events
CREATE TABLE events (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    blockchain_event_id INTEGER UNIQUE,
    name VARCHAR(500) NOT NULL,
    description TEXT,
    venue VARCHAR(500) NOT NULL, -- Eg: "Gedung A"
    city VARCHAR(255) NOT NULL,
    address TEXT,
    category_id VARCHAR(255) NOT NULL,
    event_start_date_time TIMESTAMP NOT NULL,
    event_end_date_time TIMESTAMP NOT NULL,
    tax_rate DECIMAL(5,2) NOT NULL CHECK (tax_rate >= 0 AND tax_rate <= 100),
    organizer_id VARCHAR(255) NOT NULL,
    ipfs_metadata_hash TEXT,
    status event_status NOT NULL DEFAULT 'DRAFT',
    is_featured BOOLEAN NOT NULL DEFAULT FALSE, -- Only can modify by admin
    tx_hash VARCHAR(66),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_events_category FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
    CONSTRAINT fk_events_organizer FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_events_dates CHECK (event_end_date_time > event_start_date_time)
);

CREATE TABLE event_organizations (
    event_id VARCHAR(255) NOT NULL,
    organizer_id VARCHAR(255) NOT NULL,
    venue_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_event_organizations_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT fk_event_organizations_organizer FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- TABLE: event_images
CREATE TABLE event_images (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    event_id VARCHAR(255) NOT NULL,
    image_url TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    alt_text VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_event_images_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- TABLE: ticket_tiers
CREATE TABLE ticket_tiers (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    event_id VARCHAR(255) NOT NULL,
    tier_name VARCHAR(255) NOT NULL,
    description TEXT,
    price BIGINT NOT NULL CHECK (price >= 0),
    max_capacity INTEGER NOT NULL CHECK (max_capacity > 0),
    requires_seat BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    sale_start_date TIMESTAMP,
    sale_end_date TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ticket_tiers_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT chk_tier_sale_dates CHECK (sale_end_date IS NULL OR sale_start_date IS NULL OR sale_end_date >= sale_start_date)
);

-- TABLE: tickets
CREATE TABLE tickets (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    token_id INTEGER NOT NULL UNIQUE,
    event_id VARCHAR(255) NOT NULL,
    tier_id VARCHAR(255) NOT NULL,
    owner_id VARCHAR(255) NOT NULL,
    purchase_price BIGINT NOT NULL CHECK (purchase_price >= 0),
    seat_number VARCHAR(50),
    seat_row VARCHAR(50),
    seat_section VARCHAR(50),
    qr_code_url TEXT NOT NULL,
    metadata_uri TEXT,
    is_used BOOLEAN NOT NULL DEFAULT FALSE,
    used_at TIMESTAMP,
    tx_hash VARCHAR(66) NOT NULL,
    status ticket_status NOT NULL DEFAULT 'VALID',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tickets_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT fk_tickets_tier FOREIGN KEY (tier_id) REFERENCES ticket_tiers(id) ON DELETE RESTRICT,
    CONSTRAINT fk_tickets_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_tickets_used CHECK ((is_used = TRUE AND used_at IS NOT NULL) OR (is_used = FALSE)),
    CONSTRAINT uq_tickets_seat UNIQUE (event_id, tier_id, seat_number, seat_row, seat_section)
);

-- TABLE: event_analytics
CREATE TABLE event_analytics (
    event_id VARCHAR(255) PRIMARY KEY,
    tickets_sold INTEGER NOT NULL DEFAULT 0,
    tickets_available INTEGER NOT NULL DEFAULT 0,
    total_revenue BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_event_analytics_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- TABLE: tier_analytics
CREATE TABLE tier_analytics (
    tier_id VARCHAR(255) PRIMARY KEY,
    event_id VARCHAR(255) NOT NULL,
    tickets_sold INTEGER NOT NULL DEFAULT 0,
    revenue_generated BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_tier_analytics_tier FOREIGN KEY (tier_id) REFERENCES ticket_tiers(id) ON DELETE CASCADE,
    CONSTRAINT fk_tier_analytics_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- TABLE: transactions
CREATE TABLE transactions (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    tx_hash VARCHAR(66) NOT NULL UNIQUE,
    user_id VARCHAR(255) NOT NULL,
    event_id VARCHAR(255),
    ticket_id VARCHAR(255),
    token_id INTEGER,
    type transaction_type NOT NULL,
    amount BIGINT NOT NULL CHECK (amount >= 0),
    status transaction_status NOT NULL DEFAULT 'PENDING',
    from_address VARCHAR(42) NOT NULL,
    to_address VARCHAR(42) NOT NULL,
    block_number BIGINT,
    gas_used BIGINT,
    gas_fee BIGINT,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_transactions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_transactions_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE SET NULL,
    CONSTRAINT fk_transactions_ticket FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE SET NULL
);

-- TABLE: venue_entries
CREATE TABLE venue_entries (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    token_id INTEGER NOT NULL,
    event_id VARCHAR(255) NOT NULL,
    buyer_address VARCHAR(42) NOT NULL,
    status venue_entry_status NOT NULL,
    reason TEXT,
    scanned_by VARCHAR(42) NOT NULL,
    scanned_at TIMESTAMP NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_venue_entries_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT fk_venue_entries_ticket FOREIGN KEY (token_id) REFERENCES tickets(token_id) ON DELETE CASCADE
);

-- TABLE: oracle_logs
CREATE TABLE oracle_logs (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    request_type oracle_request_type NOT NULL,
    parameters JSONB NOT NULL,
    region VARCHAR(255),
    result oracle_result NOT NULL,
    response_data JSONB,
    signature TEXT,
    error TEXT,
    timestamp TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- TABLE: user_settings
CREATE TABLE user_settings (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    user_id VARCHAR(255) NOT NULL UNIQUE,
    privacy JSONB NOT NULL DEFAULT '{"showAddress": true, "analytics": true}',
    advanced JSONB NOT NULL DEFAULT '{"gasSpeed": "medium", "txTimeout": 300}',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_user_settings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- TABLE: analytics (daily/historical analytics with tier breakdown)
CREATE TABLE analytics (
    id VARCHAR(255) PRIMARY KEY DEFAULT uuid_generate_v4()::text,
    event_id VARCHAR(255) NOT NULL,
    date DATE NOT NULL,
    tickets_sold INTEGER NOT NULL DEFAULT 0,
    revenue BIGINT NOT NULL DEFAULT 0,
    page_views INTEGER NOT NULL DEFAULT 0,
    unique_visitors INTEGER NOT NULL DEFAULT 0,
    conversion_rate DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    hourly_distribution JSONB NOT NULL DEFAULT '{}',
    tier_breakdown JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_analytics_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    CONSTRAINT uq_analytics_event_date UNIQUE (event_id, date)
);
