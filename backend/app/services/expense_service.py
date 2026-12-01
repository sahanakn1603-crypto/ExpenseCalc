
from decimal import Decimal, ROUND_DOWN
from pathlib import PurePosixPath
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.expense import Expense, ExpenseSplit
from app.models.group import GroupParticipant
from app.models.user import User
from app.schemas.expense import ExpenseCreateRequest


def validate_receipt_path(
    receipt_path: str | None,
    group_id: UUID,
) -> None:
    """Ensure a receipt belongs to the specified group."""

    if receipt_path is None:
        return

    path = PurePosixPath(receipt_path)

    if (
        path.is_absolute()
        or len(path.parts) != 2
        or path.parts[0] != str(group_id)
        or path.parts[1] in ("", ".", "..")
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid receipt path for this group",
        )


def calculate_splits(expense_data: ExpenseCreateRequest):
    if expense_data.split_type == "equal":
        count = len(expense_data.splits)

        base_share = (
            expense_data.total_amount / count
        ).quantize(
            Decimal("0.01"),
            rounding=ROUND_DOWN,
        )

        remainder = expense_data.total_amount - (base_share * count)

        calculated_splits = []

        for index, split in enumerate(expense_data.splits):
            share = (
                base_share + remainder
                if index == 0
                else base_share
            )

            calculated_splits.append(
                (split.participant_id, share)
            )

    else:
        calculated_splits = [
            (split.participant_id, split.amount_owed)
            for split in expense_data.splits
        ]

    return calculated_splits


def validate_participants(
    db: Session,
    group_id: UUID,
    expense_data: ExpenseCreateRequest,
):
    participant_ids = {
        split.participant_id
        for split in expense_data.splits
    }

    participant_ids.add(
        expense_data.paid_by_participant_id
    )

    valid_participants = db.scalars(
        select(GroupParticipant).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.id.in_(participant_ids),
        )
    ).all()

    participant_map = {
        participant.id: participant
        for participant in valid_participants
    }

    if len(participant_map) != len(participant_ids):
        raise HTTPException(
            status_code=400,
            detail="One or more participants do not belong to this group",
        )


def create_expense(
    db: Session,
    group_id: UUID,
    expense_data: ExpenseCreateRequest,
    current_user: User,
) -> Expense:

    membership = db.scalar(
        select(GroupParticipant).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this group",
        )

    validate_participants(
        db,
        group_id,
        expense_data,
    )

    validate_receipt_path(
        expense_data.receipt_url,
        group_id,
    )

    calculated_splits = calculate_splits(expense_data)

    new_expense = Expense(
        group_id=group_id,
        description=expense_data.description.strip(),
        notes=expense_data.notes,
        total_amount=expense_data.total_amount,
        category=expense_data.category,
        expense_date=expense_data.expense_date,
        receipt_url=expense_data.receipt_url,
        paid_by_participant_id=expense_data.paid_by_participant_id,
        created_by=current_user.id,
    )

    try:
        db.add(new_expense)
        db.flush()

        for participant_id, amount in calculated_splits:
            db.add(
                ExpenseSplit(
                    expense_id=new_expense.id,
                    participant_id=participant_id,
                    amount_owed=amount,
                )
            )

        db.commit()

        return db.scalar(
            select(Expense)
            .options(selectinload(Expense.splits))
            .where(Expense.id == new_expense.id)
        )

    except Exception:
        db.rollback()
        raise


def get_group_expenses(
    db: Session,
    group_id: UUID,
    current_user: User,
) -> list[Expense]:

    membership = db.scalar(
        select(GroupParticipant.id).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this group",
        )

    expenses = db.scalars(
        select(Expense)
        .where(Expense.group_id == group_id)
        .options(selectinload(Expense.splits))
        .order_by(Expense.created_at.desc())
    ).all()

    return list(expenses)


def get_single_expense(
    db: Session,
    group_id: UUID,
    expense_id: UUID,
    current_user: User,
) -> Expense:

    membership = db.scalar(
        select(GroupParticipant.id).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this group",
        )

    expense = db.scalar(
        select(Expense)
        .where(
            Expense.id == expense_id,
            Expense.group_id == group_id,
        )
        .options(selectinload(Expense.splits))
    )

    if expense is None:
        raise HTTPException(
            status_code=404,
            detail="Expense not found",
        )

    return expense


def update_expense(
    db: Session,
    group_id: UUID,
    expense_id: UUID,
    expense_data: ExpenseCreateRequest,
    current_user: User,
) -> Expense:

    membership = db.scalar(
        select(GroupParticipant).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this group",
        )

    expense = db.scalar(
        select(Expense)
        .where(
            Expense.id == expense_id,
            Expense.group_id == group_id,
        )
        .options(selectinload(Expense.splits))
    )

    if expense is None:
        raise HTTPException(
            status_code=404,
            detail="Expense not found",
        )

    if (
        expense.created_by != current_user.id
        and membership.role != "admin"
    ):
        raise HTTPException(
            status_code=403,
            detail="Only the expense creator or group admin can update this expense",
        )

    validate_participants(
        db,
        group_id,
        expense_data,
    )

    calculated_splits = calculate_splits(expense_data)

    if expense_data.receipt_url is not None:
        validate_receipt_path(
            expense_data.receipt_url,
            group_id,
        )

    try:
        expense.description = expense_data.description.strip()
        expense.notes = expense_data.notes
        expense.total_amount = expense_data.total_amount
        expense.category = expense_data.category
        expense.expense_date = expense_data.expense_date
        expense.paid_by_participant_id = (
            expense_data.paid_by_participant_id
        )

        if expense_data.receipt_url is not None:
            expense.receipt_url = expense_data.receipt_url

        expense.splits.clear()
        db.flush()

        for participant_id, amount in calculated_splits:
            expense.splits.append(
                ExpenseSplit(
                    participant_id=participant_id,
                    amount_owed=amount,
                )
            )

        db.commit()

        return db.scalar(
            select(Expense)
            .where(Expense.id == expense_id)
            .options(selectinload(Expense.splits))
        )

    except Exception:
        db.rollback()
        raise


def delete_expense(
    db: Session,
    group_id: UUID,
    expense_id: UUID,
    current_user: User,
) -> dict:

    membership = db.scalar(
        select(GroupParticipant).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=403,
            detail="You are not a member of this group",
        )

    expense = db.scalar(
        select(Expense).where(
            Expense.id == expense_id,
            Expense.group_id == group_id,
        )
    )

    if expense is None:
        raise HTTPException(
            status_code=404,
            detail="Expense not found",
        )

    if (
        expense.created_by != current_user.id
        and membership.role != "admin"
    ):
        raise HTTPException(
            status_code=403,
            detail="Only the expense creator or group admin can delete this expense",
        )

    try:
        db.delete(expense)
        db.commit()

        return {
            "message": "Expense deleted successfully",
            "expense_id": str(expense_id),
        }

    except Exception:
        db.rollback()
        raise
