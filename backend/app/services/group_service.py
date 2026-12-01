
import uuid
import logging

from fastapi import HTTPException
from sqlalchemy import select, func, delete
from sqlalchemy.orm import Session

from app.models.group import Group, GroupParticipant
from app.models.user import User
from app.models.expense import Expense, ExpenseSplit
from app.models.group_invitation import GroupInvitation, GuestClaimRequest
from app.schemas.group import GroupCreateRequest, ParticipantCreateRequest
from app.services.storage_service import delete_receipt


def create_group(
    db: Session,
    group_data: GroupCreateRequest,
    current_user: User,
) -> Group:
    new_group = Group(
        name=group_data.name.strip(),
        description=group_data.description,
        category=group_data.category,
        cover_image_url=group_data.cover_image_url,
        currency=group_data.currency,
        banner_color=group_data.banner_color,
        created_by=current_user.id,
    )

    db.add(new_group)
    db.flush()

    creator = GroupParticipant(
        group_id=new_group.id,
        user_id=current_user.id,
        guest_name=None,
        member_type="registered",
        role="admin",
    )

    db.add(creator)
    db.commit()
    db.refresh(new_group)

    return new_group


def get_user_groups(
    db: Session,
    current_user: User,
) -> list[Group]:
    statement = (
        select(Group)
        .join(
            GroupParticipant,
            Group.id == GroupParticipant.group_id,
        )
        .where(
            GroupParticipant.user_id == current_user.id
        )
        .order_by(Group.created_at.desc())
    )

    return list(db.scalars(statement).all())


def get_group_details(
    db: Session,
    group_id: uuid.UUID,
    current_user: User,
) -> Group | None:
    statement = (
        select(Group)
        .join(
            GroupParticipant,
            Group.id == GroupParticipant.group_id,
        )
        .where(
            Group.id == group_id,
            GroupParticipant.user_id == current_user.id,
        )
    )

    return db.scalar(statement)


def add_group_participant(
    db: Session,
    group_id: uuid.UUID,
    participant_data: ParticipantCreateRequest,
    current_user: User,
) -> GroupParticipant:

    # 1. Check whether the group exists
    group = db.get(Group, group_id)

    if group is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found",
        )

    # 2. Check whether the current user is an admin
    admin_check = db.scalar(
        select(GroupParticipant).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.user_id == current_user.id,
            GroupParticipant.role == "admin",
        )
    )

    if admin_check is None:
        raise HTTPException(
            status_code=403,
            detail="Only group admins can add participants",
        )

    # 3. Handle registered members
    if participant_data.member_type == "registered":
        email = participant_data.email.strip().lower()

        new_user = db.scalar(
            select(User).where(func.lower(User.email) == email)
        )

        if new_user is None:
            raise HTTPException(
                status_code=404,
                detail="No registered user found with this email",
            )

        existing_member = db.scalar(
            select(GroupParticipant).where(
                GroupParticipant.group_id == group_id,
                GroupParticipant.user_id == new_user.id,
            )
        )

        if existing_member:
            raise HTTPException(
                status_code=409,
                detail="User is already a participant in this group",
            )

        new_participant = GroupParticipant(
            group_id=group_id,
            user_id=new_user.id,
            guest_name=None,
            member_type="registered",
            role="member",
        )

    # 4. Handle guest members
    else:
        guest_name = participant_data.guest_name.strip()

        new_participant = GroupParticipant(
            group_id=group_id,
            user_id=None,
            guest_name=guest_name,
            member_type="guest",
            role="member",
        )

    # 5. Save participant
    db.add(new_participant)
    db.commit()
    db.refresh(new_participant)

    return new_participant


def get_group_participants(
    db: Session,
    group_id: uuid.UUID,
    current_user: User,
) -> list[GroupParticipant]:

    # Check whether the user belongs to this group
    membership = db.scalar(
        select(GroupParticipant).where(
            GroupParticipant.group_id == group_id,
            GroupParticipant.user_id == current_user.id,
        )
    )

    if membership is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found or you are not a member",
        )

    # Retrieve all participants
    statement = (
        select(GroupParticipant)
        .where(GroupParticipant.group_id == group_id)
        .order_by(GroupParticipant.joined_at.asc())
    )

    return list(db.scalars(statement).all())


def get_participant_response(
    db: Session,
    participant: GroupParticipant,
) -> dict:

    if participant.member_type == "guest":
        return {
            "id": participant.id,
            "user_id": None,
            "guest_name": participant.guest_name,
            "member_type": participant.member_type,
            "role": participant.role,
            "joined_at": participant.joined_at,
            "name": participant.guest_name,
            "email": None,
        }

    user = db.get(User, participant.user_id)

    return {
        "id": participant.id,
        "user_id": participant.user_id,
        "guest_name": None,
        "member_type": participant.member_type,
        "role": participant.role,
        "joined_at": participant.joined_at,
        "name": user.full_name if user else None,
        "email": user.email if user else None,
    }


# ARCHIVE GROUP
# Only the person who created the group can archive it.

def archive_group(
    db: Session,
    group_id: uuid.UUID,
    current_user: User,
) -> Group:

    group = db.get(Group, group_id)

    if group is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found",
        )

    if group.created_by != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the group creator can archive this group",
        )

    group.is_archived = True

    db.commit()
    db.refresh(group)

    return group


# RESTORE GROUP
# Only the person who created the group can restore it.

def restore_group(
    db: Session,
    group_id: uuid.UUID,
    current_user: User,
) -> Group:

    group = db.get(Group, group_id)

    if group is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found",
        )

    if group.created_by != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the group creator can restore this group",
        )

    group.is_archived = False

    db.commit()
    db.refresh(group)

    return group


# PERMANENTLY DELETE GROUP
# Only the person who created the group can delete it.

def permanently_delete_group(
    db: Session,
    group_id: uuid.UUID,
    current_user: User,
) -> dict:

    # 1. Verify group exists
    group = db.get(Group, group_id)

    if group is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found",
        )

    # 2. Verify group creator permission
    if group.created_by != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Only the group creator can permanently delete this group",
        )

    try:
        # 3. Collect participant IDs
        participant_ids = list(
            db.scalars(
                select(GroupParticipant.id).where(
                    GroupParticipant.group_id == group_id
                )
            ).all()
        )

        # 4. Collect expenses and receipt paths
        expenses = list(
            db.scalars(
                select(Expense).where(
                    Expense.group_id == group_id
                )
            ).all()
        )

        expense_ids = [expense.id for expense in expenses]

        receipt_paths = [
            expense.receipt_url
            for expense in expenses
            if expense.receipt_url
        ]

        # 5. Delete guest claim requests
        if participant_ids:
            db.execute(
                delete(GuestClaimRequest).where(
                    GuestClaimRequest.participant_id.in_(
                        participant_ids
                    )
                )
            )

        # 6. Delete group invitations
        db.execute(
            delete(GroupInvitation).where(
                GroupInvitation.group_id == group_id
            )
        )

        # 7. Delete expense splits
        if expense_ids:
            db.execute(
                delete(ExpenseSplit).where(
                    ExpenseSplit.expense_id.in_(expense_ids)
                )
            )

        # 8. Delete expenses
        db.execute(
            delete(Expense).where(
                Expense.group_id == group_id
            )
        )

        # 9. Delete participants
        if participant_ids:
            db.execute(
                delete(GroupParticipant).where(
                    GroupParticipant.group_id == group_id
                )
            )

        # 10. Delete group last
        db.execute(
            delete(Group).where(
                Group.id == group_id
            )
        )

        # Commit database deletion
        db.commit()

    except Exception:
        db.rollback()
        raise

    # 11. Clean up Supabase receipts after database commit
    failed_receipts = []

    for receipt_path in receipt_paths:
        try:
            delete_receipt(receipt_path)
        except Exception:
            logging.exception(
                "Failed to delete Supabase receipt: %s",
                receipt_path,
            )
            failed_receipts.append(receipt_path)

    return {
        "message": "Group permanently deleted",
        "group_id": str(group_id),
        "receipts_deleted": len(receipt_paths) - len(failed_receipts),
        "receipt_cleanup_failed": failed_receipts,
    }
