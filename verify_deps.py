try:
    import passlib
    print("passlib: OK")
except ImportError:
    print("passlib: MISSING")

try:
    import bcrypt
    print("bcrypt: OK")
except ImportError:
    print("bcrypt: MISSING")

try:
    import multipart
    print("python-multipart (multipart): OK")
except ImportError:
    try:
        import python_multipart
        print("python-multipart (python_multipart): OK")
    except ImportError:
        print("python-multipart: MISSING")

try:
    from jose import jwt
    print("python-jose: OK")
except ImportError:
    print("python-jose: MISSING")

try:
    import sqlalchemy
    print("sqlalchemy: OK")
except ImportError:
    print("sqlalchemy: MISSING")

try:
    import pydantic
    print("pydantic: OK")
except ImportError:
    print("pydantic: MISSING")
