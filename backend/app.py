from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_mail import Mail
from config import Config

from database.db import db, jwt, mail

def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)
    jwt.init_app(app)
    mail.init_app(app)
    CORS(app) # Allow all origins by default for all routes

    # Register all blueprints
    from routes.auth_routes import auth_bp
    from routes.student_routes import student_bp
    from routes.room_routes import room_bp
    from routes.complaint_routes import complaint_bp
    from routes.leave_routes import leave_bp
    from routes.payment_routes import payment_bp
    from routes.notification_routes import notification_bp
    from routes.dashboard_routes import dashboard_bp
    from routes.entry_exit_routes import entry_exit_bp
    from routes.attendance_routes import attendance_bp

    app.register_blueprint(auth_bp,         url_prefix='/api/auth')
    app.register_blueprint(student_bp,      url_prefix='/api/students')
    app.register_blueprint(room_bp,         url_prefix='/api/rooms')
    app.register_blueprint(complaint_bp,    url_prefix='/api/complaints')
    app.register_blueprint(leave_bp,        url_prefix='/api/leave')
    app.register_blueprint(payment_bp,      url_prefix='/api/payments')
    app.register_blueprint(notification_bp, url_prefix='/api/notifications')
    app.register_blueprint(dashboard_bp,    url_prefix='/api/dashboard')
    app.register_blueprint(entry_exit_bp,   url_prefix='/api/entry-exit')
    app.register_blueprint(attendance_bp,   url_prefix='/api/attendance')

    with app.app_context():
        db.create_all()
        print("\n=== REGISTERED URL RULES ===")
        for rule in app.url_map.iter_rules():
            print(f"{rule.endpoint}: {rule.methods} {rule.rule}")
        print("============================\n")

    return app

if __name__ == '__main__':
    app = create_app()
    # Use 'stat' reloader to avoid watchdog scanning all site-packages
    app.run(debug=True, host='0.0.0.0', port=5000, reloader_type='stat')
