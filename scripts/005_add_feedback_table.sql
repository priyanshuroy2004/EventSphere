-- Create event_feedback table for collecting user feedback after events
CREATE TABLE IF NOT EXISTS event_feedback (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    feedback TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(event_id, user_id)
);

-- Enable RLS on event_feedback table
ALTER TABLE event_feedback ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only create feedback for events they attended
CREATE POLICY "Users can create feedback for attended events" ON event_feedback
    FOR INSERT WITH CHECK (
        auth.uid() = user_id AND
        EXISTS (
            SELECT 1 FROM registrations 
            WHERE registrations.user_id = auth.uid() 
            AND registrations.event_id = event_feedback.event_id 
            AND registrations.status = 'attended'
        )
    );

-- Policy: Users can view their own feedback
CREATE POLICY "Users can view own feedback" ON event_feedback
    FOR SELECT USING (auth.uid() = user_id);

-- Policy: Users can update their own feedback
CREATE POLICY "Users can update own feedback" ON event_feedback
    FOR UPDATE USING (auth.uid() = user_id);

-- Policy: Event organizers can view feedback for their events
CREATE POLICY "Organizers can view event feedback" ON event_feedback
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM events 
            WHERE events.id = event_feedback.event_id 
            AND events.organizer_id = auth.uid()
        )
    );

-- Create updated_at trigger for event_feedback
CREATE OR REPLACE FUNCTION update_event_feedback_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_event_feedback_updated_at
    BEFORE UPDATE ON event_feedback
    FOR EACH ROW
    EXECUTE FUNCTION update_event_feedback_updated_at();
