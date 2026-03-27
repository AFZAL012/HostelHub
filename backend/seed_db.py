from app import create_app, db
from models import Block, Room, User, Student
from werkzeug.security import generate_password_hash

def seed():
    app = create_app()
    with app.app_context():
        # 0. Clear existing data (optional, but good for fresh sync)
        # db.drop_all()
        # db.create_all()

        # 1. Create Blocks
        if not Block.query.filter_by(name='A').first():
            b1 = Block(name='A', total_rooms=10)
            db.session.add(b1)
        if not Block.query.filter_by(name='B').first():
            b2 = Block(name='B', total_rooms=10)
            db.session.add(b2)
        db.session.commit()

        # 2. Create Rooms
        block_a = Block.query.filter_by(name='A').first()
        if not Room.query.filter_by(room_number='101', block_id=block_a.block_id).first():
            r1 = Room(room_number='101', block_id=block_a.block_id, capacity=2, room_type='double', floor=1, monthly_fee=3000)
            r2 = Room(room_number='102', block_id=block_a.block_id, capacity=2, room_type='double', floor=1, monthly_fee=3000)
            r3 = Room(room_number='201', block_id=block_a.block_id, capacity=1, room_type='single', floor=2, monthly_fee=5000)
            db.session.add_all([r1, r2, r3])
        
        db.session.commit()

        # 3. Create Students with Preferences
        students_data = [
            {
                'name': 'Rahul Kumar', 'email': 'rahul@test.com', 'roll': 'CS101',
                'pref': {'sleep': 'early_bird', 'study': 'morning', 'clean': 5, 'hobbies': 'reading,coding'}
            },
            {
                'name': 'Amit Singh', 'email': 'amit@test.com', 'roll': 'CS102',
                'pref': {'sleep': 'night_owl', 'study': 'late_night', 'clean': 2, 'hobbies': 'gaming,music'}
            },
            {
                'name': 'Sanya Mirza', 'email': 'sanya@test.com', 'roll': 'CS103',
                'pref': {'sleep': 'flexible', 'study': 'flexible', 'clean': 4, 'hobbies': 'social,fitness'}
            },
            {
                'name': 'Vikram Rathore', 'email': 'vikram@test.com', 'roll': 'CS104',
                'pref': {'sleep': 'early_bird', 'study': 'morning', 'clean': 4, 'hobbies': 'reading,chess'}
            }
        ]

        for s in students_data:
            if not User.query.filter_by(email=s['email']).first():
                user = User(name=s['name'], email=s['email'], password=generate_password_hash('student123'), role='student')
                db.session.add(user)
                db.session.flush()
                
                student = Student(
                    user_id=user.user_id,
                    roll_number=s['roll'],
                    course='B.Tech',
                    branch='CSE',
                    year=1,
                    sleep_schedule=s['pref']['sleep'],
                    study_habits=s['pref']['study'],
                    cleanliness=s['pref']['clean'],
                    hobbies=s['pref']['hobbies']
                )
                db.session.add(student)

        # 4. Create Admin & Warden
        if not User.query.filter_by(email='admin@test.com').first():
            admin = User(name='Hostel Admin', email='admin@test.com', role='admin')
            admin.set_password('admin123')
            db.session.add(admin)
        
        if not User.query.filter_by(email='warden@test.com').first():
            warden = User(name='B-Block Warden', email='warden@test.com', role='warden')
            warden.set_password('warden123')
            db.session.add(warden)

        db.session.commit()
        print("Database seeded with Admin, Warden, Blocks, Rooms, and Students.")

if __name__ == '__main__':
    seed()
