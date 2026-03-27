from database.db import db
from datetime import datetime

class Block(db.Model):
    __tablename__ = 'blocks'

    block_id   = db.Column(db.Integer, primary_key=True)
    name       = db.Column(db.String(50), unique=True, nullable=False)
    total_rooms= db.Column(db.Integer, default=0)
    warden_id  = db.Column(db.Integer, db.ForeignKey('users.user_id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    rooms      = db.relationship('Room', back_populates='block', cascade='all,delete')
    warden     = db.relationship('User', foreign_keys=[warden_id])

    def to_dict(self):
        return {
            'block_id':    self.block_id,
            'name':        self.name,
            'total_rooms': self.total_rooms,
            'warden_id':   self.warden_id,
        }

class Room(db.Model):
    __tablename__ = 'rooms'

    room_id    = db.Column(db.Integer, primary_key=True)
    room_number= db.Column(db.String(20), nullable=False)
    block_id   = db.Column(db.Integer, db.ForeignKey('blocks.block_id'), nullable=False)
    capacity   = db.Column(db.Integer, nullable=False, default=2)
    occupied   = db.Column(db.Integer, default=0)
    room_type  = db.Column(db.Enum('single','double','triple','dormitory'), default='double')
    floor      = db.Column(db.Integer, default=1)
    monthly_fee= db.Column(db.Float, default=3000.0)
    amenities  = db.Column(db.Text)                 # JSON-like string
    status     = db.Column(db.Enum('available','full','maintenance'), default='available')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    block      = db.relationship('Block', back_populates='rooms')
    students   = db.relationship('Student', back_populates='room')

    def to_dict(self):
        return {
            'room_id':     self.room_id,
            'room_number': self.room_number,
            'block_id':    self.block_id,
            'block_name':  self.block.name if self.block else None,
            'capacity':    self.capacity,
            'occupied':    self.occupied,
            'available':   self.capacity - self.occupied,
            'room_type':   self.room_type,
            'floor':       self.floor,
            'monthly_fee': self.monthly_fee,
            'status':      self.status,
        }

class RoomAllocationRequest(db.Model):
    __tablename__ = 'room_allocation_requests'

    request_id        = db.Column(db.Integer, primary_key=True)
    student_id        = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    preferred_room_id = db.Column(db.Integer, db.ForeignKey('rooms.room_id'), nullable=True)
    preferred_block_id= db.Column(db.Integer, db.ForeignKey('blocks.block_id'), nullable=True)
    reason            = db.Column(db.String(255))
    status            = db.Column(db.Enum('pending', 'approved', 'rejected'), default='pending')
    created_at        = db.Column(db.DateTime, default=datetime.utcnow)

    student           = db.relationship('Student', backref='room_requests')
    room              = db.relationship('Room', foreign_keys=[preferred_room_id])
    block             = db.relationship('Block', foreign_keys=[preferred_block_id])

    def to_dict(self):
        return {
            'request_id':        self.request_id,
            'student_id':        self.student_id,
            'student_name':      self.student.user.name if self.student and self.student.user else 'Unknown',
            'roll_number':       self.student.roll_number if self.student else None,
            'preferred_room_id': self.preferred_room_id,
            'preferred_room_num':self.room.room_number if self.room else None,
            'preferred_block_id':self.preferred_block_id,
            'preferred_block_name':self.block.name if self.block else None,
            'reason':            self.reason,
            'status':            self.status,
            'created_at':        self.created_at.isoformat() if self.created_at else None
        }
