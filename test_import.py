import sys
import os
backend_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "backend")
sys.path.insert(0, backend_path)
print(f"Backend path: {backend_path}")
try:
    import app.main
    print("Imports and syntax OK!")
except Exception as e:
    import traceback
    traceback.print_exc()
    sys.exit(1)
