"""
Comments API routes.

Endpoints:
- POST /posts/{post_id}/comments - Add comment to post
- GET /posts/{post_id}/comments - Get all comments on post
- DELETE /comments/{comment_id} - Delete own comment
"""

from fastapi import APIRouter, Depends, status, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from uuid import UUID

from .. import models, schemas
from ..database import get_db
from ..auth import get_current_user

# create router
router = APIRouter(tags=["Comments"])

@router.post("/posts/{post_id}/comments", response_model=schemas.CommentResponse, status_code=status.HTTP_201_CREATED)
def create_comment(
    post_id: UUID,
    comment_data: schemas.CommentCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Add a comment to a post.
    
    Protected route: User must be authenticated.
    
    Steps:
    1. Check if post exists
    2. Create comment
    3. Save to database
    4. Return comment with username
    
    Args:
        post_id: UUID of post to comment on
        comment_data: Comment content
        db: Database session
        current_user: Authenticated user
        
    Returns:
        Created comment with username
        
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
    
    # create new comment
    new_comment = models.Comment(
        post_id=post_id,
        user_id=current_user.id,
        content=comment_data.content
    )

    # save to database
    db.add(new_comment)
    db.commit()
    db.refresh(new_comment)

    # add username for response
    new_comment.username = current_user.username

    return new_comment

@router.get("/posts/{post_id}/comments", response_model=List[schemas.CommentResponse])
def get_comments(
    post_id: UUID,
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db)
):
    """
    Get all comments on a post.
    
    Public route: Anyone can view comments.
    
    Args:
        post_id: UUID of post
        skip: Pagination offset
        limit: Comments per page
        db: Database session
        
    Returns:
        List of comments with usernames
        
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
    
    # get comments (oldest first for better reading experience)
    comments = db.query(models.Comment).filter(
        models.Comment.post_id == post_id
    ).order_by(models.Comment.created_at).offset(skip).limit(limit).all()

    # add usernames to each comment
    result = []
    for comment in comments:
        user = db.query(models.User).filter(models.User.id == comment.user_id).first()
        comment.username = user.username if user else "Unknown"
        result.append(comment)

    return result

@router.delete("/comments/{comment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_comment(
    comment_id: UUID,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    """
    Delete a comment (only owner can delete).
    
    Protected route: User must be authenticated.
    
    Args:
        comment_id: UUID of comment to delete
        db: Database session
        current_user: Authenticated user
        
    Raises:
        HTTPException 404: If comment not found
        HTTPException 403: If user doesn't own the comment
    """

    # find comment
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id).first()

    if not comment:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Comment not found"
        )
    
    # check if current user owns the comment
    if comment.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this comment"
        )
    
    # delete comment
    db.delete(comment)
    db.commit()

    return None