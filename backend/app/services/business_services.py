from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.business import Business, Membership
from app.models.user import User
from app.schemas.business import BusinessCreate


def create_business(db: Session, *, owner: User, data: BusinessCreate) -> Business:
    """Create a business and its owner membership in one transaction."""
    business = Business(name=data.name, industry=data.industry)
    db.add(business)
    db.flush()  # assigns business.id without committing yet
    db.add(Membership(user_id=owner.id, business_id=business.id, role="owner"))
    db.commit()  # both rows are saved together, or neither is
    return business


def list_businesses_for_user(db: Session, user: User) -> list[tuple[Business, str]]:
    rows = db.execute(
        select(Business, Membership.role)
        .join(Membership, Membership.business_id == Business.id)
        .where(Membership.user_id == user.id)
        .order_by(Business.created_at)
    ).all()
    return [(business, role) for business, role in rows]

