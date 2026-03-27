from database.db import db
from datetime import datetime

class Complaint(db.Model):
    __tablename__ = 'complaints'

    complaint_id = db.Column(db.Integer, primary_key=True)
    student_id   = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    title        = db.Column(db.String(200), nullable=False)
    description  = db.Column(db.Text, nullable=False)
    category     = db.Column(db.Enum('plumbing','electrical','furniture','cleanliness','security','internet','other'), default='other')
    priority     = db.Column(db.Enum('low','medium','high','urgent'), default='medium')
    status       = db.Column(db.Enum('pending','in_progress','resolved','rejected'), default='pending')
    assigned_to  = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=True)
    resolution   = db.Column(db.Text)
    attachment   = db.Column(db.String(255))
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at   = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    student      = db.relationship('Student', back_populates='complaints')
    assignee     = db.relationship('User', foreign_keys=[assigned_to])

    def to_dict(self):
        return {
            'complaint_id': self.complaint_id,
            'student_id':   self.student_id,
            'student_name': self.student.user.name if self.student else None,
            'title':        self.title,
            'description':  self.description,
            'category':     self.category,
            'priority':     self.priority,
            'status':       self.status,
            'assigned_to':  self.assigned_to,
            'resolution':   self.resolution,
            'attachment':   self.attachment,
            'created_at':   self.created_at.isoformat(),
            'updated_at':   self.updated_at.isoformat(),
        }
