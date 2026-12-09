-- Optimistic locking for bookings: two electricians accepting the same booking
-- at the same moment can no longer both succeed.
ALTER TABLE bookings ADD COLUMN version bigint NOT NULL DEFAULT 0;
