from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.api.deps import get_business_membership, get_current_user
from app.core.db import get_db
from app.models.business import Business, Membership
from app.models.user import User
from app.schemas.business import BusinessCreate, BusinessOut, BusinessWithRole
from app.services import business_services as business_service

router = APIRouter(prefix="/businesses", tags=["businesses"])


@router.post("", response_model=BusinessOut, status_code=status.HTTP_201_CREATED)
def create_business(
    data: BusinessCreate,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> BusinessOut:
    business = business_service.create_business(db, owner=user, data=data)
    return BusinessOut.model_validate(business)


@router.get("", response_model=list[BusinessWithRole])
def list_my_businesses(
    user: User = Depends(get_current_user), db: Session = Depends(get_db)
) -> list[BusinessWithRole]:
    rows = business_service.list_businesses_for_user(db, user)
    return [
        BusinessWithRole(**BusinessOut.model_validate(b).model_dump(), role=role)
        for b, role in rows
    ]


@router.get("/{business_id}", response_model=BusinessOut)
def get_business(
    membership: Membership = Depends(get_business_membership),
    db: Session = Depends(get_db),
) -> BusinessOut:
    business = db.get(Business, membership.business_id)
    return BusinessOut.model_validate(business)