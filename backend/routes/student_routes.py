from flask import Blueprint, request, jsonify, send_file, current_app
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db
from models.user import User
from models.student import Student
from models.room import Room
import qrcode, os, io
from utils.decorators import require_role

student_bp = Blueprint('students', __name__)


# ── GET /api/students/ ──────────────────────────────────────────────────────
@student_bp.route('/', methods=['GET'])
@require_role(['admin', 'warden'])
def get_all_students():
    page     = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    search   = request.args.get('search', '')
    block_id = request.args.get('block_id', type=int)
    course   = request.args.get('course', '')
    year     = request.args.get('year', type=int)
    is_active= request.args.get('is_active', 'true').lower() == 'true'

    q = Student.query.join(User).filter(Student.is_active == is_active)
    if search:
        q = q.filter(
            db.or_(User.name.ilike(f'%{search}%'),
                   Student.roll_number.ilike(f'%{search}%'),
                   User.email.ilike(f'%{search}%'))
        )
    if course:
        q = q.filter(Student.course.ilike(f'%{course}%'))
    if year:
        q = q.filter(Student.year == year)
    if block_id:
        q = q.join(Room).filter(Room.block_id == block_id)

    pagination = q.paginate(page=page, per_page=per_page, error_out=False)
    return jsonify({
        'students': [s.to_dict() for s in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': page,
    }), 200


# ── GET /api/students/<id> ──────────────────────────────────────────────────
@student_bp.route('/<int:student_id>', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_student(student_id):
    claims = get_jwt()
    if claims['role'] == 'student':
        uid = get_jwt_identity()
        s_req = Student.query.filter_by(user_id=uid).first()
        if not s_req or s_req.student_id != student_id:
            return jsonify({'error': 'Unauthorized to view this profile'}), 403
    
    s = Student.query.get_or_404(student_id)
    return jsonify(s.to_dict()), 200


# ── POST /api/students/ (admin/warden) ─────────────────────────────────────
@student_bp.route('/', methods=['POST'])
@require_role(['admin', 'warden'])
def create_student():
    data = request.get_json()
    # This endpoint creates user + student together
    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already exists'}), 409
    if Student.query.filter_by(roll_number=data['roll_number']).first():
        return jsonify({'error': 'Roll number already exists'}), 409

    user = User(name=data['name'], email=data['email'], role='student', phone=data.get('phone'))
    user.set_password(data.get('password', data['roll_number']))  # default pw = roll_no
    db.session.add(user)
    db.session.flush()

    student = Student(
        user_id=user.user_id,
        roll_number=data['roll_number'],
        course=data.get('course'), branch=data.get('branch'),
        year=data.get('year'),
        guardian_name=data.get('guardian_name'),
        guardian_phone=data.get('guardian_phone'),
        address=data.get('address'),
    )
    db.session.add(student)
    db.session.commit()
    _generate_qr(student)
    return jsonify({'message': 'Student created', 'student': student.to_dict()}), 201


# ── PUT /api/students/<id> ──────────────────────────────────────────────────
@student_bp.route('/<int:student_id>', methods=['PUT'])
@require_role(['admin', 'warden'])
def update_student(student_id):
    s = Student.query.get_or_404(student_id)
    data = request.get_json()
    s.course         = data.get('course', s.course)
    s.branch         = data.get('branch', s.branch)
    s.year           = data.get('year', s.year)
    s.guardian_name  = data.get('guardian_name', s.guardian_name)
    s.guardian_phone = data.get('guardian_phone', s.guardian_phone)
    s.address        = data.get('address', s.address)
    if data.get('name'):
        s.user.name  = data['name']
    if data.get('phone'):
        s.user.phone = data['phone']
    db.session.commit()
    return jsonify({'message': 'Student updated', 'student': s.to_dict()}), 200


# ── DELETE /api/students/<id> ───────────────────────────────────────────────
@student_bp.route('/<int:student_id>', methods=['DELETE'])
@require_role('admin')
def delete_student(student_id):
    s = Student.query.get_or_404(student_id)
    s.is_active = False
    s.user.is_active = False
    # Free up the room
    if s.room_id:
        s.room.occupied = max(0, s.room.occupied - 1)
        if s.room.occupied < s.room.capacity:
            s.room.status = 'available'
        s.room_id = None
    db.session.commit()
    return jsonify({'message': 'Student deactivated'}), 200


# ── POST /api/students/<id>/allocate-room ───────────────────────────────────
@student_bp.route('/<int:student_id>/allocate-room', methods=['POST'])
@require_role(['admin', 'warden'])
def allocate_room(student_id):
    s = Student.query.get_or_404(student_id)
    data = request.get_json()
    room = Room.query.get_or_404(data['room_id'])

    if room.occupied >= room.capacity:
        return jsonify({'error': 'Room is full'}), 400
    if room.status == 'maintenance':
        return jsonify({'error': 'Room is under maintenance'}), 400

    # Vacate old room if any
    if s.room_id:
        old_room = Room.query.get(s.room_id)
        if old_room:
            old_room.occupied = max(0, old_room.occupied - 1)
            if old_room.occupied < old_room.capacity:
                old_room.status = 'available'

    s.room_id = room.room_id
    room.occupied += 1
    if room.occupied >= room.capacity:
        room.status = 'full'
    db.session.commit()
    return jsonify({'message': f'Room {room.room_number} allocated', 'student': s.to_dict()}), 200


# ── GET /api/students/<id>/recommendations ──────────────────────────────────
@student_bp.route('/<int:student_id>/recommendations', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_recommendations(student_id):
    claims = get_jwt()
    if claims['role'] == 'student':
        uid = get_jwt_identity()
        s_req = Student.query.filter_by(user_id=uid).first()
        if not s_req or s_req.student_id != student_id:
            return jsonify({'error': 'Unauthorized to view these recommendations'}), 403

    target = Student.query.get_or_404(student_id)
    # Get all other unallocated students (or all if we want to suggest swaps eventually)
    others = Student.query.filter(Student.student_id != student_id, Student.is_active == True).all()
    
    results = []
    for other in others:
        score = _calculate_compatibility(target, other)
        results.append({
            'student_id': other.student_id,
            'name': other.user.name,
            'roll_number': other.roll_number,
            'match_score': score,
            'preferences': {
                'sleep_schedule': other.sleep_schedule,
                'study_habits': other.study_habits,
                'cleanliness': other.cleanliness,
                'hobbies': other.hobbies.split(',') if other.hobbies else []
            }
        })
    
    # Sort by score descending
    results.sort(key=lambda x: x['match_score'], reverse=True)
    return jsonify(results), 200


def _calculate_compatibility(s1, s2):
    # weights
    W_SLEEP = 0.3
    W_STUDY = 0.3
    W_CLEAN = 0.2
    W_HOBBY = 0.2

    # Sleep schedule score
    if s1.sleep_schedule == s2.sleep_schedule:
        sleep_score = 1.0
    elif s1.sleep_schedule == 'flexible' or s2.sleep_schedule == 'flexible':
        sleep_score = 0.7
    else:
        sleep_score = 0.2
    
    # Study habits score
    if s1.study_habits == s2.study_habits:
        study_score = 1.0
    elif s1.study_habits == 'flexible' or s2.study_habits == 'flexible':
        study_score = 0.7
    else:
        study_score = 0.2

    # Cleanliness score (1-5 range)
    diff = abs(s1.cleanliness - s2.cleanliness)
    clean_score = max(0, 1.0 - (diff * 0.25)) # 0 diff=1, 4 diff=0

    # Hobbies score (intersection / union)
    h1 = set(s1.hobbies.lower().split(',')) if s1.hobbies else set()
    h2 = set(s2.hobbies.lower().split(',')) if s2.hobbies else set()
    if h1 or h2:
        intersect = h1.intersection(h2)
        union = h1.union(h2)
        hobby_score = len(intersect) / len(union) if union else 0
    else:
        hobby_score = 0.5 # Neutral if none specified

    total = (sleep_score * W_SLEEP) + (study_score * W_STUDY) + (clean_score * W_CLEAN) + (hobby_score * W_HOBBY)
    return round(total * 100, 1) # Return percentage


# ── GET /api/students/<id>/qr ───────────────────────────────────────────────
@student_bp.route('/<int:student_id>/qr', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_qr(student_id):
    claims = get_jwt()
    if claims['role'] == 'student':
        uid = get_jwt_identity()
        s_req = Student.query.filter_by(user_id=uid).first()
        if not s_req or s_req.student_id != student_id:
            return jsonify({'error': 'Unauthorized to view this QR code'}), 403

    s = Student.query.get_or_404(student_id)
    _generate_qr(s)
    qr_path = s.qr_code_path
    if qr_path and os.path.exists(qr_path):
        return send_file(qr_path, mimetype='image/png')
    return jsonify({'error': 'QR code not found'}), 404


# ── Helper: generate QR code ─────────────────────────────────────────────────
def _generate_qr(student):
    qr_dir = current_app.config.get('QR_FOLDER', 'qrcodes')
    os.makedirs(qr_dir, exist_ok=True)
    data = f"HOSTEL_STUDENT|{student.student_id}|{student.roll_number}|{student.user.name if student.user else ''}"
    img = qrcode.make(data)
    path = os.path.join(qr_dir, f"student_{student.student_id}.png")
    img.save(path)
    student.qr_code_path = path
    db.session.commit()
