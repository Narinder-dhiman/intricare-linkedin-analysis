-- ============================================================================
-- SQL Schema Update for Intricare Campaign Manager (Figma Stats & Settings)
-- Run this script in your Supabase SQL Editor to support the new features.
-- ============================================================================

-- Alter Campaigns Table to add settings & metrics columns
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS timezone VARCHAR(100) DEFAULT 'USA Timezone';
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS active_days VARCHAR[] DEFAULT ARRAY['MON', 'TUE', 'WED', 'THU', 'SAT'];
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS time_range VARCHAR(100) DEFAULT '11:30 AM - 04:00 PM';
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS ai_assist_replies BOOLEAN DEFAULT FALSE;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS ai_assist_followups INTEGER DEFAULT 2;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS trigger_zapier BOOLEAN DEFAULT TRUE;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS trigger_events VARCHAR[] DEFAULT ARRAY['Response received'];
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS crm_status VARCHAR(50) DEFAULT 'Synced';
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS invites_sent INTEGER DEFAULT 265;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS reply_rate INTEGER DEFAULT 125;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS email_sent INTEGER DEFAULT 400;
ALTER TABLE campaigns ADD COLUMN IF NOT EXISTS daily_limit VARCHAR(50) DEFAULT '40 invites/day';

-- Optional: Seed a highly detailed campaign to matches the 'Tech Founder' stats mockup
INSERT INTO campaigns (
    name, status, type, audience_count, start_date, end_date,
    timezone, active_days, time_range, ai_assist_replies, ai_assist_followups,
    trigger_zapier, trigger_events, crm_status, invites_sent, reply_rate, email_sent, daily_limit
) VALUES (
    'Tech Founder', 'Active', 'Email', 200, '2026-01-08', '2026-12-31',
    'USA Timezone', ARRAY['MON', 'TUE', 'WED', 'THU', 'SAT'], '11:30 AM - 04:00 PM', FALSE, 2,
    TRUE, ARRAY['Response received'], 'Synced', 265, 125, 400, '40 invites/day'
) ON CONFLICT DO NOTHING;
