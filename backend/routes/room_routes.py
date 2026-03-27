from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db
from models.room import Room, Block, RoomAllocationRequest
from models.student import Student
from utils.decorators import require_role
from datetime import datetime

room_bp = Blueprint('rooms', __name__)


# ── BLOCKS ───────────────────────────────────────────────────────────────────

@room_bp.route('/blocks', methods=['GET'])
@require_role(['admin', 'warden'])
def get_blocks():
    blocks = Block.query.all()
    return jsonify([b.to_dict() for b in blocks]), 200

@room_bp.route('/blocks', methods=['POST'])
@require_role(['admin', 'warden'])
def create_block():
    data = request.get_json()
    if not data.get('name'):
        return jsonify({'error': 'Block name required'}), 400
    if Block.query.filter_by(name=data['name']).first():
        return jsonify({'error': 'Block already exists'}), 409
    b = Block(name=data['name'], warden_id=data.get('warden_id'))
    db.session.add(b)
    db.session.commit()
    return jsonify({'message': 'Block created', 'block': b.to_dict()}), 201

@room_bp.route('/blocks/<int:block_id>', methods=['PUT'])
@require_role(['admin', 'warden'])
def update_block(block_id):
    b = Block.query.get_or_404(block_id)
    data = request.get_json()
    b.name      = data.get('name', b.name)
    b.warden_id = data.get('warden_id', b.warden_id)
    db.session.commit()
    return jsonify({'message': 'Block updated', 'block': b.to_dict()}), 200

@room_bp.route('/blocks/<int:block_id>', methods=['DELETE'])
@require_role(['admin', 'warden'])
def delete_block(block_id):
    b = Block.query.get_or_404(block_id)
    db.session.delete(b)
    db.session.commit()
    return jsonify({'message': 'Block deleted'}), 200


# ── ROOMS ────────────────────────────────────────────────────────────────────

@room_bp.route('/', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_rooms():
    block_id  = request.args.get('block_id', type=int)
    status    = request.args.get('status')
    room_type = request.args.get('room_type')
    floor     = request.args.get('floor', type=int)
    available = request.args.get('available')   # 'true' = only rooms with empty beds

    q = Room.query
    if block_id:
        q = q.filter_by(block_id=block_id)
    if status:
        q = q.filter_by(status=status)
    if room_type:
        q = q.filter_by(room_type=room_type)
    if floor:
        q = q.filter_by(floor=floor)
    if available == 'true':
        q = q.filter(Room.occupied < Room.capacity, Room.status == 'available')

    rooms = q.all()
    include_students = request.args.get('include_students', 'false').lower() == 'true'
    claims = get_jwt()
    uid = get_jwt_identity()
    
    # If student, they shouldn't see other occupants, 
    # except maybe their own room roommates (but let's keep it simple and hide all)
    if claims['role'] == 'student':
        include_students = False

    result = []
    for r in rooms:
        data = r.to_dict()
        if include_students:
            data['students'] = [s.to_dict() for s in r.students if s.is_active]
        else:
            data['students'] = [] # explicit empty if not allowed
        result.append(data)
        
    return jsonify(result), 200


@room_bp.route('/<int:room_id>', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_room(room_id):
    r = Room.query.get_or_404(room_id)
    claims = get_jwt()
    uid = get_jwt_identity()
    
    data = r.to_dict()
    
    # Hide student list for other students
    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        is_occupant = any(occ.student_id == s.student_id for occ in r.students) if s else False
        if not is_occupant:
            data['students'] = []
        else:
            data['students'] = [occ.to_dict() for occ in r.students if occ.is_active]
    else:
        # Admin / Warden
        data['students'] = [occ.to_dict() for occ in r.students if occ.is_active]
        
    return jsonify(data), 200


@room_bp.route('/', methods=['POST'])
@require_role(['admin', 'warden'])
def create_room():
    data = request.get_json()
    if not data.get('room_number') or not data.get('block_id'):
        return jsonify({'error': 'room_number and block_id required'}), 400

    block = Block.query.get(data['block_id'])
    if not block:
        return jsonify({'error': 'Block not found'}), 404

    existing = Room.query.filter_by(
        room_number=data['room_number'], block_id=data['block_id']
    ).first()
    if existing:
        return jsonify({'error': 'Room already exists in this block'}), 409

    r = Room(
        room_number=data['room_number'],
        block_id=data['block_id'],
        capacity=data.get('capacity', 2),
        room_type=data.get('room_type', 'double'),
        floor=data.get('floor', 1),
        monthly_fee=data.get('monthly_fee', 3000.0),
        amenities=data.get('amenities', ''),
    )
    db.session.add(r)
    block.total_rooms = Room.query.filter_by(block_id=block.block_id).count() + 1
    db.session.commit()
    return jsonify({'message': 'Room created', 'room': r.to_dict()}), 201


@room_bp.route('/<int:room_id>', methods=['PUT'])
@require_role(['admin', 'warden'])
def update_room(room_id):
    r = Room.query.get_or_404(room_id)
    data = request.get_json()
    r.room_number = data.get('room_number', r.room_number)
    r.capacity    = data.get('capacity', r.capacity)
    r.room_type   = data.get('room_type', r.room_type)
    r.floor       = data.get('floor', r.floor)
    r.monthly_fee = data.get('monthly_fee', r.monthly_fee)
    r.amenities   = data.get('amenities', r.amenities)
    r.status      = data.get('status', r.status)
    db.session.commit()
    return jsonify({'message': 'Room updated', 'room': r.to_dict()}), 200


@room_bp.route('/<int:room_id>', methods=['DELETE'])
@require_role(['admin', 'warden'])
def delete_room(room_id):
    r = Room.query.get_or_404(room_id)
    if r.occupied > 0:
        return jsonify({'error': 'Cannot delete occupied room. Vacate first.'}), 400
    block = r.block
    db.session.delete(r)
    if block:
        block.total_rooms = max(0, block.total_rooms - 1)
    db.session.commit()
    return jsonify({'message': 'Room deleted'}), 200


@room_bp.route('/stats', methods=['GET'])
@require_role(['admin', 'warden'])
def room_stats():
    total    = Room.query.count()
    occupied = db.session.query(db.func.sum(Room.occupied)).scalar() or 0
    capacity = db.session.query(db.func.sum(Room.capacity)).scalar() or 0
    maint    = Room.query.filter_by(status='maintenance').count()
    return jsonify({
        'total_rooms': total,
        'total_capacity': capacity,
        'total_occupied': occupied,
        'total_available': capacity - occupied,
        'under_maintenance': maint,
        'occupancy_pct': round(float(occupied / capacity * 100), 1) if capacity else 0.0
    }), 200


# ── ROOM ALLOCATION REQUESTS ───────────────────────────────────────────────

@room_bp.route('/request', methods=['POST'])
@require_role(['student'])
def request_room():
    uid = get_jwt_identity()
    s = Student.query.filter_by(user_id=uid).first()
    if not s:
        return jsonify({'error': 'Student record not found'}), 404
    
    if s.room_id:
        return jsonify({'error': 'You already have an allocated room'}), 400
    
    # Check if a pending request already exists
    existing = RoomAllocationRequest.query.filter_by(student_id=s.student_id, status='pending').first()
    if existing:
        return jsonify({'error': 'You already have a pending room request'}), 400

    data = request.get_json()
    
    req = RoomAllocationRequest(
        student_id=s.student_id,
        preferred_room_id=data.get('preferred_room_id'),
        preferred_block_id=data.get('preferred_block_id'),
        reason=data.get('reason'),
        status='pending'
    )
    db.session.add(req)
    db.session.commit()
    return jsonify({'message': 'Room request submitted successfully', 'request': req.to_dict()}), 201


@room_bp.route('/requests', methods=['GET'])
@require_role(['admin', 'warden', 'student'])
def get_room_requests():
    claims = get_jwt()
    uid = get_jwt_identity()
    status = request.args.get('status')
    
    q = RoomAllocationRequest.query
    if claims['role'] == 'student':
        s = Student.query.filter_by(user_id=uid).first()
        if not s:
            return jsonify({'error': 'Student record not found'}), 404
        q = q.filter_by(student_id=s.student_id)
        
    if status:
        q = q.filter_by(status=status)
    
    requests = q.order_by(RoomAllocationRequest.created_at.desc()).all()
    return jsonify([r.to_dict() for r in requests]), 200


@room_bp.route('/requests/<int:request_id>', methods=['PUT', 'PATCH'])
@require_role(['admin', 'warden'])
def update_room_request(request_id):
    req = RoomAllocationRequest.query.get_or_404(request_id)
    data = request.get_json()
    new_status = data.get('status')
    
    if new_status not in ['approved', 'rejected']:
        return jsonify({'error': 'Invalid status. Must be approved or rejected'}), 400
        
    if req.status != 'pending':
        return jsonify({'error': f'Request is already {req.status}'}), 400
        
    req.status = new_status
    
    if new_status == 'approved':
        # Auto-allocate if room_id is specified in request or in approval data
        room_id = data.get('allocated_room_id') or req.preferred_room_id
        if not room_id:
             return jsonify({'error': 'Room ID must be provided to approve allocation'}), 400
             
        room = Room.query.get(room_id)
        if not room:
            return jsonify({'error': 'Room not found'}), 404
        if room.occupied >= room.capacity:
            return jsonify({'error': 'Room is full'}), 400
            
        student = req.student
        student.room_id = room_id
        student.admitted_on = datetime.utcnow()
        room.occupied += 1
        if room.occupied >= room.capacity:
            room.status = 'full'
            
    db.session.commit()
    return jsonify({'message': f'Request {new_status}', 'request': req.to_dict()}), 200
