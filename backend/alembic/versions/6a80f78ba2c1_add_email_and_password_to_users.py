"""add email and password to users

Revision ID: 6a80f78ba2c1
Revises: ff8fa4403c35
Create Date: 2026-05-17 07:44:59.769670
"""
from typing import Sequence, Union

from alembic import op


revision: str = "6a80f78ba2c1"
down_revision: Union[str, None] = "ff8fa4403c35"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    pass


def downgrade() -> None:
    pass
