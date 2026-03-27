from database.db import db
from datetime import datetime

class Student(db.Model):
    __tablename__ = 'students'

    student_id    = db.Column(db.Integer, primary_key=True)
    user_id       = db.Column(db.Integer, db.ForeignKey('users.user_id'), unique=True, nullable=False)
    roll_number   = db.Column(db.String(30), unique=True, nullable=False)
    course        = db.Column(db.String(100))
    branch        = db.Column(db.String(100))
    year          = db.Column(db.Integer)
    room_id       = db.Column(db.Integer, db.ForeignKey('rooms.room_id'), nullable=True)
    guardian_name = db.Column(db.String(100))
    guardian_phone= db.Column(db.String(15))
    address       = db.Column(db.Text)
    qr_code_path  = db.Column(db.String(255))
    face_encoding = db.Column(db.Text)      # JSON encoded 128-d array
    admitted_on   = db.Column(db.DateTime, default=datetime.utcnow)
    is_active     = db.Column(db.Boolean, default=True)

    # Living Preferences for Compatibility Matching
    sleep_schedule = db.Column(db.String(20), default='flexible') # 'early_bird', 'night_owl', 'flexible'
    study_habits   = db.Column(db.String(20), default='flexible') # 'morning', 'late_night', 'flexible'
    cleanliness    = db.Column(db.Integer, default=3)           # 1-5 scale
    hobbies        = db.Column(db.String(255), default='')      # Comma separated tags

    user       = db.relationship('User', back_populates='student')
    room       = db.relationship('Room', back_populates='students')
    complaints = db.relationship('Complaint', back_populates='student', cascade='all,delete')
    leaves     = db.relationship('LeaveRequest', back_populates='student', cascade='all,delete')
    payments   = db.relationship('Payment', back_populates='student', cascade='all,delete')
    entry_exits= db.relationship('EntryExit', back_populates='student', cascade='all,delete')

    def to_dict(self):
        return {
            'student_id':    self.student_id,
            'user_id':       self.user_id,
            'name':          self.user.name if self.user else None,
            'email':         self.user.email if self.user else None,
            'roll_number':   self.roll_number,
            'course':        self.course,
            'branch':        self.branch,
            'year':          self.year,
            'room_id':       self.room_id,
            'room_number':   self.room.room_number if self.room else None,
            'block':         self.room.block.name if self.room and self.room.block else None,
            'guardian_name': self.guardian_name,
            'guardian_phone':self.guardian_phone,
            'qr_code_path':  self.qr_code_path,
            'admitted_on':   self.admitted_on.isoformat() if self.admitted_on else None,
            'is_active':     self.is_active,
            'preferences': {
                'sleep_schedule': self.sleep_schedule,
                'study_habits':   self.study_habits,
                'cleanliness':    self.cleanliness,
                'hobbies':        self.hobbies.split(',') if self.hobbies else []
            }
        }
