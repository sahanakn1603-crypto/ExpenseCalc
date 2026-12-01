
from uuid import UUID, uuid4
from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    UploadFile,
    File,
    status,
)
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.models.group import GroupParticipant

from app.schemas.expense import (
    ExpenseCreateRequest,
    ExpenseResponse,
)

from app.services.expense_service import (
    create_expense,
    get_group_expenses,
    get_single_expense,
    update_expense,
    delete_expense,
)

from app.services.storage_service import (
    upload_receipt,
    create_receipt_signed_url,
    delete_receipt,
)


router = APIRouter(prefix="/groups", tags=["Expenses"])

MAX_FILE_SIZE = 10 * 1024 * 1024

ALLOWED_MIME_TYPES = {
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf",
}

ALLOWED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp",
    ".pdf",
}


def verify_group_membership(
    db: Session,
    group_id: UUID,
    current_user: User,
):
    participant = db.query(GroupParticipant).filter(
        GroupParticipant.group_id == group_id,
        GroupParticipant.user_id == current_user.id,
    ).first()

    if not participant:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not a member of this group",
        )

    return participant


@router.post(
    "/{group_id}/expenses",
    response_model=ExpenseResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_new_expense(
    group_id: UUID,
    expense_data: ExpenseCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_expense(
        db=db,
        group_id=group_id,
        expense_data=expense_data,
        current_user=current_user,
    )


@router.get(
    "/{group_id}/expenses",
    response_model=list[ExpenseResponse],
)
def get_expenses_for_group(
    group_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_group_expenses(
        db=db,
        group_id=group_id,
        current_user=current_user,
    )


@router.get(
    "/{group_id}/expenses/{expense_id}",
    response_model=ExpenseResponse,
)
def get_single_expense_for_group(
    group_id: UUID,
    expense_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_single_expense(
        db=db,
        group_id=group_id,
        expense_id=expense_id,
        current_user=current_user,
    )


@router.put(
    "/{group_id}/expenses/{expense_id}",
    response_model=ExpenseResponse,
)
def update_existing_expense(
    group_id: UUID,
    expense_id: UUID,
    expense_data: ExpenseCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return update_expense(
        db=db,
        group_id=group_id,
        expense_id=expense_id,
        expense_data=expense_data,
        current_user=current_user,
    )


@router.delete(
    "/{group_id}/expenses/{expense_id}",
)
def delete_existing_expense(
    group_id: UUID,
    expense_id: UUID,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return delete_expense(
        db=db,
        group_id=group_id,
        expense_id=expense_id,
        current_user=current_user,
    )


@router.post(
    "/{group_id}/receipts",
    status_code=status.HTTP_201_CREATED,
)
async def upload_group_receipt(
    group_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    verify_group_membership(db, group_id, current_user)

    extension = Path(file.filename or "").suffix.lower()

    if file.content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, WebP and PDF files are allowed",
        )

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Invalid file extension",
        )

    file_bytes = await file.read(MAX_FILE_SIZE + 1)

    if not file_bytes:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty",
        )

    if len(file_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="File size cannot exceed 10 MB",
        )

    file_path = f"{group_id}/{uuid4()}{extension}"

    try:
        upload_receipt(
            file_bytes=file_bytes,
            file_path=file_path,
            content_type=file.content_type,
        )
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Receipt upload failed",
        )

    return {
        "message": "Receipt uploaded successfully",
        "receipt_path": file_path,
    }


@router.get("/{group_id}/receipts/{file_path:path}")
def get_group_receipt_url(
    group_id: UUID,
    file_path: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    verify_group_membership(db, group_id, current_user)

    expected_prefix = f"{group_id}/"

    if not file_path.startswith(expected_prefix):
        raise HTTPException(
            status_code=400,
            detail="Invalid receipt path",
        )

    try:
        signed_url = create_receipt_signed_url(file_path)
    except Exception:
        raise HTTPException(
            status_code=404,
            detail="Receipt could not be accessed",
        )

    return {
        "receipt_url": signed_url,
        "expires_in": 3600,
    }


@router.delete("/{group_id}/receipts/{file_path:path}")
def delete_group_receipt(
    group_id: UUID,
    file_path: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    verify_group_membership(db, group_id, current_user)

    expected_prefix = f"{group_id}/"

    if not file_path.startswith(expected_prefix):
        raise HTTPException(
            status_code=400,
            detail="Invalid receipt path",
        )

    try:
        delete_receipt(file_path)
    except Exception:
        raise HTTPException(
            status_code=502,
            detail="Receipt deletion failed",
        )

    return {
        "message": "Receipt deleted successfully"
    }
