from database.db import db
from datetime import datetime

class EntryExit(db.Model):
    __tablename__ = 'entry_exit'

    record_id    = db.Column(db.Integer, primary_key=True)
    student_id   = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    entry_type   = db.Column(db.Enum('entry','exit'), nullable=False)
    method       = db.Column(db.Enum('qr_scan','manual'), default='manual')
    timestamp    = db.Column(db.DateTime, default=datetime.utcnow)
    logged_by    = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=True)
    remarks      = db.Column(db.String(255))

    student      = db.relationship('Student', back_populates='entry_exits')
    guard        = db.relationship('User', foreign_keys=[logged_by])

    def to_dict(self):
        return {
            'record_id':  self.record_id,
            'student_id': self.student_id,
            'student_name': self.student.user.name if self.student else None,
            'roll_number':  self.student.roll_number if self.student else None,
            'entry_type': self.entry_type,
            'method':     self.method,
            'timestamp':  self.timestamp.isoformat(),
            'remarks':    self.remarks,
        }
