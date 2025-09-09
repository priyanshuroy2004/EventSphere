-- Enable Row Level Security on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles" ON public.profiles
  FOR SELECT USING (true);

CREATE POLICY "Users can update their own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Categories policies (public read, admin write)
CREATE POLICY "Anyone can view categories" ON public.categories
  FOR SELECT USING (true);

CREATE POLICY "Only admins can manage categories" ON public.categories
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Events policies
CREATE POLICY "Anyone can view upcoming events" ON public.events
  FOR SELECT USING (true);

CREATE POLICY "Organizers can create events" ON public.events
  FOR INSERT WITH CHECK (
    auth.uid() = organizer_id AND
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('organizer', 'admin')
    )
  );

CREATE POLICY "Organizers can update their own events" ON public.events
  FOR UPDATE USING (
    auth.uid() = organizer_id AND
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('organizer', 'admin')
    )
  );

CREATE POLICY "Organizers can delete their own events" ON public.events
  FOR DELETE USING (
    auth.uid() = organizer_id AND
    EXISTS (
      SELECT 1 FROM public.profiles 
      WHERE id = auth.uid() AND role IN ('organizer', 'admin')
    )
  );

-- Registrations policies
CREATE POLICY "Users can view their own registrations" ON public.registrations
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Organizers can view registrations for their events" ON public.registrations
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE id = event_id AND organizer_id = auth.uid()
    )
  );

CREATE POLICY "Users can register for events" ON public.registrations
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can cancel their own registrations" ON public.registrations
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own registrations" ON public.registrations
  FOR DELETE USING (auth.uid() = user_id);

-- Feedback policies
CREATE POLICY "Users can view feedback for events they're registered for" ON public.feedback
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.registrations 
      WHERE user_id = auth.uid() AND event_id = feedback.event_id
    ) OR
    EXISTS (
      SELECT 1 FROM public.events 
      WHERE id = event_id AND organizer_id = auth.uid()
    )
  );

CREATE POLICY "Users can create feedback for events they attended" ON public.feedback
  FOR INSERT WITH CHECK (
    auth.uid() = user_id AND
    EXISTS (
      SELECT 1 FROM public.registrations 
      WHERE user_id = auth.uid() AND event_id = feedback.event_id AND status = 'attended'
    )
  );

CREATE POLICY "Users can update their own feedback" ON public.feedback
  FOR UPDATE USING (auth.uid() = user_id);
