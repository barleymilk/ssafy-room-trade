"""add email and password to users

Revision ID: ff8fa4403c35
Revises: 
Create Date: 2026-05-17 05:20:30.231534
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'ff8fa4403c35'
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('users', sa.Column('email', sa.String(length=120), nullable=True))
    op.add_column('users', sa.Column('password', sa.String(length=255), nullable=True))

    op.execute("UPDATE users SET email = CONCAT(id, '@example.com') WHERE email IS NULL OR email = ''")
    op.execute("UPDATE users SET password = 'not-set' WHERE password IS NULL OR password = ''")

    op.alter_column('users', 'email', existing_type=sa.String(length=120), nullable=False)
    op.alter_column('users', 'password', existing_type=sa.String(length=255), nullable=False)
    op.create_unique_constraint('uq_users_email', 'users', ['email'])


def downgrade() -> None:
    op.drop_constraint('uq_users_email', 'users', type_='unique')
    op.drop_column('users', 'password')
    op.drop_column('users', 'email')
