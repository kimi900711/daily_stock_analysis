from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field

class TradingJournalBase(BaseModel):
    date: date
    market_scan: Optional[str] = Field(None, description="盘面扫描")
    framework_check: Optional[str] = Field(None, description="框架校准")
    emotion_monitor: Optional[str] = Field(None, description="情绪监控")

class TradingJournalCreate(TradingJournalBase):
    pass

class TradingJournalUpdate(TradingJournalBase):
    pass

class TradingJournalResponse(TradingJournalBase):
    id: int
    user_id: str
    ai_lessons: Optional[str] = None
    ai_plan: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AISummaryRequest(BaseModel):
    date: date
