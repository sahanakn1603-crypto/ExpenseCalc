
from datetime import datetime
from uuid import UUID
from typing import Literal

from pydantic import BaseModel, Field, ConfigDict, model_validator


GroupCategory = Literal[
    "Trip",
    "Roommates",
    "Dinner & Parties",
    "Project",
    "Family",
    "Event",
    "Other",
]

GroupCurrency = Literal["INR", "USD", "EUR", "GBP"]


class GroupCreateRequest(BaseModel):
    name: str = Field(min_length=1, max_length=120)
    description: str | None = Field(default=None, max_length=1000)
    category: GroupCategory
    cover_image_url: str | None = None
    currency: GroupCurrency = "INR"
    banner_color: str | None = None


class GroupResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    description: str | None
    category: str
    cover_image_url: str | None
    currency: str
    banner_color: str | None
    is_archived: bool
    created_by: UUID
    created_at: datetime


class GroupCreateResponse(BaseModel):
    message: str
    group: GroupResponse


class GroupParticipantResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID | None
    guest_name: str | None
    member_type: str
    role: str
    joined_at: datetime
    name: str | None = None
    email: str | None = None

class GroupDetailsResponse(GroupResponse):
    participants: list[GroupParticipantResponse]


class ParticipantCreateRequest(BaseModel):
    member_type: Literal["registered", "guest"]
    email: str | None = None
    guest_name: str | None = Field(default=None, min_length=1, max_length=120)

    @model_validator(mode="after")
    def validate_participant(self):
        if self.member_type == "registered":
            if not self.email:
                raise ValueError("Email is required for registered members")
            if self.guest_name:
                raise ValueError("Guest name is only for guest members")

        elif self.member_type == "guest":
            if not self.guest_name or not self.guest_name.strip():
                raise ValueError("Guest name is required")
            if self.email:
                raise ValueError("Email is only for registered members")

        return self


class ParticipantResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    user_id: UUID | None
    guest_name: str | None
    member_type: str
    role: str
    joined_at: datetime
