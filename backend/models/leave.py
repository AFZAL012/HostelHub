from database.db import db
from datetime import datetime

class LeaveRequest(db.Model):
    __tablename__ = 'leave_requests'

    leave_id     = db.Column(db.Integer, primary_key=True)
    student_id   = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    leave_type   = db.Column(db.Enum('home_visit','medical','emergency','other'), default='home_visit')
    from_date    = db.Column(db.Date, nullable=False)
    to_date      = db.Column(db.Date, nullable=False)
    reason       = db.Column(db.Text, nullable=False)
    destination  = db.Column(db.String(255))
    contact_during_leave = db.Column(db.String(15))
    status       = db.Column(db.Enum('pending','approved','rejected'), default='pending')
    reviewed_by  = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=True)
    review_note  = db.Column(db.Text)
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)
    reviewed_at  = db.Column(db.DateTime)

    student      = db.relationship('Student', back_populates='leaves')
    reviewer     = db.relationship('User', foreign_keys=[reviewed_by])

    def to_dict(self):
        return {
            'leave_id':     self.leave_id,
            'student_id':   self.student_id,
            'student_name': self.student.user.name if self.student else None,
            'leave_type':   self.leave_type,
            'from_date':    str(self.from_date) if self.from_date else None,
            'to_date':      str(self.to_date) if self.to_date else None,
            'reason':       self.reason,
            'destination':  self.destination,
            'status':       self.status,
            'review_note':  self.review_note,
            'created_at':   self.created_at.isoformat() if self.created_at else None,
        }
