import time
from test_utils import get_token, test_endpoint

def run_all_tests():
    print("\n=== STARTING COMPREHENSIVE API TESTS ===")
    
    # AUTH SECTION
    print("\n--- Phase 1: Authentication ---")
    admin_token = get_token("admin@test.com", "admin123")
    student_token = get_token("rahul@test.com", "student123")
    
    if admin_token and student_token:
        print("✅ Correct Credentials: LOGIN SUCCESS")
    else:
        print(f"❌ LOGIN FAILED: admin={bool(admin_token)}, student={bool(student_token)}")
        return

    bad_token = get_token("admin@test.com", "wrongpassword")
    if not bad_token:
        print("✅ Wrong Password: REJECTED")
    else:
        print("❌ BUG: Wrong password accepted!")

    # RBAC SECTION
    print("\n--- Phase 2: RBAC Matrix ---")
    matrix = [
        ("/dashboard/overview", "admin", 200),
        ("/dashboard/overview", "student", 403),
        ("/students/", "admin", 200),
        ("/students/", "student", 403),
        ("/rooms/", "admin", 200),
        ("/rooms/", "student", 403),
        ("/complaints/", "admin", 200),
        ("/complaints/", "student", 200),
    ]

    for endpoint, role, expected in matrix:
        token = admin_token if role == "admin" else student_token
        resp = test_endpoint(endpoint, token=token)
        if resp.status_code == expected:
            print(f"✅ {endpoint} | {role} | Expected: {expected} | Actual: {resp.status_code}")
        else:
            print(f"❌ {endpoint} | {role} | Expected: {expected} | Actual: {resp.status_code}")
        time.sleep(0.1)

    # POST PROTECTION
    print("\n--- Phase 3: POST Protection ---")
    # Student attempts to create student (Forbidden)
    s_post = test_endpoint("/students/", method="POST", token=student_token, json_data={"name": "Hacker", "email": "h@test.com", "roll_number": "HACK"})
    if s_post.status_code == 403:
        print("✅ Student POST /students/: 403 FORBIDDEN (Correct)")
    else:
        print(f"❌ Student POST /students/: {s_post.status_code} (BUG!)")

    print("\n=== TESTS COMPLETE ===")

if __name__ == "__main__":
    run_all_tests()
