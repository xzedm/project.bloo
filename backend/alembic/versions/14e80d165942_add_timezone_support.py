"""Add timezone to datetime columns

Revision ID: add_timezone_support
Revises: 
Create Date: 2026-02-11

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = 'add_timezone_support'
down_revision = None  # Replace with your previous migration ID if any
branch_labels = None
depends_on = None


def upgrade():
    # Convert existing DateTime columns to timezone-aware TIMESTAMPTZ
    # PostgreSQL will automatically convert existing timestamps assuming they are in UTC
    
    # Users table
    op.alter_column('users', 'created_at',
                    existing_type=sa.DateTime(),
                    type_=sa.DateTime(timezone=True),
                    existing_nullable=False)
    
    # Posts table
    op.alter_column('posts', 'created_at',
                    existing_type=sa.DateTime(),
                    type_=sa.DateTime(timezone=True),
                    existing_nullable=False)
    
    # Comments table
    op.alter_column('comments', 'created_at',
                    existing_type=sa.DateTime(),
                    type_=sa.DateTime(timezone=True),
                    existing_nullable=False)
    
    # Likes table
    op.alter_column('likes', 'created_at',
                    existing_type=sa.DateTime(),
                    type_=sa.DateTime(timezone=True),
                    existing_nullable=False)
    
    # Reports table
    op.alter_column('reports', 'created_at',
                    existing_type=sa.DateTime(),
                    type_=sa.DateTime(timezone=True),
                    existing_nullable=False)


def downgrade():
    # Revert to timezone-naive DateTime
    
    # Reports table
    op.alter_column('reports', 'created_at',
                    existing_type=sa.DateTime(timezone=True),
                    type_=sa.DateTime(),
                    existing_nullable=False)
    
    # Likes table
    op.alter_column('likes', 'created_at',
                    existing_type=sa.DateTime(timezone=True),
                    type_=sa.DateTime(),
                    existing_nullable=False)
    
    # Comments table
    op.alter_column('comments', 'created_at',
                    existing_type=sa.DateTime(timezone=True),
                    type_=sa.DateTime(),
                    existing_nullable=False)
    
    # Posts table
    op.alter_column('posts', 'created_at',
                    existing_type=sa.DateTime(timezone=True),
                    type_=sa.DateTime(),
                    existing_nullable=False)
    
    # Users table
    op.alter_column('users', 'created_at',
                    existing_type=sa.DateTime(timezone=True),
                    type_=sa.DateTime(),
                    existing_nullable=False)