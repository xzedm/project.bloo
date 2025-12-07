"""
Likes API routes.

Endpoints:
- POST /posts/{post_id}/like - Toggle like on post
"""

from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from uuid import UUID

from .. import models, schemas
from ..database import get_db
from ..auth import get_current_user

# create router
router = APIRouter(tags=["Likes"])

@router.post("/posts/{post_id}/like", response_model=schemas.LikeResponse)
def toggle_like(
    post_id: UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Toggle like on a post.
    
    If user hasn't liked: Add like
    If user has liked: Remove like (unlike)
    
    Protected route: User must be authenticated.
    
    Args:
        post_id: UUID of post to like/unlike
        db: Database session
        current_user: Authenticated user
        
    Returns:
        Like status and count
        
    Raises:
        HTTPException 404: If post not found
    """
     
    # check if post exists
    post = db.query(models.Post).filter(models.Post.id == post_id).first()

    if not post:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Post not found"
        )
     
    # check if user already liked the post
    existing_like = db.query(models.Like).filter(
        models.Like.post_id == post_id,
        models.Like.user_id == current_user.id
    ).first()

    if existing_like:
        # unlike: remove the like
        db.delete(existing_like)
        db.commit()
        liked = False
    else:
        # like: add new like
        new_like = models.Like(
            post_id=post_id,
            user_id=current_user.id
        )
        db.add(new_like)
        db.commit()
        liked = True

    # count total likes for the post
    like_count = db.query(models.Like).filter(
        models.Like.post_id == post_id
    ).count()

    return {
        "post_id": post_id,
        "liked": liked,
        "like_count": like_count
    }
    