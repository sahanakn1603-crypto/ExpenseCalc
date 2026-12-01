
from decimal import Decimal
from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, Field, ConfigDict, model_validator


ExpenseCategory = Literal[
    "Food",
    "Accommodation",
    "Transport",
    "Shopping",
    "Entertainment",
    "Groceries",
    "Utilities",
    "Travel",
    "Other",
]


class ExpenseSplitCreateRequest(BaseModel):
    participant_id: UUID
    amount_owed: Decimal | None = Field(
        default=None,
        gt=0,
        max_digits=12,
        decimal_places=2,
    )


class ExpenseCreateRequest(BaseModel):
    description: str = Field(min_length=1, max_length=200)
    notes: str | None = None

    total_amount: Decimal = Field(
        gt=0,
        max_digits=12,
        decimal_places=2,
    )

    category: ExpenseCategory = "Other"
    expense_date: date
    receipt_url: str | None = None

    paid_by_participant_id: UUID

    split_type: Literal["equal", "custom"]

    splits: list[ExpenseSplitCreateRequest] = Field(min_length=1)

    @model_validator(mode="after")
    def validate_splits(self):
        participant_ids = [
            split.participant_id for split in self.splits
        ]

        if len(participant_ids) != len(set(participant_ids)):
            raise ValueError("Duplicate participants are not allowed")

        if self.split_type == "custom":
            if any(split.amount_owed is None for split in self.splits):
                raise ValueError(
                    "Every participant needs an amount for custom splits"
                )

            split_total = sum(
                (split.amount_owed for split in self.splits),
                Decimal("0.00"),
            )

            if split_total != self.total_amount:
                raise ValueError(
                    "The sum of individual shares must equal the total expense"
                )

        elif any(split.amount_owed is not None for split in self.splits):
            raise ValueError(
                "Do not provide individual amounts for equal splits"
            )

        return self


class ExpenseSplitResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    participant_id: UUID
    amount_owed: Decimal


class ExpenseResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    group_id: UUID
    description: str
    notes: str | None
    total_amount: Decimal
    category: str
    expense_date: date
    receipt_url: str | None
    paid_by_participant_id: UUID
    created_by: UUID
    created_at: datetime
    splits: list[ExpenseSplitResponse]
