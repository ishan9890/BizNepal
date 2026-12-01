import uuid
from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, StringConstraints

Industry = Literal[
    "grocery", "clothing", "restaurant", "electronics",
    "supermarket", "online", "wholesale", "other",
]


class BusinessCreate(BaseModel):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=200)]
    industry: Industry


class BusinessOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    industry: str
    currency: str
    timezone: str


class BusinessWithRole(BusinessOut):
    role: str