from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db
from models.entry_exit import EntryExit
from models.student import Student
from datetime import datetime, date
from utils.decorators import require_role

entry_exit_bp = Blueprint('entry_exit', __name__)

@entry_exit_bp.route('/', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_records():
    claims      = get_jwt()
    uid         = get_jwt_identity()
    student_id  = request.args.get('student_id', type=int)
    entry_type  = request.args.get('entry_type')
    date_filter = request.args.get('date')
    page        = request.args.get('page', 1, type=int)

    q = EntryExit.query
    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if s: q = q.filter_by(student_id=s.student_id)
    elif student_id:
        q = q.filter_by(student_id=student_id)

    if entry_type: q = q.filter_by(entry_type=entry_type)
    if date_filter:
        try:
            d = date.fromisoformat(date_filter)
            q = q.filter(db.func.date(EntryExit.timestamp) == d)
        except ValueError:
            pass

    pg = q.order_by(EntryExit.timestamp.desc()).paginate(page=page, per_page=50, error_out=False)
    return jsonify({'records': [r.to_dict() for r in pg.items], 'total': pg.total, 'pages': pg.pages}), 200


# Manual log entry / exit
@entry_exit_bp.route('/', methods=['POST'])
@require_role(['admin', 'warden', 'student'])
def log_entry_exit():
    uid    = get_jwt_identity()
    claims = get_jwt()
    data   = request.get_json()

    if not data.get('entry_type') or data['entry_type'] not in ('entry','exit'):
        return jsonify({'error': 'entry_type must be entry or exit'}), 400

    # Determine student
    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if not s:
            return jsonify({'error': 'Student not found'}), 404
        student_id = s.student_id
    else:
        student_id = data.get('student_id')
        if not student_id:
            return jsonify({'error': 'student_id required'}), 400
        s = Student.query.get_or_404(student_id)

    rec = EntryExit(
        student_id=student_id,
        entry_type=data['entry_type'],
        method=data.get('method','manual'),
        logged_by=uid if claims['role'] != 'student' else None,
        remarks=data.get('remarks'),
    )
    db.session.add(rec)
    db.session.commit()
    return jsonify({'message': f'{data["entry_type"].capitalize()} logged', 'record': rec.to_dict()}), 201


# QR scan endpoint — receives raw QR data, parses student, logs automatically
@entry_exit_bp.route('/qr-scan', methods=['POST'])
@require_role(['admin', 'warden'])
def qr_scan():
    uid    = get_jwt_identity()
    data   = request.get_json()
    qr_raw = data.get('qr_data', '')

    # Expected format: HOSTEL_STUDENT|<id>|<roll>|<name>
    parts = qr_raw.split('|')
    if len(parts) < 3 or parts[0] != 'HOSTEL_STUDENT':
        return jsonify({'error': 'Invalid QR code'}), 400

    try:
        student_id = int(parts[1])
    except ValueError:
        return jsonify({'error': 'Invalid student ID in QR'}), 400

    s = Student.query.get(student_id)
    if not s or not s.is_active:
        return jsonify({'error': 'Student not found or inactive'}), 404

    # Determine entry vs exit based on last record
    last = EntryExit.query.filter_by(student_id=student_id).order_by(EntryExit.timestamp.desc()).first()
    entry_type = 'entry' if (not last or last.entry_type == 'exit') else 'exit'

    rec = EntryExit(
        student_id=student_id,
        entry_type=entry_type,
        method='qr_scan',
        logged_by=uid,
        remarks='Auto-logged via QR',
    )
    db.session.add(rec)
    db.session.commit()
    return jsonify({
        'message': f'{entry_type.capitalize()} logged via QR',
        'student': s.to_dict(),
        'record': rec.to_dict()
    }), 201


@entry_exit_bp.route('/today-summary', methods=['GET'])
@require_role(['admin', 'warden'])
def today_summary():
    today = date.today()
    exits   = EntryExit.query.filter(db.func.date(EntryExit.timestamp)==today, EntryExit.entry_type=='exit').count()
    entries = EntryExit.query.filter(db.func.date(EntryExit.timestamp)==today, EntryExit.entry_type=='entry').count()
    return jsonify({'today_exits': exits, 'today_entries': entries, 'date': str(today)}), 200
