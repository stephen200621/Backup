from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import os
import shutil
from pathlib import Path
from pathlib import Path
from google.oauth2 import id_token
from google.auth.transport import requests as google_requests
import requests
from .. import crud, models, schemas, database, auth_utils

router = APIRouter(
    prefix="/auth",
    tags=["auth"]
)

# Define upload directory
UPLOAD_DIR = Path("static/profile_pics")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/token")

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID", "178812653359-ue6hti2qmtr955m1jo2bue1egimd5f7f.apps.googleusercontent.com")

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.post("/register", response_model=schemas.User)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    return crud.create_user(db=db, user=user)

@router.post("/token", response_model=schemas.Token)
def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, email=form_data.username)
    if not user or not auth_utils.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth_utils.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth_utils.create_access_token(
        data={"sub": user.email}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/google")
async def google_auth(request: schemas.GoogleLoginRequest, db: Session = Depends(get_db)):
    try:
        idinfo = None
        try:
            # First, try to verify as an ID Token (JWT)
            idinfo = id_token.verify_oauth2_token(request.token, google_requests.Request(), GOOGLE_CLIENT_ID)
        except ValueError:
            # If invalid ID token, try as an Access Token via UserInfo endpoint
            try:
                response = requests.get(
                    "https://www.googleapis.com/oauth2/v3/userinfo",
                    headers={"Authorization": f"Bearer {request.token}"}
                )
                if response.status_code == 200:
                    idinfo = response.json()
                else:
                    raise ValueError("Invalid access token")
            except Exception as e:
                print(f"Access Token Validation Error: {str(e)}")
                raise HTTPException(status_code=400, detail="Invalid Google token")

        if not idinfo:
            raise HTTPException(status_code=400, detail="Could not validate Google token")

        # ID token is valid. Get the user's Google Account ID from the decoded token.
        email = idinfo['email']
        name = idinfo.get('name', '')
        picture = idinfo.get('picture', '')

        # Check if user exists
        user = crud.get_user_by_email(db, email=email)
        if not user:
            # Create user if doesn't exist
            # Generate a random password for social login users
            temp_password = os.urandom(24).hex()
            user_create = schemas.UserCreate(email=email, name=name, password=temp_password)
            user = crud.create_user(db, user_create)
            
            # Update additional fields
            if picture:
                user.profile_picture = picture
                db.commit()

        # Create access token
        access_token_expires = timedelta(minutes=auth_utils.ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = auth_utils.create_access_token(
            data={"sub": user.email}, expires_delta=access_token_expires
        )
        return {"access_token": access_token, "token_type": "bearer"}
    except ValueError as e:
        # Invalid token
        print(f"Google Auth Error: {str(e)}")
        raise HTTPException(status_code=400, detail="Invalid Google token")
    except Exception as e:
        print(f"General Auth Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = auth_utils.jwt.decode(token, auth_utils.SECRET_KEY, algorithms=[auth_utils.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = schemas.TokenData(email=email)
    except auth_utils.JWTError:
        raise credentials_exception
    user = crud.get_user_by_email(db, email=token_data.email)
    if user is None:
        raise credentials_exception
    return user

@router.get("/me")
async def read_users_me(current_user: models.User = Depends(get_current_user)):
    return {
        "id": current_user.id,
        "email": current_user.email,
        "name": current_user.name,
        "role": current_user.role,
        "profile_picture": current_user.profile_picture,
        "created_at": current_user.created_at
    }

@router.post("/update-profile-picture")
async def update_profile_picture(
    file: UploadFile = File(...),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Validate file type
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")
    
    # Create file name
    file_extension = os.path.splitext(file.filename)[1]
    file_name = f"user_{current_user.id}{file_extension}"
    file_path = UPLOAD_DIR / file_name
    
    # Save file
    with file_path.open("wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Update user in DB
    # The URL will be /static/profile_pics/user_id.ext
    picture_url = f"http://localhost:8001/static/profile_pics/{file_name}"
    current_user.profile_picture = picture_url
    db.commit()
    db.refresh(current_user)
    
    return {"profile_picture": picture_url}
