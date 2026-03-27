from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db
from models.student import Student
from models.room import Room
from models.complaint import Complaint
from models.leave import LeaveRequest
from models.payment import Payment
from models.entry_exit import EntryExit
from models.user import User
from datetime import datetime, date, timedelta
from sqlalchemy import func

from utils.decorators import require_role

dashboard_bp = Blueprint('dashboard', __name__)


# ── GET /api/dashboard/overview ─────────────────────────────────────────────
@dashboard_bp.route('/overview', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def overview():
    claims = get_jwt()
    uid = get_jwt_identity()
    role = claims.get('role')

    if role == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if not s:
            return jsonify({'error': 'Student record not found'}), 404
        
        # Student specific summary
        pending_complaints = Complaint.query.filter_by(student_id=s.student_id).filter(Complaint.status.in_(['pending', 'in_progress'])).count()
        pending_leaves = LeaveRequest.query.filter_by(student_id=s.student_id, status='pending').count()
        
        fees_unpaid = db.session.query(func.sum(Payment.amount)).filter_by(student_id=s.student_id).filter(Payment.status.in_(['pending', 'overdue'])).scalar() or 0
        
        return jsonify({
            'role': 'student',
            'name': s.user.name,
            'roll_number': s.roll_number,
            'room_number': s.room.room_number if s.room else 'Unassigned',
            'block': s.room.block.name if s.room and s.room.block else None,
            'pending_complaints': pending_complaints,
            'pending_leaves': pending_leaves,
            'pending_fees': float(fees_unpaid),
            'is_active': s.is_active
        }), 200

    today = date.today()

    total_students  = Student.query.filter_by(is_active=True).count()
    total_rooms     = Room.query.count()
    occupied_beds   = db.session.query(func.sum(Room.occupied)).scalar() or 0
    total_capacity  = db.session.query(func.sum(Room.capacity)).scalar() or 0
    open_complaints = Complaint.query.filter(Complaint.status.in_(['pending','in_progress'])).count()
    pending_leaves  = LeaveRequest.query.filter_by(status='pending').count()
    pending_fees    = db.session.query(func.sum(Payment.amount)).filter(Payment.status.in_(['pending','overdue'])).scalar() or 0
    revenue_month   = db.session.query(func.sum(Payment.amount)).filter(
        Payment.status=='paid',
        func.strftime('%Y-%m', Payment.paid_on) == today.strftime('%Y-%m')
    ).scalar() or 0
    today_exits     = EntryExit.query.filter(
        func.date(EntryExit.timestamp)==today, EntryExit.entry_type=='exit').count()
    today_entries   = EntryExit.query.filter(
        func.date(EntryExit.timestamp)==today, EntryExit.entry_type=='entry').count()

    return jsonify({
        'total_students':   total_students,
        'total_rooms':      total_rooms,
        'occupied_beds':    occupied_beds,
        'total_capacity':   total_capacity,
        'occupancy_pct':    round(occupied_beds/total_capacity*100, 1) if total_capacity else 0,
        'open_complaints':  open_complaints,
        'pending_leaves':   pending_leaves,
        'pending_fees':     round(pending_fees, 2),
        'revenue_month':    round(revenue_month, 2),
        'today_exits':      today_exits,
        'today_entries':    today_entries,
        'available_rooms':  Room.query.filter_by(status='available').count(),
        'maintenance_rooms':Room.query.filter_by(status='maintenance').count(),
    }), 200


# ── GET /api/dashboard/complaints-trend ──────────────────────────────────────
@dashboard_bp.route('/complaints-trend', methods=['GET'])
@require_role(['admin', 'warden'])
def complaints_trend():
    days = request.args.get('days', 30, type=int)
    result = []
    for i in range(days, -1, -1):
        d = date.today() - timedelta(days=i)
        count = Complaint.query.filter(func.date(Complaint.created_at)==d).count()
        result.append({'date': str(d), 'count': count})
    return jsonify(result), 200


# ── GET /api/dashboard/payment-summary ───────────────────────────────────────
@dashboard_bp.route('/payment-summary', methods=['GET'])
@require_role(['admin', 'warden'])
def payment_summary():
    months = []
    for i in range(5, -1, -1):
        d = date.today().replace(day=1) - timedelta(days=i*28)
        month_str = d.strftime('%Y-%m')
        paid    = db.session.query(func.sum(Payment.amount)).filter_by(status='paid', month_year=month_str).scalar() or 0
        pending = db.session.query(func.sum(Payment.amount)).filter_by(status='pending', month_year=month_str).scalar() or 0
        months.append({'month': month_str, 'paid': round(paid,2), 'pending': round(pending,2)})
    return jsonify(months), 200


# ── GET /api/dashboard/complaint-categories ──────────────────────────────────
@dashboard_bp.route('/complaint-categories', methods=['GET'])
@require_role(['admin', 'warden'])
def complaint_categories():
    rows = db.session.query(Complaint.category, func.count(Complaint.complaint_id))\
             .group_by(Complaint.category).all()
    return jsonify([{'category': r[0], 'count': r[1]} for r in rows]), 200


# ── GET /api/dashboard/leave-analytics ───────────────────────────────────────
@dashboard_bp.route('/leave-analytics', methods=['GET'])
@require_role(['admin', 'warden'])
def leave_analytics():
    rows = db.session.query(LeaveRequest.status, func.count(LeaveRequest.leave_id))\
             .group_by(LeaveRequest.status).all()
    return jsonify([{'status': r[0], 'count': r[1]} for r in rows]), 200


# ── GET /api/dashboard/room-occupancy ────────────────────────────────────────
@dashboard_bp.route('/room-occupancy', methods=['GET'])
@require_role(['admin', 'warden'])
def room_occupancy():
    from models import Block
    blocks = Block.query.all()
    result = []
    for b in blocks:
        total_cap  = sum(r.capacity for r in b.rooms)
        total_occ  = sum(r.occupied for r in b.rooms)
        result.append({
            'block': b.name,
            'capacity': total_cap,
            'occupied': total_occ,
            'available': total_cap - total_occ,
        })
    return jsonify(result), 200


# ── GET /api/dashboard/recent-activity ───────────────────────────────────────
@dashboard_bp.route('/recent-activity', methods=['GET'])
@require_role(['admin', 'warden'])
def recent_activity():
    complaints = Complaint.query.order_by(Complaint.created_at.desc()).limit(5).all()
    leaves     = LeaveRequest.query.order_by(LeaveRequest.created_at.desc()).limit(5).all()
    payments   = Payment.query.filter_by(status='paid').order_by(Payment.paid_on.desc()).limit(5).all()
    entries    = EntryExit.query.order_by(EntryExit.timestamp.desc()).limit(10).all()
    return jsonify({
        'recent_complaints': [c.to_dict() for c in complaints],
        'recent_leaves':     [l.to_dict() for l in leaves],
        'recent_payments':   [p.to_dict() for p in payments],
        'recent_entries':    [e.to_dict() for e in entries],
    }), 200
