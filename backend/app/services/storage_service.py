
from supabase import create_client, Client

from app.config import settings


supabase: Client = create_client(
    settings.SUPABASE_URL,
    settings.SUPABASE_SECRET_KEY
)

BUCKET_NAME = "receipts"


def upload_receipt(
    file_bytes: bytes,
    file_path: str,
    content_type: str
) -> str:
    """
    Upload a receipt to the private Supabase Storage bucket.
    Returns the storage path, not a public URL.
    """

    result = supabase.storage.from_(BUCKET_NAME).upload(
        path=file_path,
        file=file_bytes,
        file_options={
            "content-type": content_type,
            "upsert": "false"
        }
    )

    return file_path


def create_receipt_signed_url(
    file_path: str,
    expires_in: int = 3600
) -> str:
    """
    Generate a temporary URL for viewing a private receipt.
    Default expiry: 1 hour.
    """

    result = supabase.storage.from_(BUCKET_NAME).create_signed_url(
        file_path,
        expires_in
    )

    return result["signedURL"]


def delete_receipt(file_path: str) -> None:
    """
    Delete a receipt from Supabase Storage.
    """

    supabase.storage.from_(BUCKET_NAME).remove([file_path])
