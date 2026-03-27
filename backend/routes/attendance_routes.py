from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt
from database.db import db
from models.student import Student
from models.entry_exit import EntryExit
from services.face_recognition_service import get_face_encoding, match_face

attendance_bp = Blueprint('attendance', __name__)

@attendance_bp.route('/register-face', methods=['POST'])
@jwt_required()
def register_face():
    uid = get_jwt_identity()
    claims = get_jwt()
    if claims['role'] != 'student':
        return jsonify({'error': 'Only students can register faces'}), 403
        
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided under "image" key'}), 400
        
    s = Student.query.filter_by(user_id=uid).first()
    if not s:
        return jsonify({'error': 'Student not found'}), 404
        
    image_file = request.files['image']
    encoding_json = get_face_encoding(image_file)
    if not encoding_json:
        return jsonify({'error': 'No face detected in the image'}), 400
        
    s.face_encoding = encoding_json
    db.session.commit()
    return jsonify({'message': 'Face registered successfully'}), 200

@attendance_bp.route('/scan', methods=['POST'])
@jwt_required()
def scan_face():
    if 'image' not in request.files:
        return jsonify({'error': 'No image provided'}), 400
        
    uid = get_jwt_identity() # Device used to scan
    
    # Get all active students with registered faces
    students = Student.query.filter(Student.face_encoding.isnot(None), Student.is_active == True).all()
    encodings_dict = {s.student_id: s.face_encoding for s in students}
    
    if not encodings_dict:
        return jsonify({'error': 'No faces registered in the system yet'}), 404
    
    image_file = request.files['image']
    student_id = match_face(image_file, encodings_dict)
    
    if not student_id:
        return jsonify({'error': 'No matching face found'}), 404
        
    # Find student
    s = Student.query.get(student_id)
    
    # Determine entry vs exit
    last = EntryExit.query.filter_by(student_id=student_id).order_by(EntryExit.timestamp.desc()).first()
    entry_type = 'entry' if (not last or last.entry_type == 'exit') else 'exit'
    
    rec = EntryExit(
        student_id=student_id,
        entry_type=entry_type,
        method='manual', # Using 'manual' as fallback since models do not allow 'face_scan' ENUM
        logged_by=uid,
        remarks='Auto-logged via Face Recognition',
    )
    db.session.add(rec)
    db.session.commit()
    
    return jsonify({
        'message': f'{entry_type.capitalize()} logged via Face',
        'student_name': s.user.name if s.user else None,
        'record': rec.to_dict()
    }), 201
