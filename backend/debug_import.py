import sys
import os
sys.path.append(os.getcwd())

try:
    from models.room import RoomAllocationRequest
    print("Direct import from models.room SUCCESS")
except Exception as e:
    print(f"Direct import from models.room FAILED: {e}")

try:
    from models import RoomAllocationRequest
    print("Import from models SUCCESS")
except Exception as e:
    print(f"Import from models FAILED: {e}")
    import traceback
    traceback.print_exc()
