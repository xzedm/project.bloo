from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional, List
from datetime import datetime
from uuid import UUID
from pydantic import field_serializer

#user schemas

class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str

    @field_validator('username')
    def username_alphanumeric(cls, v):
        """Validate that the username is alphanumeric."""
        if len(v) < 3 or len(v) > 20:
            raise ValueError('Username must be between 3 and 20 characters long')
        if not v.replace('_', '').isalnum():
            raise ValueError('Username must be alphanumeric (letters, numbers, underscores)')
        return v

    @field_validator('password')
    def password_strength(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters long')
        return v

class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    username: str
    avatar_url: Optional[str]
    created_at: datetime

    @field_serializer('created_at')
    def serialize_created_at(self, dt: datetime, _info):
        """Serialize datetime to ISO format with timezone"""
        if dt.tzinfo is None:
            # If naive datetime, assume UTC
            from datetime import timezone
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat()

    class Config:
        from_attributes = True


class UserLogin(BaseModel):
    email: EmailStr
    password: str

# post schemas

class PostCreate(BaseModel):
    content: str
    mood: str  # Should match MoodEnum values
    is_anonymous: bool = False

    @field_validator('content')
    def content_not_empty(cls, v):
        if len(v.strip()) < 1:
            raise ValueError('Post content cannot be empty')
        if len(v.strip()) > 1000:
            raise ValueError('Post content cannot exceed 1000 characters')
        return v.strip()

class PostResponse(BaseModel):
    id: UUID
    user_id: UUID
    content: str
    mood: str
    is_anonymous: bool
    created_at: datetime
    username: Optional[str]  # Include username for non-anonymous posts
    like_count: int
    comment_count: int
    is_liked_by_user: Optional[bool] = False  # To indicate if the requesting user liked the post

    @field_serializer('created_at')
    def serialize_created_at(self, dt: datetime, _info):
        """Serialize datetime to ISO format with timezone"""
        if dt.tzinfo is None:
            # If naive datetime, assume UTC
            from datetime import timezone
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat()

    class Config:
        from_attributes = True


# comment schemas

class CommentCreate(BaseModel):
    content: str

    @field_validator('content')
    def content_not_empty(cls, v):
        if len(v.strip()) < 1:
            raise ValueError('Comment content cannot be empty')
        if len(v.strip()) > 500:
            raise ValueError('Comment content cannot exceed 500 characters')
        return v.strip()


class CommentResponse(BaseModel):
    id: UUID
    post_id: UUID
    user_id: UUID
    content: str
    username:str
    created_at: datetime

    @field_serializer('created_at')
    def serialize_created_at(self, dt: datetime, _info):
        """Serialize datetime to ISO format with timezone"""
        if dt.tzinfo is None:
            # If naive datetime, assume UTC
            from datetime import timezone
            dt = dt.replace(tzinfo=timezone.utc)
        return dt.isoformat()

    class Config:
        from_attributes = True


#like schemas

class LikeResponse(BaseModel):
    post_id: UUID
    liked: bool
    like_count: int


# report schemas

class ReportCreate(BaseModel):
    reason: str

    @field_validator('reason')
    def reason_not_empty(cls, v):
        if len(v.strip()) < 10:
            raise ValueError('Reason must be at least 10 characters')
        if len(v.strip()) > 500:
            raise ValueError('Report reason cannot exceed 300 characters')
        return v.strip()

class ReportResponse(BaseModel):
    messages: str


# token schemas (For jwt)

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"

class TokenData(BaseModel):
    user_id: Optional[str] = None