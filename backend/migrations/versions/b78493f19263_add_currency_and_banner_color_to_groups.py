
"""add currency and banner color to groups

Revision ID: b78493f19263
Revises: d153e4315454
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = 'b78493f19263'
down_revision: Union[str, Sequence[str], None] = 'd153e4315454'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # Add currency with a temporary default for existing records.
    op.add_column(
        'groups',
        sa.Column(
            'currency',
            sa.String(length=3),
            nullable=False,
            server_default='INR'
        )
    )

    # Remove the database-level default after existing rows are populated.
    op.alter_column(
        'groups',
        'currency',
        server_default=None
    )

    # Add optional banner color.
    op.add_column(
        'groups',
        sa.Column(
            'banner_color',
            sa.Text(),
            nullable=True
        )
    )


def downgrade() -> None:
    op.drop_column('groups', 'banner_color')
    op.drop_column('groups', 'currency')
