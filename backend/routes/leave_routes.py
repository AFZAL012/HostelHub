from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db
from models.leave import LeaveRequest
from models.student import Student
from services.email_service import send_email
from datetime import datetime, date
from utils.decorators import require_role

leave_bp = Blueprint('leave', __name__)

@leave_bp.route('/', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_leaves():
    claims  = get_jwt()
    uid     = get_jwt_identity()
    status  = request.args.get('status')
    page    = request.args.get('page', 1, type=int)

    q = LeaveRequest.query
    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if s: q = q.filter_by(student_id=s.student_id)

    if status: q = q.filter_by(status=status)
    pg = q.order_by(LeaveRequest.created_at.desc()).paginate(page=page, per_page=20, error_out=False)
    return jsonify({'leaves': [l.to_dict() for l in pg.items], 'total': pg.total, 'pages': pg.pages}), 200

@leave_bp.route('/<int:lid>', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_leave(lid):
    l = LeaveRequest.query.get_or_404(lid)
    claims = get_jwt()
    if claims['role'] == 'student':
        uid = get_jwt_identity()
        s = Student.query.filter_by(user_id=uid).first()
        if not s or l.student_id != s.student_id:
            return jsonify({'error': 'Unauthorized to view this leave request'}), 403
    return jsonify(l.to_dict()), 200

@leave_bp.route('/', methods=['POST'])
@require_role('student')
def apply_leave():
    uid  = get_jwt_identity()
    s    = Student.query.filter_by(user_id=uid).first()
    if not s:
        return jsonify({'error': 'Student not found'}), 404
    data = request.get_json()
    try:
        from_date = date.fromisoformat(data['from_date'])
        to_date   = date.fromisoformat(data['to_date'])
    except (KeyError, ValueError):
        return jsonify({'error': 'Valid from_date and to_date required (YYYY-MM-DD)'}), 400
    if from_date > to_date:
        return jsonify({'error': 'from_date must be before to_date'}), 400
    if from_date < date.today():
        return jsonify({'error': 'Cannot apply leave for past dates'}), 400

    l = LeaveRequest(
        student_id=s.student_id,
        leave_type=data.get('leave_type','home_visit'),
        from_date=from_date, to_date=to_date,
        reason=data.get('reason',''),
        destination=data.get('destination'),
        contact_during_leave=data.get('contact_during_leave'),
    )
    db.session.add(l)
    db.session.commit()
    return jsonify({'message': 'Leave applied', 'leave': l.to_dict()}), 201

@leave_bp.route('/review/<int:lid>', methods=['POST', 'PUT'])
@leave_bp.route('/<int:lid>/review', methods=['POST', 'PUT'])  # alias for frontend compatibility
@require_role(['admin', 'warden'])
def review_leave(lid):
    l = LeaveRequest.query.get_or_404(lid)
    if l.status != 'pending':
        return jsonify({'error': 'Leave already reviewed'}), 400
    data = request.get_json()
    if data.get('status') not in ('approved','rejected'):
        return jsonify({'error': 'status must be approved or rejected'}), 400
    l.status      = data['status']
    l.reviewed_by = get_jwt_identity()
    l.review_note = data.get('review_note')
    l.reviewed_at = datetime.utcnow()
    db.session.commit()
    
    # Notify student
    student_email = l.student.user.email
    student_name = l.student.user.name
    note = l.review_note or 'No notes provided.'
    send_email(
        subject=f"Leave Request {l.status.capitalize()}",
        recipients=[student_email],
        text_body=f"Hello {student_name},\n\nYour leave request from {l.from_date} to {l.to_date} has been {l.status}.\n\nReviewer note: {note}\n\nRegards,\nHostel Admin"
    )
    
    return jsonify({'message': f'Leave {l.status}', 'leave': l.to_dict()}), 200

@leave_bp.route('/<int:lid>', methods=['DELETE'])
@require_role('student')
def cancel_leave(lid):
    uid = get_jwt_identity()
    l   = LeaveRequest.query.get_or_404(lid)
    s   = Student.query.filter_by(user_id=uid).first()
    if not s or l.student_id != s.student_id:
        return jsonify({'error': 'Unauthorized'}), 403
    if l.status != 'pending':
        return jsonify({'error': 'Only pending leaves can be cancelled'}), 400
    db.session.delete(l)
    db.session.commit()
    return jsonify({'message': 'Leave cancelled'}), 200
