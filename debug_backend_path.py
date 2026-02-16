import sys
print("Debugging import backend...")
try:
    import backend
    print(f"Backend module: {backend}")
    print(f"Backend file: {backend.__file__}")
    
    print("Now importing backend.database...")
    import backend.database
    print("Imported backend.database successfully")
except Exception as e:
    print(f"Error: {e}")
