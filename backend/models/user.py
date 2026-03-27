from database.db import db
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

class User(db.Model):
    __tablename__ = 'users'

    user_id    = db.Column(db.Integer, primary_key=True)
    name       = db.Column(db.String(100), nullable=False)
    email      = db.Column(db.String(120), unique=True, nullable=False)
    password   = db.Column(db.String(256), nullable=False)
    role       = db.Column(db.Enum('admin','warden','student'), nullable=False, default='student')
    phone      = db.Column(db.String(15))
    avatar     = db.Column(db.String(255))          # profile picture path
    is_active  = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # relationships
    student    = db.relationship('Student', back_populates='user', uselist=False)
    notifications_sent = db.relationship('Notification', foreign_keys='Notification.sent_by', back_populates='sender')

    def set_password(self, raw):
        self.password = generate_password_hash(raw)

    def check_password(self, raw):
        return check_password_hash(self.password, raw)

    def to_dict(self):
        return {
            'user_id':    self.user_id,
            'name':       self.name,
            'email':      self.email,
            'role':       self.role,
            'phone':      self.phone,
            'avatar':     self.avatar,
            'is_active':  self.is_active,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
