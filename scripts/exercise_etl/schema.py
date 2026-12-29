from __future__ import annotations

from typing import Any, Literal
from pydantic import BaseModel, Field


LicenseStatus = Literal["permitted", "requires_review", "restricted"]
ReviewBucket = Literal[
    "import_ready",
    "requires_metadata_review",
    "requires_duplicate_review",
    "requires_licensing_review",
    "rejected",
]


class SourceRef(BaseModel):
    dataset: str
    source_id: str
    original_name: str
    license: str
    license_status: LicenseStatus
    attribution: str


class AnimationMeta(BaseModel):
    movement_family: str = "unclassified"
    clip_id: str | None = None
    equipment_asset_id: str | None = None
    muscle_highlight_ids: list[str] = Field(default_factory=list)
    parameters: dict[str, str | bool | None] = Field(default_factory=dict)
    availability_status: Literal["schematic_only", "unavailable", "pending"] = "unavailable"
    validation_status: Literal["unvalidated", "pending_review"] = "unvalidated"


class RawExerciseRecord(BaseModel):
    dataset: Literal["synaris", "dataset_1", "dataset_2"]
    source_id: str
    original_name: str
    normalized_name: str
    aliases: list[str] = Field(default_factory=list)
    primary_muscles: list[str] = Field(default_factory=list)
    secondary_muscles: list[str] = Field(default_factory=list)
    equipment: list[str] = Field(default_factory=list)
    pattern: str | None = None
    category: str | None = None
    difficulty: str | None = None
    mechanics: str | None = None
    laterality: str | None = None
    metrics: list[str] = Field(default_factory=list)
    description: str = ""
    steps: list[str] = Field(default_factory=list)
    mistakes: list[str] = Field(default_factory=list)
    safety: str = ""
    variations: list[str] = Field(default_factory=list)
    translations: dict[str, list[str]] = Field(default_factory=dict)
    media: dict[str, Any] | None = None
    existing_synaris_id: str | None = None
    license: str
    license_status: LicenseStatus
    attribution: str
    missing_fields: list[str] = Field(default_factory=list)
    raw_metadata: dict[str, Any] = Field(default_factory=dict)


class CanonicalExercise(BaseModel):
    id: str
    slug: str
    name: str
    normalized_name: str
    aliases: list[str] = Field(default_factory=list)
    primary_muscles: list[str] = Field(default_factory=list)
    secondary_muscles: list[str] = Field(default_factory=list)
    equipment: list[str] = Field(default_factory=list)
    pattern: str | None = None
    category: str | None = None
    difficulty: str | None = None
    mechanics: str | None = None
    laterality: str | None = None
    metrics: list[str] = Field(default_factory=list)
    position: str | None = None
    grip: str | None = None
    stance: str | None = None
    bench_angle: str | None = None
    resistance_type: str | None = None
    description: str = ""
    steps: list[str] = Field(default_factory=list)
    mistakes: list[str] = Field(default_factory=list)
    safety: str = ""
    variations: list[str] = Field(default_factory=list)
    translations: dict[str, list[str]] = Field(default_factory=dict)
    media: dict[str, Any] | None = None
    animation: AnimationMeta = Field(default_factory=AnimationMeta)
    source: str
    source_refs: list[SourceRef] = Field(default_factory=list)
    field_provenance: dict[str, str] = Field(default_factory=dict)
    license: str
    license_status: LicenseStatus
    attribution: str
    verification: Literal["approved", "pending"] = "pending"
    instructions_status: Literal["verified", "pending_review", "pending"] = "pending"
    review_status: str = "unreviewed"
    review_bucket: ReviewBucket = "requires_metadata_review"
    missing_fields: list[str] = Field(default_factory=list)
    conflicts: list[str] = Field(default_factory=list)
    merge_notes: list[str] = Field(default_factory=list)
    validation_errors: list[str] = Field(default_factory=list)
    preserved_existing_id: bool = False
