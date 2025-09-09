-- Insert default categories
INSERT INTO public.categories (name, description, color) VALUES
  ('Technology', 'Tech talks, workshops, and coding events', '#3B82F6'),
  ('Cultural', 'Cultural events, festivals, and celebrations', '#EF4444'),
  ('Sports', 'Sports competitions, tournaments, and fitness events', '#10B981'),
  ('Academic', 'Lectures, seminars, and educational workshops', '#8B5CF6'),
  ('Social', 'Networking events, meetups, and social gatherings', '#F59E0B')
ON CONFLICT (name) DO NOTHING;
