from __future__ import annotations

import shutil
import zipfile
from pathlib import Path

from .config import EXCLUDED_MEDIA_EXTS, MAX_EXTRACT_BYTES, MAX_FILE_BYTES


def _is_safe_member_path(target_dir: Path, member_name: str) -> Path | None:
    if not member_name or member_name.startswith(("/", "\\")) or "\x00" in member_name:
        return None
    normalized = member_name.replace("\\", "/")
    parts = Path(normalized).parts
    if any(part == ".." for part in parts):
        return None
    dest = (target_dir / normalized).resolve()
    try:
        dest.relative_to(target_dir.resolve())
    except ValueError:
        return None
    return dest


def safe_extract_zip(
    zip_path: Path,
    target_dir: Path,
    *,
    exclude_media: bool = True,
    max_total_bytes: int = MAX_EXTRACT_BYTES,
    max_file_bytes: int = MAX_FILE_BYTES,
) -> dict[str, int]:
    """Safely extract non-media files from a ZIP archive with path-traversal and size limits."""
    if not zip_path.is_file():
        raise FileNotFoundError(f"Archive not found: {zip_path}")

    if target_dir.exists():
        shutil.rmtree(target_dir)
    target_dir.mkdir(parents=True, exist_ok=True)

    extracted_files = 0
    skipped_media = 0
    total_bytes = 0

    with zipfile.ZipFile(zip_path, "r") as zf:
        for info in zf.infolist():
            if info.is_dir():
                continue
            ext = Path(info.filename).suffix.lower()
            if exclude_media and ext in EXCLUDED_MEDIA_EXTS:
                skipped_media += 1
                continue
            dest = _is_safe_member_path(target_dir, info.filename)
            if dest is None:
                raise ValueError(f"Unsafe archive member path detected: {info.filename}")
            if info.file_size > max_file_bytes:
                raise ValueError(
                    f"Archive member exceeds per-file limit ({info.file_size} > {max_file_bytes}): {info.filename}"
                )
            total_bytes += info.file_size
            if total_bytes > max_total_bytes:
                raise ValueError(
                    f"Archive exceeds total extraction limit ({total_bytes} > {max_total_bytes})"
                )
            dest.parent.mkdir(parents=True, exist_ok=True)
            with zf.open(info, "r") as src, dest.open("wb") as out:
                written = 0
                while True:
                    chunk = src.read(65536)
                    if not chunk:
                        break
                    written += len(chunk)
                    if written > max_file_bytes:
                        raise ValueError(f"Streamed member exceeded size limit: {info.filename}")
                    out.write(chunk)
            extracted_files += 1

    return {
        "extracted_files": extracted_files,
        "skipped_media": skipped_media,
        "extracted_bytes": total_bytes,
    }
