try:
    from backend.main import app
    print("Backend imported successfully!")
except Exception as e:
    print(f"Failed to import backend: {e}")
    import traceback
    traceback.print_exc()
