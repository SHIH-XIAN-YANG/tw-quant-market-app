from __future__ import annotations

from sqlalchemy.orm import Session

from app.db.sqlite import WatchlistItem
from app.services.market_data_service import MarketDataService, normalize_symbol


class WatchlistService:
    def __init__(self, market_data_service: MarketDataService | None = None) -> None:
        self.market_data_service = market_data_service or MarketDataService()

    def list_items(self, db: Session) -> list[dict]:
        rows = db.query(WatchlistItem).order_by(WatchlistItem.created_at.asc()).all()
        return [self.market_data_service.get_quote(row.symbol) for row in rows]

    def add_item(self, db: Session, symbol: str, name: str | None = None) -> dict:
        normalized = normalize_symbol(symbol)
        item = db.get(WatchlistItem, normalized)
        if item is None:
            item = WatchlistItem(symbol=normalized, name=name or normalized)
            db.add(item)
        else:
            item.name = name or item.name or normalized
        db.commit()
        return self.market_data_service.get_quote(normalized)

    def delete_item(self, db: Session, symbol: str) -> bool:
        normalized = normalize_symbol(symbol)
        item = db.get(WatchlistItem, normalized)
        if item is None:
            return False
        db.delete(item)
        db.commit()
        return True
