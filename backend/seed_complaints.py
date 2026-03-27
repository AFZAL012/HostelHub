import os
import sys
from datetime import datetime, timedelta

# Define base path
project_root = r'c:\Users\sahnn\OneDrive\Desktop\hostle'
backend_path = os.path.join(project_root, 'backend')

# Add backend to path
sys.path.append(backend_path)

# Change directory to backend to ensure local imports work
os.chdir(backend_path)

from app import create_app
from database.db import db
from models import User, Student, Complaint

def seed_complaints():
    app = create_app()
    with app.app_context():
        # Get some students
        students = Student.query.all()
        if not students:
            print("No students found. Please run seed_db.py first.")
            return

        complaint_data = [
            {
                'title': 'Leaking tap in bathroom',
                'description': 'The tap in the 1st floor common bathroom is leaking constantly.',
                'category': 'plumbing',
                'priority': 'medium',
                'status': 'pending'
            },
            {
                'title': 'WiFi not working',
                'description': 'WiFi signal is very weak in room 101.',
                'category': 'internet',
                'priority': 'high',
                'status': 'in_progress'
            },
            {
                'title': 'Broken chair',
                'description': 'One of the chairs in the study room has a broken leg.',
                'category': 'furniture',
                'priority': 'low',
                'status': 'pending'
            },
            {
                'title': 'Tube light flickering',
                'description': 'The tube light in the corridor near room 201 is flickering.',
                'category': 'electrical',
                'priority': 'medium',
                'status': 'resolved',
                'resolution': 'Replaced the starter and tube.'
            }
        ]

        for i, data in enumerate(complaint_data):
            # Assign to different students cyclically
            student = students[i % len(students)]
            
            existing = Complaint.query.filter_by(title=data['title'], student_id=student.student_id).first()
            if not existing:
                complaint = Complaint(
                    student_id=student.student_id,
                    title=data['title'],
                    description=data['description'],
                    category=data['category'],
                    priority=data['priority'],
                    status=data['status'],
                    resolution=data.get('resolution'),
                    created_at=datetime.utcnow() - timedelta(days=i)
                )
                db.session.add(complaint)
        
        db.session.commit()
        print(f"Seeded {len(complaint_data)} complaints.")

if __name__ == '__main__':
    seed_complaints()
