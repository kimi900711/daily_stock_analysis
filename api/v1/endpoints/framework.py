from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from api.deps import get_db
from api.v1.schemas.framework import (
    TradingFrameworkCreate,
    TradingFrameworkUpdate,
    TradingFrameworkResponse
)
from src.storage import TradingFramework

router = APIRouter()

@router.get("", response_model=TradingFrameworkResponse)
def get_framework(db: Session = Depends(get_db)):
    user_id = 'default_user'
    framework = db.scalar(select(TradingFramework).where(TradingFramework.user_id == user_id))
    if not framework:
        raise HTTPException(status_code=404, detail="Framework not found")
    return framework

@router.post("", response_model=TradingFrameworkResponse)
def upsert_framework(req: TradingFrameworkCreate, db: Session = Depends(get_db)):
    user_id = 'default_user'
    framework = db.scalar(select(TradingFramework).where(TradingFramework.user_id == user_id))
    if framework:
        framework.content = req.content
    else:
        framework = TradingFramework(
            user_id=user_id,
            content=req.content
        )
        db.add(framework)

    db.commit()
    db.refresh(framework)
    return framework
