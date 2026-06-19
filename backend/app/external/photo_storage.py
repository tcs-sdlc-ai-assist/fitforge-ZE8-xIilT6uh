import asyncio
import logging
from functools import partial
from typing import Optional

import boto3
from botocore.exceptions import BotoCoreError, ClientError

from app.core.config import get_settings
from app.exceptions import InternalError, NotFoundError

logger = logging.getLogger(__name__)


class PhotoStorage:
    """Async wrapper around boto3 S3 for progress-photo storage.

    All synchronous boto3 calls are executed via ``run_in_executor`` so they
    do not block the event loop.
    """

    def __init__(self, bucket: str, region: str) -> None:
        self._bucket = bucket
        self._region = region
        self._s3 = boto3.client("s3", region_name=region)

    # ------------------------------------------------------------------
    # Internal helper
    # ------------------------------------------------------------------

    @staticmethod
    async def _run_sync(func, *args, **kwargs):
        """Run a synchronous callable in the default executor."""
        loop = asyncio.get_running_loop()
        return await loop.run_in_executor(None, partial(func, *args, **kwargs))

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    async def upload_photo(
        self,
        file_data: bytes,
        filename: str,
        content_type: str,
    ) -> str:
        """Upload a photo to S3 and return its public URL.

        Returns:
            The HTTPS URL of the uploaded object.

        Raises:
            InternalError: If the upload fails.
        """
        try:
            await self._run_sync(
                self._s3.put_object,
                Bucket=self._bucket,
                Key=filename,
                Body=file_data,
                ContentType=content_type,
            )
            url = f"https://{self._bucket}.s3.{self._region}.amazonaws.com/{filename}"
            logger.info("Uploaded photo %s to S3", filename)
            return url
        except (BotoCoreError, ClientError) as exc:
            logger.error("S3 upload failed for %s: %s", filename, exc)
            raise InternalError(detail="Photo upload failed") from exc
        except Exception as exc:
            logger.error("Unexpected error uploading photo %s: %s", filename, exc)
            raise InternalError(detail="Photo upload failed") from exc

    async def generate_signed_url(self, key: str, expires_in: int = 3600) -> str:
        """Generate a presigned URL for private photo access.

        Args:
            key: The S3 object key.
            expires_in: URL validity in seconds (default 3600).

        Returns:
            A presigned HTTPS URL.

        Raises:
            InternalError: If URL generation fails.
        """
        try:
            url: str = await self._run_sync(
                self._s3.generate_presigned_url,
                ClientMethod="get_object",
                Params={"Bucket": self._bucket, "Key": key},
                ExpiresIn=expires_in,
            )
            return url
        except (BotoCoreError, ClientError) as exc:
            logger.error("Failed to generate presigned URL for %s: %s", key, exc)
            raise InternalError(detail="Could not generate photo URL") from exc
        except Exception as exc:
            logger.error("Unexpected error generating presigned URL for %s: %s", key, exc)
            raise InternalError(detail="Could not generate photo URL") from exc

    async def delete_photo(self, key: str) -> None:
        """Delete a photo from S3.

        Raises:
            InternalError: If the deletion fails.
        """
        try:
            await self._run_sync(
                self._s3.delete_object,
                Bucket=self._bucket,
                Key=key,
            )
            logger.info("Deleted photo %s from S3", key)
        except (BotoCoreError, ClientError) as exc:
            logger.error("S3 delete failed for %s: %s", key, exc)
            raise InternalError(detail="Photo deletion failed") from exc
        except Exception as exc:
            logger.error("Unexpected error deleting photo %s: %s", key, exc)
            raise InternalError(detail="Photo deletion failed") from exc


# ---------------------------------------------------------------------------
# Factory
# ---------------------------------------------------------------------------

_photo_storage: Optional[PhotoStorage] = None


def get_photo_storage() -> PhotoStorage:
    """Return a module-level singleton ``PhotoStorage`` configured from settings."""
    global _photo_storage
    if _photo_storage is None:
        settings = get_settings()
        _photo_storage = PhotoStorage(
            bucket=settings.S3_BUCKET,
            region=settings.S3_REGION,
        )
    return _photo_storage
