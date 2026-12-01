
from uuid import UUID

from fastapi import APIRouter, Depends, status, HTTPException
from sqlalchemy.orm import Session
from app.services.settlement_service import calculate_group_settlements
from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User

from app.schemas.group import (
    GroupCreateRequest,
    GroupCreateResponse,
    GroupResponse,
    GroupDetailsResponse,
    ParticipantCreateRequest,
    ParticipantResponse,
)

from app.services.group_service import (
    create_group,
    get_user_groups,
    get_group_details,
    add_group_participant,
    get_group_participants,
    get_participant_response,
    archive_group,
    restore_group,
    permanently_delete_group,
)
router = APIRouter(prefix="/groups", tags=["Groups"])


# POST /groups - Create a group
@router.post(
    "",
    response_model=GroupCreateResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_group(
    group_data: GroupCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    new_group = create_group(
        db=db,
        group_data=group_data,
        current_user=current_user,
    )

    return {
        "message": "Group created successfully",
        "group": new_group,
    }


# GET /groups - Retrieve user's groups
@router.get(
    "",
    response_model=list[GroupResponse],
)
def get_my_groups(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_user_groups(
        db=db,
        current_user=current_user,
    )


# GET /groups/{group_id} - Retrieve group details
@router.get(
    "/{group_id}",
    response_model=GroupDetailsResponse,
)
def get_group_details_api(
    group_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    group = get_group_details(
        db=db,
        group_id=group_id,
        current_user=current_user,
    )

    if group is None:
        raise HTTPException(
            status_code=404,
            detail="Group not found or you are not a member",
        )

    return {
        **GroupResponse.model_validate(group).model_dump(),
        "participants": [
            get_participant_response(db, participant)
            for participant in group.participants
        ],
    }


# POST /groups/{group_id}/participants - Add participant
@router.post(
    "/{group_id}/participants",
    response_model=ParticipantResponse,
    status_code=status.HTTP_201_CREATED,
)
def add_participant(
    group_id: UUID,
    participant_data: ParticipantCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    participant = add_group_participant(
        db=db,
        group_id=group_id,
        participant_data=participant_data,
        current_user=current_user,
    )

    return get_participant_response(db, participant)


# GET /groups/{group_id}/participants
@router.get(
    "/{group_id}/participants",
    response_model=list[ParticipantResponse],
)
def get_group_participants_api(
    group_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    participants = get_group_participants(
        db=db,
        group_id=group_id,
        current_user=current_user,
    )

    return [
        get_participant_response(db, participant)
        for participant in participants
    ]
# GET /groups/{group_id}/settlements
@router.get("/{group_id}/settlements")
def get_group_settlements_api(
    group_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return calculate_group_settlements(
        db=db,
        group_id=group_id,
        current_user=current_user,
    )
    
# PATCH /groups/{group_id}/archive
@router.patch(
    "/{group_id}/archive",
    response_model=GroupResponse,
)
def archive_group_api(
    group_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return archive_group(
        db=db,
        group_id=group_id,
        current_user=current_user,
    )


# PATCH /groups/{group_id}/restore
@router.patch(
    "/{group_id}/restore",
    response_model=GroupResponse,
)
def restore_group_api(
    group_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return restore_group(
        db=db,
        group_id=group_id,
        current_user=current_user,
    )
    
# DELETE /groups/{group_id} - Permanently delete a group
@router.delete("/{group_id}")
def delete_group_permanently(
    group_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return permanently_delete_group(
        db=db,
        group_id=group_id,
        current_user=current_user,
    )

