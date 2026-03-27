import time
from test_utils import get_token, test_endpoint

def run_flow_tests():
    print("\n=== STARTING INTEGRATION FLOW TESTS ===")

    admin_token = get_token("admin@test.com", "admin123")
    student_token = get_token("rahul@test.com", "student123")

    if not admin_token or not student_token:
        print("❌ Login failed, skipping flows.")
        return

    # 1. Student applies for leave
    print("\n[Flow 1] Student applies for leave...")
    leave_data = {
        "from_date": "2026-04-01",
        "to_date": "2026-04-05",
        "reason": "Family Function",
        "leave_type": "home_visit"
    }
    apply_resp = test_endpoint("/leave/", method="POST", token=student_token, json_data=leave_data)
    if apply_resp.status_code == 201:
        leave_id = apply_resp.json().get('leave', {}).get('leave_id')
        print(f"✅ Leave Applied (ID: {leave_id})")
    else:
        print(f"❌ Failed to apply leave: {apply_resp.status_code}")
        print(f"Response: {apply_resp.text[:500]}")
        return

    # 2. Admin approves leave
    print(f"\n[Flow 2] Admin approves leave for ID: {leave_id}...")
    approve_data = {"status": "approved", "review_note": "Enjoy!"}
    approve_resp = test_endpoint(f"/leave/review/{leave_id}", method="PUT", token=admin_token, json_data=approve_data)
    if approve_resp.status_code == 200:
        print("✅ Leave Approved by Admin")
    else:
        print(f"❌ Failed to approve leave: {approve_resp.status_code}")
        print(f"Response: {approve_resp.text}")

    # 3. Verify status for student
    print("\n[Flow 3] Student checks leave status...")
    status_resp = test_endpoint("/leave/", token=student_token)
    leaves = status_resp.json()
    if isinstance(leaves, dict): leaves = leaves.get('leaves', [])
    print(f"DEBUG: Found {len(leaves)} leaves for student.")
    for l in leaves: print(f" - ID: {l.get('leave_id')}, Status: {l.get('status')}")
    my_leave = next((l for l in leaves if l['leave_id'] == leave_id), None)
    if my_leave and my_leave['status'] == 'approved':
        print("✅ Student sees APPROVED status (Flow SUCCESS)")
    else:
        print(f"❌ Status mismatch or leave not found: {my_leave}")

    print("\n=== INTEGRATION FLOWS COMPLETE ===")

if __name__ == "__main__":
    run_flow_tests()
