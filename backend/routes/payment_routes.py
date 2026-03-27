from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db
from models.payment import Payment
from models.student import Student
from models.room import Room
from datetime import datetime, date
from utils.decorators import require_role

payment_bp = Blueprint('payments', __name__)

@payment_bp.route('/', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_payments():
    claims  = get_jwt()
    uid     = get_jwt_identity()
    status  = request.args.get('status')
    ptype   = request.args.get('payment_type')
    month   = request.args.get('month_year')
    page    = request.args.get('page', 1, type=int)

    q = Payment.query
    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if s: q = q.filter_by(student_id=s.student_id)
    if status: q = q.filter_by(status=status)
    if ptype:  q = q.filter_by(payment_type=ptype)
    if month:  q = q.filter_by(month_year=month)
    pg = q.order_by(Payment.created_at.desc()).paginate(page=page, per_page=20, error_out=False)
    return jsonify({'payments': [p.to_dict() for p in pg.items], 'total': pg.total, 'pages': pg.pages}), 200

@payment_bp.route('/<int:pid>', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_payment(pid):
    p = Payment.query.get_or_404(pid)
    claims = get_jwt()
    if claims['role'] == 'student':
        uid = get_jwt_identity()
        s = Student.query.filter_by(user_id=uid).first()
        if not s or p.student_id != s.student_id:
            return jsonify({'error': 'Unauthorized to view this payment'}), 403
    return jsonify(p.to_dict()), 200

# Admin generates fee record for student
@payment_bp.route('/generate', methods=['POST'])
@require_role(['admin', 'warden'])
def generate_fee():
    data = request.get_json()
    s = Student.query.get_or_404(data['student_id'])

    # Auto-fetch room fee if not provided
    amount = data.get('amount')
    if not amount and s.room:
        amount = s.room.monthly_fee

    p = Payment(
        student_id=data['student_id'],
        amount=amount or 0,
        payment_type=data.get('payment_type','hostel_fee'),
        month_year=data.get('month_year'),
        due_date=date.fromisoformat(data['due_date']) if data.get('due_date') else None,
        notes=data.get('notes'),
    )
    db.session.add(p)
    db.session.commit()
    return jsonify({'message': 'Fee generated', 'payment': p.to_dict()}), 201

# Student pays fee (mark as paid)
@payment_bp.route('/<int:pid>/pay', methods=['PUT'])
@require_role('student')
def pay_fee(pid):
    p = Payment.query.get_or_404(pid)
    if p.status == 'paid':
        return jsonify({'error': 'Already paid'}), 400
    data = request.get_json()
    p.status         = 'paid'
    p.paid_on        = datetime.utcnow()
    p.transaction_id = data.get('transaction_id', f'TXN{datetime.utcnow().strftime("%Y%m%d%H%M%S")}')
    p.payment_method = data.get('payment_method', 'online')
    db.session.commit()
    return jsonify({'message': 'Payment successful', 'payment': p.to_dict()}), 200

# Bulk generate for all students in a block / all active students
@payment_bp.route('/bulk-generate', methods=['POST'])
@require_role('admin')
def bulk_generate():
    data     = request.get_json()
    students = Student.query.filter_by(is_active=True).all()
    created  = 0
    for s in students:
        already = Payment.query.filter_by(student_id=s.student_id, month_year=data.get('month_year'), payment_type='hostel_fee').first()
        if already: continue
        amt = s.room.monthly_fee if s.room else data.get('default_amount', 3000)
        p   = Payment(student_id=s.student_id, amount=amt,
                      payment_type='hostel_fee', month_year=data.get('month_year'),
                      due_date=date.fromisoformat(data['due_date']) if data.get('due_date') else None)
        db.session.add(p)
        created += 1
    db.session.commit()
    return jsonify({'message': f'{created} fee records generated'}), 201

@payment_bp.route('/stats', methods=['GET'])
@require_role(['admin', 'warden'])
def payment_stats():
    month = request.args.get('month_year')
    q     = Payment.query
    if month: q = q.filter_by(month_year=month)
    total_revenue = db.session.query(db.func.sum(Payment.amount)).filter_by(status='paid').scalar() or 0
    pending_amt   = db.session.query(db.func.sum(Payment.amount)).filter_by(status='pending').scalar() or 0
    overdue_amt   = db.session.query(db.func.sum(Payment.amount)).filter_by(status='overdue').scalar() or 0
    return jsonify({'total_revenue': total_revenue, 'pending': pending_amt, 'overdue': overdue_amt}), 200
