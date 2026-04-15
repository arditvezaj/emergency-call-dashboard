-- Emergency Reporting Dashboard Schema

-- Emergency Centers (profiles for dashboard users)
CREATE TABLE IF NOT EXISTS public.emergency_centers (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  country TEXT,
  postal_code TEXT,
  logo_uri TEXT,
  description TEXT,
  operating_hours TEXT,
  emergency_types TEXT[] DEFAULT ARRAY['fire', 'medical', 'police', 'natural_disaster', 'accident'],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Mobile App Users (reporters)
CREATE TABLE IF NOT EXISTS public.reporters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  avatar_url TEXT,
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Emergency Reports
CREATE TABLE IF NOT EXISTS public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES public.reporters(id) ON DELETE SET NULL,
  center_id UUID REFERENCES public.emergency_centers(id) ON DELETE SET NULL,
  report_type TEXT NOT NULL CHECK (report_type IN ('fire', 'medical', 'police', 'natural_disaster', 'accident', 'other')),
  severity TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'acknowledged', 'in_progress', 'resolved', 'closed')),
  title TEXT NOT NULL,
  description TEXT,
  location_address TEXT,
  location_lat DECIMAL(10, 8),
  location_lng DECIMAL(11, 8),
  media_urls TEXT[],
  notes TEXT,
  acknowledged_at TIMESTAMPTZ,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_id UUID REFERENCES public.emergency_centers(id) ON DELETE CASCADE,
  report_id UUID REFERENCES public.reports(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE public.emergency_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reporters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Emergency Centers Policies
CREATE POLICY "emergency_centers_select_own" ON public.emergency_centers 
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "emergency_centers_insert_own" ON public.emergency_centers 
  FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "emergency_centers_update_own" ON public.emergency_centers 
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "emergency_centers_delete_own" ON public.emergency_centers 
  FOR DELETE USING (auth.uid() = id);

-- Reporters Policies (centers can view all reporters)
CREATE POLICY "reporters_select_all" ON public.reporters 
  FOR SELECT USING (true);
CREATE POLICY "reporters_insert_all" ON public.reporters 
  FOR INSERT WITH CHECK (true);
CREATE POLICY "reporters_update_own" ON public.reporters 
  FOR UPDATE USING (auth.uid() = user_id);

-- Reports Policies
CREATE POLICY "reports_select_all" ON public.reports 
  FOR SELECT USING (true);
CREATE POLICY "reports_insert_all" ON public.reports 
  FOR INSERT WITH CHECK (true);
CREATE POLICY "reports_update_center" ON public.reports 
  FOR UPDATE USING (auth.uid() = center_id OR center_id IS NULL);

-- Notifications Policies
CREATE POLICY "notifications_select_own" ON public.notifications 
  FOR SELECT USING (auth.uid() = center_id);
CREATE POLICY "notifications_insert_all" ON public.notifications 
  FOR INSERT WITH CHECK (true);
CREATE POLICY "notifications_update_own" ON public.notifications 
  FOR UPDATE USING (auth.uid() = center_id);
CREATE POLICY "notifications_delete_own" ON public.notifications 
  FOR DELETE USING (auth.uid() = center_id);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_reports_created_at ON public.reports(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reports_status ON public.reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_severity ON public.reports(severity);
CREATE INDEX IF NOT EXISTS idx_reports_report_type ON public.reports(report_type);
CREATE INDEX IF NOT EXISTS idx_notifications_center_id ON public.notifications(center_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON public.notifications(is_read);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
DROP TRIGGER IF EXISTS update_emergency_centers_updated_at ON public.emergency_centers;
CREATE TRIGGER update_emergency_centers_updated_at
  BEFORE UPDATE ON public.emergency_centers
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_reporters_updated_at ON public.reporters;
CREATE TRIGGER update_reporters_updated_at
  BEFORE UPDATE ON public.reporters
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_reports_updated_at ON public.reports;
CREATE TRIGGER update_reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger to create notification when new report is created
CREATE OR REPLACE FUNCTION create_report_notification()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.notifications (center_id, report_id, title, message)
  SELECT 
    ec.id,
    NEW.id,
    'New Emergency Report: ' || NEW.title,
    'A new ' || NEW.severity || ' severity ' || NEW.report_type || ' report has been submitted.'
  FROM public.emergency_centers ec;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_report_created ON public.reports;
CREATE TRIGGER on_report_created
  AFTER INSERT ON public.reports
  FOR EACH ROW EXECUTE FUNCTION create_report_notification();

-- Enable realtime for reports and notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.reports;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
