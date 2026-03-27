from test_utils import get_token, test_endpoint

def run_rbac_tests():
    print("\n--- Running RBAC Test Matrix ---")
    
    admin_token = get_token("admin@test.com", "admin123")
    student_token = get_token("rahul@test.com", "student123")
    
    # Matrix: Endpoint | Role | Expected
    matrix = [
        # Dashboard Overview (Admin/Warden only)
        ("/dashboard/overview", "admin", 200),
        ("/dashboard/overview", "student", 403),
        
        # Students List (Admin/Warden only)
        ("/students/", "admin", 200),
        ("/students/", "student", 403),
        
        # Rooms List (Admin/Warden only - we restricted this to prevent student snooping)
        ("/rooms/", "admin", 200),
        ("/rooms/", "student", 403),
        
        # Complaints (Student can create, Admin can list all)
        ("/complaints/", "admin", 200),
        ("/complaints/", "student", 200),
        
        # Payments bulk-generate (Admin only)
        ("/payments/bulk-generate", "admin", 405), # 405 because it needs POST, not GET. Let's test method protection too.
    ]
    
    for endpoint, role, expected in matrix:
        token = admin_token if role == "admin" else student_token
        resp = test_endpoint(endpoint, token=token)
        
        if resp.status_code == expected:
            print(f"✅ {endpoint} | {role} | Expected: {expected} | Actual: {resp.status_code}")
        else:
            print(f"❌ {endpoint} | {role} | Expected: {expected} | Actual: {resp.status_code}")

    # Special case: POST /api/payments/bulk-generate
    print("\nTesting POST /api/payments/bulk-generate (Admin vs Student)")
    
    admin_post = test_endpoint("/payments/bulk-generate", method="POST", token=admin_token, json_data={"month_year": "2024-03", "due_date": "2024-04-01"})
    print(f"Admin POST: {admin_post.status_code} (Expected 201 or similar)")
    
    student_post = test_endpoint("/payments/bulk-generate", method="POST", token=student_token, json_data={"month_year": "2024-03", "due_date": "2024-04-01"})
    print(f"Student POST: {student_post.status_code} (Expected 403)")
    if student_post.status_code == 403:
        print("✅ RBAC Enforcement: Student cannot bulk-generate fees.")
    else:
        print("❌ RBAC BUG: Student can bulk-generate fees!")

if __name__ == "__main__":
    run_rbac_tests()
