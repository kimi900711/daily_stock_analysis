from datetime import datetime
from pydantic import BaseModel, Field

class TradingFrameworkBase(BaseModel):
    content: str = Field(..., description="核心交易框架内容")

class TradingFrameworkCreate(TradingFrameworkBase):
    pass

class TradingFrameworkUpdate(TradingFrameworkBase):
    pass

class TradingFrameworkResponse(TradingFrameworkBase):
    id: int
    user_id: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
