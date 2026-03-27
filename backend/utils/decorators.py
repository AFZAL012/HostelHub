from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt, verify_jwt_in_request

def require_role(roles):
    """
    Decorator to restrict access to specific roles.
    'roles' can be a string (single role) or a list/tuple of strings.
    """
    if isinstance(roles, str):
        roles = [roles]

    def wrapper(fn):
        @wraps(fn)
        def decorated(*args, **kwargs):
            # Ensure JWT is valid
            verify_jwt_in_request()
            
            # Get user identity from JWT
            from models import User
            from flask_jwt_extended import get_jwt_identity
            user_id = get_jwt_identity()
            user = User.query.get(int(user_id))
            
            if not user or user.role not in roles:
                return jsonify({"error": f"Access denied. Required roles: {', '.join(roles)}"}), 403
            
            return fn(*args, **kwargs)
        return decorated
    return wrapper
