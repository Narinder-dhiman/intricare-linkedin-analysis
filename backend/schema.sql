-- ============================================================================
-- SQL Schema for Intricare Campaign Manager (Supabase PostgreSQL)
-- ============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. CAMPAIGNS TABLE
CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL CHECK (status IN ('Active', 'Paused', 'Draft', 'Completed')),
    type VARCHAR(50) NOT NULL CHECK (type IN ('Email', 'SMS', 'Push', 'WhatsApp')),
    audience_count INTEGER DEFAULT 0,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. AUDIENCES TABLE (Lookalike & Segments)
CREATE TABLE audiences (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    size INTEGER DEFAULT 0,
    match_score INTEGER CHECK (match_score >= 0 AND match_score <= 100),
    is_selected BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. FIELD MAPPINGS TABLE
CREATE TABLE field_mappings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    source_field VARCHAR(100) NOT NULL UNIQUE,
    destination_field VARCHAR(100) DEFAULT '',
    status VARCHAR(50) NOT NULL CHECK (status IN ('mapped', 'unmapped', 'error')),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. UPLOADED FILES TABLE
CREATE TABLE uploaded_files (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    size_label VARCHAR(50) NOT NULL,
    row_count INTEGER DEFAULT 0,
    status VARCHAR(50) NOT NULL CHECK (status IN ('uploaded', 'processing', 'done', 'error')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Seed Data (Initial mockup records to match current frontend layout)
-- ============================================================================

-- Seed Campaigns
INSERT INTO campaigns (name, status, type, audience_count, start_date, end_date) VALUES
('Summer Sale 2026', 'Active', 'Email', 15420, '2026-06-01', '2026-08-31'),
('Product Launch', 'Active', 'SMS', 8930, '2026-07-01', '2026-07-15'),
('Holiday Promo', 'Draft', 'Push', 0, '2026-12-01', '2026-12-25'),
('Re-engagement Flow', 'Paused', 'Email', 5200, '2026-05-15', '2026-06-30'),
('Welcome Series', 'Completed', 'Email', 22100, '2026-01-01', '2026-03-31');

-- Seed Audiences
INSERT INTO audiences (name, size, match_score, is_selected) VALUES
('High Value Customers', 12500, 92, FALSE),
('Frequent Buyers', 8900, 87, FALSE),
('Newsletter Subscribers', 25000, 78, FALSE),
('Cart Abandoners', 6700, 85, FALSE),
('App Users - Active', 15300, 90, FALSE),
('Social Media Engaged', 19200, 72, FALSE),
('First Time Visitors', 31000, 65, FALSE),
('Premium Members', 4200, 95, FALSE);

-- Seed Field Mappings
INSERT INTO field_mappings (source_field, destination_field, status) VALUES
('email_address', 'Email', 'mapped'),
('first_name', 'First Name', 'mapped'),
('last_name', 'Last Name', 'mapped'),
('phone_number', 'Phone', 'mapped'),
('dob', 'Date of Birth', 'mapped'),
('city', 'City', 'unmapped'),
('custom_field_1', '', 'unmapped'),
('purchase_amount', '', 'error');

-- Seed Uploaded Files
INSERT INTO uploaded_files (name, size_label, row_count, status) VALUES
('customers_june_2026.csv', '2.4 MB', 15420, 'done'),
('newsletter_subscribers.csv', '1.1 MB', 8930, 'done');

-- ============================================================================
-- Row-Level Security (RLS) & Trigger Updates (Optional for Production)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE audiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE field_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE uploaded_files ENABLE ROW LEVEL SECURITY;

-- Allow public read/write access (modify this policy for secure production auth!)
CREATE POLICY "Public Read/Write Access" ON campaigns FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Read/Write Access" ON audiences FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Read/Write Access" ON field_mappings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public Read/Write Access" ON uploaded_files FOR ALL USING (true) WITH CHECK (true);
