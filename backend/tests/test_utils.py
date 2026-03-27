import requests

BASE_URL = "http://127.0.0.1:5000/api"

def get_token(email, password="password"):
    """Helper to get a JWT token for a given user."""
    print(f"Fetching token for {email}...")
    try:
        resp = requests.post(f"{BASE_URL}/auth/login", json={
            "email": email,
            "password": password
        }, timeout=10)
        if resp.status_code == 200:
            print(f"Token received for {email}")
            return resp.json().get('access_token')
        else:
            print(f"❌ Login Failed for {email}")
            print(f"Status: {resp.status_code}")
            print(f"Headers: {resp.headers}")
            print(f"Body: {resp.text[:2000]}")
            return None
    except Exception as e:
        print(f"ERROR: {e}")
        return None

def test_endpoint(endpoint, method="GET", token=None, json_data=None):
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    
    url = f"{BASE_URL}{endpoint}"
    print(f"DEBUG: {method} {url}")
    if method == "GET":
        return requests.get(url, headers=headers)
    elif method == "POST":
        return requests.post(url, headers=headers, json=json_data)
    elif method == "PUT":
        return requests.put(url, headers=headers, json=json_data)
    elif method == "DELETE":
        return requests.delete(url, headers=headers)
    return None
