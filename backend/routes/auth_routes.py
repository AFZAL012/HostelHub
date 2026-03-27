from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, create_refresh_token,
    jwt_required, get_jwt_identity, get_jwt
)
from database.db import db
from models.user import User
from models.student import Student
from services.qr_service import generate_student_qr
from datetime import datetime

auth_bp = Blueprint('auth', __name__)

# ── POST /api/auth/register ─────────────────────────────────────────────────
@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()
    required = ['name', 'email', 'password', 'role']
    for f in required:
        if not data.get(f):
            return jsonify({'error': f'{f} is required'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 409

    if data['role'] not in ['admin', 'warden', 'student']:
        return jsonify({'error': 'Invalid role'}), 400

    user = User(
        name=data['name'],
        email=data['email'],
        role=data['role'],
        phone=data.get('phone')
    )
    user.set_password(data['password'])
    db.session.add(user)
    db.session.flush()   # get user_id before commit

    # Auto-create student record if role is student
    if data['role'] == 'student':
        if not data.get('roll_number'):
            return jsonify({'error': 'roll_number is required for students'}), 400
        if Student.query.filter_by(roll_number=data['roll_number']).first():
            return jsonify({'error': 'Roll number already exists'}), 409
        student = Student(
            user_id=user.user_id,
            roll_number=data['roll_number'],
            course=data.get('course'),
            branch=data.get('branch'),
            year=data.get('year'),
            guardian_name=data.get('guardian_name'),
            guardian_phone=data.get('guardian_phone'),
            address=data.get('address'),
        )
        db.session.add(student)
        db.session.flush() # Ensure we have student_id
        student.qr_code_path = generate_student_qr(student.student_id, student.roll_number, user.name)

    db.session.commit()
    tokens = _make_tokens(user)
    
    resp_user = user.to_dict()
    if user.role == 'student' and user.student:
        resp_user['student'] = user.student.to_dict()

    return jsonify({'message': 'Registered successfully', 'user': resp_user, **tokens}), 201


# ── POST /api/auth/login ────────────────────────────────────────────────────
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    if not data.get('email') or not data.get('password'):
        return jsonify({'error': 'Email and password required'}), 400

    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401
    if not user.is_active:
        return jsonify({'error': 'Account is deactivated. Contact admin.'}), 403

    tokens = _make_tokens(user)
    resp_user = user.to_dict()
    if user.role == 'student' and user.student:
        try:
            resp_user['student'] = user.student.to_dict()
        except Exception as e:
            print(f"WARN: Failed to serialize student data: {e}")

    return jsonify({'message': 'Login successful', 'user': resp_user, **tokens}), 200


# ── POST /api/auth/refresh ──────────────────────────────────────────────────
@auth_bp.route('/refresh', methods=['POST'])
@jwt_required(refresh=True)
def refresh():
    identity = get_jwt_identity()
    user = User.query.get(int(identity))
    if not user:
        return jsonify({'error': 'User not found'}), 404
    access_token = create_access_token(identity=str(identity), additional_claims={'role': user.role})
    return jsonify({'access_token': access_token}), 200


# ── GET /api/auth/me ────────────────────────────────────────────────────────
@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404
    data = user.to_dict()
    if user.role == 'student' and user.student:
        data['student'] = user.student.to_dict()
    return jsonify(data), 200


# ── PUT /api/auth/change-password ───────────────────────────────────────────
@auth_bp.route('/change-password', methods=['PUT'])
@jwt_required()
def change_password():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    data = request.get_json()
    if not user.check_password(data.get('old_password', '')):
        return jsonify({'error': 'Current password is incorrect'}), 400
    if len(data.get('new_password', '')) < 6:
        return jsonify({'error': 'New password must be at least 6 characters'}), 400
    user.set_password(data['new_password'])
    db.session.commit()
    return jsonify({'message': 'Password updated successfully'}), 200


# ── PUT /api/auth/profile ───────────────────────────────────────────────────
@auth_bp.route('/profile', methods=['PUT'])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)
    data = request.get_json()
    user.name  = data.get('name', user.name)
    user.phone = data.get('phone', user.phone)
    db.session.commit()
    
    resp_user = user.to_dict()
    if user.role == 'student' and user.student:
        resp_user['student'] = user.student.to_dict()

    return jsonify({'message': 'Profile updated', 'user': resp_user}), 200


# ── Helper ───────────────────────────────────────────────────────────────────
def _make_tokens(user):
    claims = {'role': user.role}
    identity = str(user.user_id)  # Flask-JWT-Extended 4.7+ requires sub to be string
    return {
        'access_token':  create_access_token(identity=identity,  additional_claims=claims),
        'refresh_token': create_refresh_token(identity=identity, additional_claims=claims),
    }
