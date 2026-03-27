from database.db import db
from datetime import datetime

class Notification(db.Model):
    __tablename__ = 'notifications'

    notif_id     = db.Column(db.Integer, primary_key=True)
    title        = db.Column(db.String(200), nullable=False)
    message      = db.Column(db.Text, nullable=False)
    notif_type   = db.Column(db.Enum('announcement','reminder','alert','maintenance','event'), default='announcement')
    target_role  = db.Column(db.Enum('all','student','warden','admin'), default='all')
    sent_by      = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    is_email     = db.Column(db.Boolean, default=False)
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)

    sender       = db.relationship('User', foreign_keys=[sent_by], back_populates='notifications_sent')
    reads        = db.relationship('NotificationRead', back_populates='notification', cascade='all,delete')

    def to_dict(self):
        return {
            'notif_id':    self.notif_id,
            'title':       self.title,
            'message':     self.message,
            'notif_type':  self.notif_type,
            'target_role': self.target_role,
            'sent_by':     self.sent_by,
            'sender_name': self.sender.name if self.sender else None,
            'is_email':    self.is_email,
            'created_at':  self.created_at.isoformat(),
        }

class NotificationRead(db.Model):
    __tablename__ = 'notification_reads'

    id         = db.Column(db.Integer, primary_key=True)
    notif_id   = db.Column(db.Integer, db.ForeignKey('notifications.notif_id'), nullable=False)
    user_id    = db.Column(db.Integer, db.ForeignKey('users.user_id'), nullable=False)
    read_at    = db.Column(db.DateTime, default=datetime.utcnow)

    notification = db.relationship('Notification', back_populates='reads')
