-- Seed demo data for testing the dashboard
-- Note: In production, reporters would be created through the mobile app

-- Create some demo reporters (these would normally come from mobile app signups)
INSERT INTO reporters (id, full_name, email, phone, avatar_url) VALUES
  ('11111111-1111-1111-1111-111111111111', 'John Smith', 'john.smith@email.com', '+1-555-0101', NULL),
  ('22222222-2222-2222-2222-222222222222', 'Maria Garcia', 'maria.garcia@email.com', '+1-555-0102', NULL),
  ('33333333-3333-3333-3333-333333333333', 'David Johnson', 'david.j@email.com', '+1-555-0103', NULL),
  ('44444444-4444-4444-4444-444444444444', 'Sarah Williams', 'sarah.w@email.com', '+1-555-0104', NULL),
  ('55555555-5555-5555-5555-555555555555', 'Michael Brown', 'michael.b@email.com', '+1-555-0105', NULL)
ON CONFLICT (id) DO NOTHING;
