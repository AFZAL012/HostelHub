import os
import sys
from datetime import datetime, timedelta
import random

# Define base path
project_root = r'c:\Users\sahnn\OneDrive\Desktop\hostle'
backend_path = os.path.join(project_root, 'backend')

# Add backend to path
sys.path.append(backend_path)

# Change directory to backend to ensure local imports work
os.chdir(backend_path)

from app import create_app
from database.db import db
from models import Student, EntryExit, User

def seed_logs():
    app = create_app()
    with app.app_context():
        students = Student.query.all()
        if not students:
            print("No students found. Please run seed_db.py first.")
            return

        # Get a warden or admin to be the 'logged_by'
        staff = User.query.filter(User.role.in_(['admin', 'warden'])).first()
        staff_id = staff.user_id if staff else None

        logs = []
        now = datetime.utcnow()

        for i in range(20):
            student = random.choice(students)
            entry_type = random.choice(['entry', 'exit'])
            method = random.choice(['qr_scan', 'manual'])
            # Create logs over the last 3 days
            timestamp = now - timedelta(hours=random.randint(0, 72))
            
            log = EntryExit(
                student_id=student.student_id,
                entry_type=entry_type,
                method=method,
                timestamp=timestamp,
                logged_by=staff_id,
                remarks="Routine check" if method == 'manual' else None
            )
            db.session.add(log)
        
        db.session.commit()
        print(f"Seeded 20 entry/exit logs.")

if __name__ == '__main__':
    seed_logs()
