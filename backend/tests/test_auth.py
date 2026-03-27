from test_utils import get_token, test_endpoint

def run_auth_tests():
    print("\n--- Running AUTH Tests ---")
    
    # 1. Login with valid admin credentials
    admin_token = get_token("admin@test.com", "admin123")
    if admin_token:
        print("✅ Login Admin: SUCCESS")
    else:
        print("❌ Login Admin: FAILED")

    # 2. Login with valid student credentials
    student_token = get_token("rahul@test.com", "student123")
    if student_token:
        print("✅ Login Student: SUCCESS")
    else:
        print("❌ Login Student: FAILED")

    # 3. Login with invalid password
    bad_token = get_token("admin@test.com", "wrongpassword")
    if not bad_token:
        print("✅ Login Wrong Password: REJECTED (Correct)")
    else:
        print("❌ Login Wrong Password: ACCEPTED (BUG!)")

    # 4. Access protected route without token
    resp = test_endpoint("/students/")
    if resp.status_code == 401:
        print("✅ Access Without Token: REJECTED (Correct)")
    else:
        print(f"❌ Access Without Token: {resp.status_code} (BUG!)")

if __name__ == "__main__":
    run_auth_tests()
