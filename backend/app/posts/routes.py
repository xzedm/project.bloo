""" 

Posts API routes

Endpoints:
- POST /posts - Create a new post
- GET /posts - Get feed of all posts
- GET /posts/{post-id} - Get single post details
- DELETE /posts/{post-id} - Delete own post

"""

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
from uuid import UUID

from .. import models, schemas
from ..database import get_db
from ..auth import get_current_user, get_current_user_optional

# Create router

router = APIRouter(prefix="/posts", tags=["Posts"])

@router.post("/", response_model=schemas.PostResponse, status_code=status.HTTP_201_CREATED)
def create_post(
    post_data: schemas.PostCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Create new post

    Protected route: User must be authenticated

    Steps:
    1. Create post object
    2. Save to database
    3. Add computed field (like_count, comment_count)
    4. Return post data

    Args:
        post_data: Post content and settings
        db: Database session
        current_user: Authenticated user (from JWT)

    Returns:
        Created post with  counts

    """

    #create new post
    new_post = models.Post(
        user_id=current_user.id,
        content=post_data.content,
        mood=post_data.mood,
        is_anonymous=post_data.is_anonymous
    )

    #save to db
    db.add(new_post)
    db.commit()
    db.refresh(new_post)

    # add computed fields for response
    new_post.like_count = 0
    new_post.comment_count = 0
    new_post.is_liked_by_current_user = False;

    # set username (none if anonymous)
    if post_data.is_anonymous:
        new_post.username = None
    else:
        new_post.username = current_user.username

    return new_post

@router.get("/", response_model=List[schemas.PostResponse])
def get_posts(
    skip: int = Query(0, ge=0), #offset for pagination
    limit: int = Query(20, ge=1, le=100), #max posts to return
    mood: Optional[str] = None, # filter by mood
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(get_current_user_optional)
):
    """
    Get feed of posts with pagination

    Can be accessed without authentication (public feed).
    If authenticated, includes is_liked_by_current_user.
    
    Query Parameters:
        - skip: Number of posts to skip (for pagination)
        - limit: Max posts to return (1-100)
        - mood: Optional mood filter
    
    Args:
        skip: Pagination offset
        limit: Posts per page
        mood: Filter by mood
        db: Database session
        current_user: Optional authenticated user
        
    Returns:
        List of posts with counts
    
    """

    # base query
    query = db.query(models.Post)

    # filter by mood if provided
    if mood:
        query = query.filter(models.Post.mood == mood)

    # order by newest first and paginate
    posts = query.order_by(desc(models.Post.created_at)).offset(skip).limit(limit).all()

    # add computed fields to each post
    result = []
    for post in posts:
        # count likes
        like_count = db.query(models.Like).filter(
            models.Like.post_id == post.id
        ).count()

        # count comments
        comment_count = db.query(models.Comment).filter(
            models.Comment.post_id == post.id
        ).count()

        # check if current user liked the post
        is_liked = False
        if current_user:
            is_liked = db.query(models.Like).filter(
                models.Like.post_id == post.id,
                models.Like.user_id == current_user.id
            ).first() is not None

        # get username (none if anonymous)
        username = None
        if not post.is_anonymous:
            user = db.query(models.User).filter(models.User.id == post.user_id).first()
            username = user.username if user else None
        
        # add computed fields to post object
        post.like_count = like_count
        post.comment_count = comment_count
        post.is_liked_by_current_user = is_liked
        post.username = username

        result.append(post)

    return result

@router.get("/{post_id}", response_model=schemas.PostResponse)
def get_post(
    post_id: UUID,
    db: Session = Depends(get_db),
    current_user: Optional[models.User] = Depends(get_current_user_optional)
):
    """
    Get single post by ID.
    
    Args:
        post_id: UUID of the post
        db: Database session
        current_user: Optional authenticated user
        
    Returns:
        Post data with counts
        
    Raises:
        HTTPException 404: If post not found
    """

    # find post
    post = db.query(models.Post).filter(models.Post.id == post_id).first()

    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # count likes
    like_count = db.query(models.Like).filter(
        models.Like.post_id == post.id
    ).count()

    # count comments
    comment_count = db.query(models.Comment).filter(
        models.Comment.post_id == post.id
    ).count()

    # check if current user liked the post
    is_liked = False
    if current_user:
        is_liked = db.query(models.Like).filter(
            models.Like.post_id == post.id,
            models.Like.user_id == current_user.id
        ).first() is not None

    # get username (none if anonymous)
    username = None
    if not post.is_anonymous:
        user = db.query(models.User).filter(models.User.id == post.user_id).first()
        username = user.username if user else None
    
    # add computed fields
    post.like_count = like_count
    post.comments_count = comment_count
    post.is_liked_by_current_user = is_liked
    post.username = username

    return post

@router.delete("/{post_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_post(
    post_id: UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Delete a post (only owner can delete).
    
    Protected route: User must be authenticated.
    
    Args:
        post_id: UUID of post to delete
        db: Database session
        current_user: Authenticated user
        
    Raises:
        HTTPException 404: If post not found
        HTTPException 403: If user doesn't own the post
    """

    # find post

    post = db.query(models.Post).filter(models.Post.id == post_id).first()

    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # check if current user owns the post
    if post.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this post"
        )
    
    # delete post (cascade will delete comments and likes)
    db.delete(post)
    db.commit()

    return None # 204 No Content

@router.post("/{post_id}/report", response_model=schemas.ReportResponse)
def report_post(
    post_id: UUID,
    report_data: schemas.ReportCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Report a post for inappropriate content.
    
    Protected route: User must be authenticated.
    
    Args:
        post_id: UUID of post to report
        report_data: Reason for report
        db: Database session
        current_user: Authenticated user
        
    Returns:
        Success message
        
    Raises:
        HTTPException 404: If post not found
        HTTPException 400: If user already reported this post
    """

    # check if post exists
    post = db.query(models.Post).filter(models.Post.id == post_id).first()

    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
    
    # check if user already reported this post
    existing_report = db.query(models.Report).filter(
        models.Report.post_id == post_id,
        models.Report.user_id == current_user.id
    ).first()

    if existing_report:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="You have already reported this post"
        )
    
    # create new report
    new_report = models.Report(
        post_id=post_id,
        reason=report_data.reason,
        created_by=current_user.id
    )

    db.add(new_report)
    db.commit()

    return {"message": "Post reported successfully"}