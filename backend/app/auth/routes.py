from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from .. import models, schemas
from .. database import get_db
from . import hash_password, verify_password, create_access_token, get_current_user

# create router

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    """
    Register a new user.
    
    Steps:
    1. Check if email already exists
    2. Check if username already exists
    3. Hash the password
    4. Create new user in database
    5. Return user data (without password!)
    
    Args:
        user_data: User registration data (email, username, password)
        db: Database session
        
    Returns:
        Created user data
        
    Raises:
        HTTPException 400: If email or username already exists
    """

    # check if email or username already exists
    existing_user = db.query(models.User).filter(
        models.User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    existing_username = db.query(models.User).filter(
        models.User.username == user_data.username
    ).first()

    if existing_username:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already taken"
        )
    
    # hash password

    hashed_password = hash_password(user_data.password)

    # create new user
    new_user = models.User(
        email=user_data.email,
        username=user_data.username,
        password_hash=hashed_password
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user) # refresh to get new id
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to create user due to integrity error"
        )
    
    return new_user


@router.post("/login", response_model=schemas.Token)
def login(user_data: schemas.UserLogin, db: Session = Depends(get_db)):
    """
    Login user and return JWT token.
    
    Steps:
    1. Find user by email
    2. Verify password
    3. Create JWT token
    4. Return token
    
    Args:
        user_data: Login credentials (email, password)
        db: Database session
        
    Returns:
        JWT access token
        
    Raises:
        HTTPException 401: If credentials are invalid
    """

    # find user by email

    user = db.query(models.User).filter(
        models.User.email == user_data.email
    ).first()

    # check if user exists and password is correct
    if not user or not verify_password(user_data.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create JWT token
    # "sub" (subject) is a standard JWT claim for user identifier
    access_token = create_access_token(data={"sub": str(user.id)})

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.get("/me", response_model=schemas.UserResponse)
async def get_me(current_user: models.User = Depends(get_current_user)):
    """
    Get current authenticated user's information.
    
    This route is protected: only authenticated users can access it.
    FastAPI automatically:
    1. Extracts JWT token from Authorization header
    2. Validates token
    3. Gets user from database
    4. Passes user to this function
    
    Args:
        current_user: Automatically injected by get_current_user dependency
        
    Returns:
        Current user data
    """
    return current_user