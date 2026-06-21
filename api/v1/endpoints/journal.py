from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import select
from api.deps import get_db
from api.v1.schemas.journal import (
    TradingJournalCreate,
    TradingJournalUpdate,
    TradingJournalResponse,
    AISummaryRequest
)
from src.storage import TradingJournal
from src.agent.llm_adapter import LLMToolAdapter
from src.config import get_config

router = APIRouter()

@router.get("/{journal_date}", response_model=TradingJournalResponse)
def get_journal(journal_date: date, db: Session = Depends(get_db)):
    user_id = 'default_user'
    journal = db.scalar(select(TradingJournal).where(
        TradingJournal.user_id == user_id,
        TradingJournal.date == journal_date
    ))
    if not journal:
        raise HTTPException(status_code=404, detail="Journal not found")
    return journal

@router.post("", response_model=TradingJournalResponse)
def create_journal(req: TradingJournalCreate, db: Session = Depends(get_db)):
    user_id = 'default_user'
    existing = db.scalar(select(TradingJournal).where(
        TradingJournal.user_id == user_id,
        TradingJournal.date == req.date
    ))
    if existing:
        raise HTTPException(status_code=400, detail="Journal for this date already exists")

    new_journal = TradingJournal(
        user_id=user_id,
        date=req.date,
        market_scan=req.market_scan,
        framework_check=req.framework_check,
        emotion_monitor=req.emotion_monitor
    )
    db.add(new_journal)
    db.commit()
    db.refresh(new_journal)
    return new_journal

@router.put("/{journal_date}", response_model=TradingJournalResponse)
def update_journal(journal_date: date, req: TradingJournalUpdate, db: Session = Depends(get_db)):
    user_id = 'default_user'
    journal = db.scalar(select(TradingJournal).where(
        TradingJournal.user_id == user_id,
        TradingJournal.date == journal_date
    ))
    if not journal:
        raise HTTPException(status_code=404, detail="Journal not found")

    journal.market_scan = req.market_scan
    journal.framework_check = req.framework_check
    journal.emotion_monitor = req.emotion_monitor
    db.commit()
    db.refresh(journal)
    return journal

@router.post("/ai-summary", response_model=TradingJournalResponse)
async def generate_ai_summary(req: AISummaryRequest, db: Session = Depends(get_db)):
    user_id = 'default_user'
    journal = db.scalar(select(TradingJournal).where(
        TradingJournal.user_id == user_id,
        TradingJournal.date == req.date
    ))
    if not journal:
        raise HTTPException(status_code=404, detail="Journal not found")

    prompt = f"""
    你是一个严厉的首席风险官(AI教练)。请基于用户今日的交易复盘记录，一针见血地提炼出【核心教训】与【明日推演预案】。

    用户的复盘记录如下：
    - 盘面扫描：{journal.market_scan}
    - 框架校准：{journal.framework_check}
    - 情绪监控：{journal.emotion_monitor}

    请输出 JSON 格式的结果：
    {{
        "ai_lessons": "提炼出的核心教训",
        "ai_plan": "明日推演预案"
    }}
    """

    try:
        config = get_config()
        llm = LLMToolAdapter(config)
        import asyncio
        loop = asyncio.get_running_loop()
        response_text = await loop.run_in_executor(None, lambda: llm.generate_text(prompt))

        import json
        try:
            result = json.loads(response_text)
        except:
            result = {"ai_lessons": "从错误中学习", "ai_plan": "严格执行止损"}

        journal.ai_lessons = result.get("ai_lessons")
        journal.ai_plan = result.get("ai_plan")
        db.commit()
        db.refresh(journal)
        return journal
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI generation failed: {str(e)}")
