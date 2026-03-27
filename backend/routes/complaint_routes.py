## ─────────────────────────────────────────────
##  complaint_routes.py
## ─────────────────────────────────────────────
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db
from models.complaint import Complaint
from models.student import Student
from services.email_service import send_email
from ai.classifier import categorize_complaint
from datetime import datetime
from utils.decorators import require_role

complaint_bp = Blueprint('complaints', __name__)

@complaint_bp.route('/', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_complaints():
    claims   = get_jwt()
    uid      = get_jwt_identity()
    status   = request.args.get('status')
    category = request.args.get('category')
    priority = request.args.get('priority')
    page     = request.args.get('page', 1, type=int)

    q = Complaint.query
    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if s:
            q = q.filter_by(student_id=s.student_id)
    if status:   q = q.filter_by(status=status)
    if category: q = q.filter_by(category=category)
    if priority: q = q.filter_by(priority=priority)

    pg = q.order_by(Complaint.created_at.desc()).paginate(page=page, per_page=20, error_out=False)
    return jsonify({'complaints': [c.to_dict() for c in pg.items], 'total': pg.total, 'pages': pg.pages}), 200

@complaint_bp.route('/<int:cid>', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_complaint(cid):
    c = Complaint.query.get_or_404(cid)
    claims = get_jwt()
    if claims['role'] == 'student':
        uid = get_jwt_identity()
        s = Student.query.filter_by(user_id=uid).first()
        if not s or c.student_id != s.student_id:
            return jsonify({'error': 'Unauthorized access to complaint'}), 403
    return jsonify(c.to_dict()), 200

@complaint_bp.route('/', methods=['POST'])
@require_role('student')
def create_complaint():
    uid  = get_jwt_identity()
    s    = Student.query.filter_by(user_id=uid).first()
    if not s:
        return jsonify({'error': 'Student record not found'}), 404
    data = request.get_json()
    if not data.get('title') or not data.get('description'):
        return jsonify({'error': 'title and description required'}), 400
    cat = data.get('category')
    if not cat or cat == 'other':
        # Auto-categorize via AI if not provided or left as 'other'
        cat = categorize_complaint(data['description'])

    c = Complaint(
        student_id=s.student_id,
        title=data['title'],
        description=data['description'],
        category=cat,
        priority=data.get('priority', 'medium'),
    )
    db.session.add(c)
    db.session.commit()
    return jsonify({'message': 'Complaint submitted', 'complaint': c.to_dict()}), 201

@complaint_bp.route('/<int:cid>', methods=['PUT'])
@require_role(['admin', 'warden', 'student'])
def update_complaint(cid):
    claims = get_jwt()
    uid = get_jwt_identity()
    c = Complaint.query.get_or_404(cid)

    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if not s:
            return jsonify({'error': 'Student record not found'}), 404
        if c.student_id != s.student_id:
            return jsonify({'error': 'Unauthorized to update this complaint'}), 403
        if c.status != 'pending':
            return jsonify({'error': 'Cannot edit non-pending complaint'}), 400
        data = request.get_json()
        c.title       = data.get('title', c.title)
        c.description = data.get('description', c.description)
        c.category    = data.get('category', c.category)
    else:
        # Admin / Warden: allow status updates via this endpoint too
        data = request.get_json()
        old_status = c.status
        c.status      = data.get('status', c.status)
        c.assigned_to = data.get('assigned_to', c.assigned_to)
        c.resolution  = data.get('resolution', c.resolution)
        c.priority    = data.get('priority', c.priority)
        if old_status != 'resolved' and c.status == 'resolved':
            try:
                student_email = c.student.user.email
                student_name = c.student.user.name
                res = c.resolution or 'Resolved by admin.'
                from services.email_service import send_email
                send_email(
                    subject=f"Complaint Resolved: {c.title}",
                    recipients=[student_email],
                    text_body=f"Hello {student_name},\n\nYour complaint '{c.title}' has been marked as resolved.\n\nResolution: {res}\n\nRegards,\nHostel Admin"
                )
            except Exception:
                pass  # email is optional, don't fail the request

    c.updated_at = datetime.utcnow()
    db.session.commit()
    return jsonify({'message': 'Complaint updated', 'complaint': c.to_dict()}), 200

@complaint_bp.route('/<int:cid>/status', methods=['PUT'])
@require_role(['admin', 'warden'])
def update_complaint_status(cid):
    c = Complaint.query.get_or_404(cid)
    data = request.get_json()
    old_status = c.status
    c.status      = data.get('status', c.status)
    c.assigned_to = data.get('assigned_to', c.assigned_to)
    c.resolution  = data.get('resolution', c.resolution)
    c.priority    = data.get('priority', c.priority)
        
    c.updated_at = datetime.utcnow()
    db.session.commit()

    if old_status != 'resolved' and c.status == 'resolved':
        # Notify student
        student_email = c.student.user.email
        student_name = c.student.user.name
        res = c.resolution or 'Resolved by admin.'
        send_email(
            subject=f"Complaint Resolved: {c.title}",
            recipients=[student_email],
            text_body=f"Hello {student_name},\n\nYour complaint '{c.title}' has been marked as resolved.\n\nResolution: {res}\n\nRegards,\nHostel Admin"
        )

    return jsonify({'message': 'Complaint updated', 'complaint': c.to_dict()}), 200
