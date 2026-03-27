from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt, get_jwt_identity
from database.db import db, mail
from models.notification import Notification, NotificationRead
from models.user import User
from flask_mail import Message

notification_bp = Blueprint('notifications', __name__)

@notification_bp.route('/', methods=['GET'])
@jwt_required()
def get_notifications():
    uid    = get_jwt_identity()
    user   = User.query.get(uid)
    page   = request.args.get('page', 1, type=int)

    q = Notification.query.filter(
        db.or_(Notification.target_role == 'all',
               Notification.target_role == user.role)
    ).order_by(Notification.created_at.desc())

    pg = q.paginate(page=page, per_page=20, error_out=False)
    read_ids = {r.notif_id for r in NotificationRead.query.filter_by(user_id=uid).all()}
    result = []
    for n in pg.items:
        d = n.to_dict()
        d['is_read'] = n.notif_id in read_ids
        result.append(d)
    return jsonify({'notifications': result, 'total': pg.total, 'pages': pg.pages}), 200

@notification_bp.route('/unread-count', methods=['GET'])
@jwt_required()
def unread_count():
    uid  = get_jwt_identity()
    user = User.query.get(uid)
    total= Notification.query.filter(
        db.or_(Notification.target_role=='all', Notification.target_role==user.role)
    ).count()
    read = NotificationRead.query.filter_by(user_id=uid).count()
    return jsonify({'unread': max(0, total - read)}), 200

@notification_bp.route('/<int:nid>/read', methods=['POST'])
@jwt_required()
def mark_read(nid):
    uid = get_jwt_identity()
    if not NotificationRead.query.filter_by(notif_id=nid, user_id=uid).first():
        r = NotificationRead(notif_id=nid, user_id=uid)
        db.session.add(r)
        db.session.commit()
    return jsonify({'message': 'Marked as read'}), 200

@notification_bp.route('/mark-all-read', methods=['POST'])
@jwt_required()
def mark_all_read():
    uid  = get_jwt_identity()
    user = User.query.get(uid)
    notifs = Notification.query.filter(
        db.or_(Notification.target_role=='all', Notification.target_role==user.role)
    ).all()
    existing = {r.notif_id for r in NotificationRead.query.filter_by(user_id=uid).all()}
    for n in notifs:
        if n.notif_id not in existing:
            db.session.add(NotificationRead(notif_id=n.notif_id, user_id=uid))
    db.session.commit()
    return jsonify({'message': 'All notifications marked as read'}), 200

@notification_bp.route('/', methods=['POST'])
@jwt_required()
def send_notification():
    claims = get_jwt()
    if claims['role'] not in ('admin','warden'):
        return jsonify({'error': 'Unauthorized'}), 403
    uid  = get_jwt_identity()
    data = request.get_json()
    if not data.get('title') or not data.get('message'):
        return jsonify({'error': 'title and message required'}), 400

    n = Notification(
        title=data['title'],
        message=data['message'],
        notif_type=data.get('notif_type','announcement'),
        target_role=data.get('target_role','all'),
        sent_by=uid,
        is_email=data.get('is_email', False),
    )
    db.session.add(n)
    db.session.commit()

    # Optional email blast
    if n.is_email:
        _send_email_blast(n)

    return jsonify({'message': 'Notification sent', 'notification': n.to_dict()}), 201

@notification_bp.route('/<int:nid>', methods=['DELETE'])
@jwt_required()
def delete_notification(nid):
    claims = get_jwt()
    if claims['role'] not in ('admin','warden'):
        return jsonify({'error': 'Unauthorized'}), 403
    n = Notification.query.get_or_404(nid)
    db.session.delete(n)
    db.session.commit()
    return jsonify({'message': 'Notification deleted'}), 200


def _send_email_blast(notif):
    target = notif.target_role
    q = User.query.filter_by(is_active=True)
    if target != 'all':
        q = q.filter_by(role=target)
    users = q.all()
    for u in users:
        try:
            msg = Message(subject=f"[Hostel] {notif.title}",
                          recipients=[u.email],
                          body=notif.message)
            mail.send(msg)
        except Exception:
            pass  # Log in production
