
from decimal import Decimal
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models.expense import Expense
from app.models.group import Group, GroupParticipant
from app.models.user import User


def calculate_group_settlements(
    db: Session,
    group_id: UUID,
    current_user: User,
) -> dict:
    """
    Calculate participant balances and suggested payments.

    Positive net balance = participant should receive money.
    Negative net balance = participant owes money.
    """

    # 1. Verify group membership.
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

    # 2. Get group and currency.
    group = db.get(Group, group_id)

    if group is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found",
        )

    # 3. Get all group participants.
    participants = db.scalars(
        select(GroupParticipant)
        .where(GroupParticipant.group_id == group_id)
        .order_by(GroupParticipant.joined_at.asc())
    ).all()

    # 4. Get all expenses and their splits.
    expenses = db.scalars(
        select(Expense)
        .where(Expense.group_id == group_id)
        .options(selectinload(Expense.splits))
    ).all()

    # 5. Initialize participant balances.
    balances = {}

    for participant in participants:
        if participant.member_type == "guest":
            name = participant.guest_name or "Guest"
        else:
            user = db.get(User, participant.user_id)
            name = user.full_name if user else "Unknown User"

        balances[participant.id] = {
            "participant_id": participant.id,
            "name": name,
            "member_type": participant.member_type,
            "total_paid": Decimal("0.00"),
            "total_share": Decimal("0.00"),
            "net_balance": Decimal("0.00"),
        }

    # 6. Calculate amounts paid and amounts owed.
    for expense in expenses:

        payer_id = expense.paid_by_participant_id

        if payer_id not in balances:
            raise HTTPException(
                status_code=500,
                detail="Expense payer is not a participant in this group",
            )

        balances[payer_id]["total_paid"] += Decimal(
            str(expense.total_amount)
        )

        for split in expense.splits:
            participant_id = split.participant_id

            if participant_id not in balances:
                raise HTTPException(
                    status_code=500,
                    detail="Expense split references an invalid participant",
                )

            balances[participant_id]["total_share"] += Decimal(
                str(split.amount_owed)
            )

    # 7. Calculate net balances.
    for balance in balances.values():
        balance["net_balance"] = (
            balance["total_paid"] - balance["total_share"]
        )

    # 8. Separate creditors and debtors.
    creditors = []
    debtors = []

    for participant_id, balance in balances.items():
        amount = balance["net_balance"]

        if amount > 0:
            creditors.append({
                "participant_id": participant_id,
                "name": balance["name"],
                "remaining": amount,
            })

        elif amount < 0:
            debtors.append({
                "participant_id": participant_id,
                "name": balance["name"],
                "remaining": abs(amount),
            })

    # 9. Settle using the minimum-payment greedy algorithm.
    creditors.sort(key=lambda item: item["remaining"], reverse=True)
    debtors.sort(key=lambda item: item["remaining"], reverse=True)

    suggested_payments = []

    creditor_index = 0
    debtor_index = 0

    while (
        creditor_index < len(creditors)
        and debtor_index < len(debtors)
    ):
        creditor = creditors[creditor_index]
        debtor = debtors[debtor_index]

        payment_amount = min(
            creditor["remaining"],
            debtor["remaining"],
        )

        if payment_amount > 0:
            suggested_payments.append({
                "from_participant_id": debtor["participant_id"],
                "from_name": debtor["name"],
                "to_participant_id": creditor["participant_id"],
                "to_name": creditor["name"],
                "amount": payment_amount,
            })

        creditor["remaining"] -= payment_amount
        debtor["remaining"] -= payment_amount

        if creditor["remaining"] == 0:
            creditor_index += 1

        if debtor["remaining"] == 0:
            debtor_index += 1

    # 10. Return API response.
    total_expenses = sum(
        (Decimal(str(expense.total_amount)) for expense in expenses),
        Decimal("0.00"),
    )

    return {
        "group_id": group_id,
        "group_name": group.name,
        "currency": group.currency,
        "total_expenses": total_expenses,
        "participant_count": len(participants),
        "expense_count": len(expenses),
        "balances": list(balances.values()),
        "suggested_payments": suggested_payments,
    }
