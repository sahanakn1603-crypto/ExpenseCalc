
import uuid
from datetime import datetime

from sqlalchemy import (
    String,
    Text,
    Boolean,
    DateTime,
    ForeignKey,
    CheckConstraint,
    UniqueConstraint,
    func,
)
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database import Base


class Group(Base):
    __tablename__ = "groups"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    name: Mapped[str] = mapped_column(
        String(120),
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    category: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )

    cover_image_url: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    currency: Mapped[str] = mapped_column(
        String(3),
        default="INR",
        nullable=False
    )

    banner_color: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    is_archived: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    created_by: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    participants: Mapped[list["GroupParticipant"]] = relationship(
        back_populates="group",
        cascade="all, delete-orphan",
    )


class GroupParticipant(Base):
    __tablename__ = "group_participants"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid.uuid4
    )

    group_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("groups.id"),
        nullable=False
    )

    user_id: Mapped[uuid.UUID | None] = mapped_column(
        UUID(as_uuid=True),
        ForeignKey("users.id"),
        nullable=True
    )

    guest_name: Mapped[str | None] = mapped_column(
        String(120),
        nullable=True
    )

    member_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    role: Mapped[str] = mapped_column(
        String(20),
        default="member",
        nullable=False
    )

    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False
    )

    __table_args__ = (
        CheckConstraint(
            """
            (
                member_type = 'registered'
                AND user_id IS NOT NULL
                AND guest_name IS NULL
            )
            OR
            (
                member_type = 'guest'
                AND user_id IS NULL
                AND guest_name IS NOT NULL
            )
            """,
            name="check_participant_identity",
        ),

        CheckConstraint(
            "role IN ('admin', 'member')",
            name="check_participant_role",
        ),

        UniqueConstraint(
            "group_id",
            "user_id",
            name="uq_group_registered_user",
        ),
    )

    group: Mapped["Group"] = relationship(
        back_populates="participants"
    )
