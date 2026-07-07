from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.sqlite import get_db
from app.models.schemas import QuoteResponse, WatchlistCreate, WatchlistResponse
from app.services.watchlist_service import WatchlistService

router = APIRouter(prefix="/watchlist", tags=["watchlist"])
watchlist_service = WatchlistService()


@router.get("", response_model=WatchlistResponse)
def get_watchlist(db: Session = Depends(get_db)):
    return {"items": watchlist_service.list_items(db)}


@router.post("", response_model=QuoteResponse, status_code=status.HTTP_201_CREATED)
def add_watchlist_item(payload: WatchlistCreate, db: Session = Depends(get_db)):
    return watchlist_service.add_item(db, payload.symbol, payload.name)


@router.delete("/{symbol}", status_code=status.HTTP_204_NO_CONTENT)
def delete_watchlist_item(symbol: str, db: Session = Depends(get_db)):
    deleted = watchlist_service.delete_item(db, symbol)
    if not deleted:
        raise HTTPException(status_code=404, detail="Watchlist item not found")
