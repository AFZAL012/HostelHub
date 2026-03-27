/**
 * Data mapper utilities — normalize API responses to consistent frontend shapes.
 * Centralizes field name fixes so pages don't each need to handle inconsistencies.
 */

/** Normalize a leave record from the API */
export const mapLeave = (l) => ({
  ...l,
  // alias inconsistent field names
  from_date: l.from_date || l.start_date,
  to_date:   l.to_date   || l.end_date,
});

/** Normalize a student record from the API */
export const mapStudent = (s) => ({
  ...s,
  name:  s.name  || s.user_name,
  email: s.email || s.user_email,
});

/** Normalize a room record from the API */
export const mapRoom = (r) => ({
  ...r,
  block: r.block || r.block_name,
  room_number: r.room_number ? String(r.room_number) : '',
});
