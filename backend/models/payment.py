from database.db import db
from datetime import datetime

class Payment(db.Model):
    __tablename__ = 'payments'

    payment_id       = db.Column(db.Integer, primary_key=True)
    student_id       = db.Column(db.Integer, db.ForeignKey('students.student_id'), nullable=False)
    amount           = db.Column(db.Float, nullable=False)
    payment_type     = db.Column(db.Enum('hostel_fee','mess_fee','maintenance','fine','other'), default='hostel_fee')
    month_year       = db.Column(db.String(10))         # e.g. "2024-01"
    status           = db.Column(db.Enum('pending','paid','overdue','waived'), default='pending')
    due_date         = db.Column(db.Date)
    paid_on          = db.Column(db.DateTime)
    transaction_id   = db.Column(db.String(100))
    payment_method   = db.Column(db.Enum('online','cash','cheque','dd'), default='online')
    receipt_path     = db.Column(db.String(255))
    notes            = db.Column(db.Text)
    created_at       = db.Column(db.DateTime, default=datetime.utcnow)

    student          = db.relationship('Student', back_populates='payments')

    def to_dict(self):
        return {
            'payment_id':     self.payment_id,
            'student_id':     self.student_id,
            'student_name':   self.student.user.name if self.student else None,
            'amount':         self.amount,
            'payment_type':   self.payment_type,
            'month_year':     self.month_year,
            'status':         self.status,
            'due_date':       str(self.due_date) if self.due_date else None,
            'paid_on':        self.paid_on.isoformat() if self.paid_on else None,
            'transaction_id': self.transaction_id,
            'payment_method': self.payment_method,
            'created_at':     self.created_at.isoformat(),
        }
