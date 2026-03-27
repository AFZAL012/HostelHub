import requests

BASE_URL = "http://localhost:5000/api"

def verify():
    # 1. Login to get token
    try:
        login_resp = requests.post(f"{BASE_URL}/auth/login", json={
            "email": "admin@test.com",
            "password": "password123"
        })
        if login_resp.status_code != 200:
            # Try to register if login fails (first run)
             requests.post(f"{BASE_URL}/auth/register", json={
                "name": "Admin", "email": "admin@test.com", "password": "password123", "role": "admin"
            })
             login_resp = requests.post(f"{BASE_URL}/auth/login", json={
                "email": "admin@test.com", "password": "password123"
            })

        token = login_resp.json().get('access_token')
        headers = {"Authorization": f"Bearer {token}"}

        # 2. Check overview
        resp = requests.get(f"{BASE_URL}/dashboard/overview", headers=headers)
        print(f"Overview Status: {resp.status_code}")
        if resp.status_code == 200:
            print("Dashboard Data Received:")
            print(resp.json())
        else:
            print(f"Dashboard Error: {resp.text}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    verify()
