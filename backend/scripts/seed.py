"""Seed the database with initial users, categories, and items."""
import sys
import os

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from app.database import SessionLocal, Base, engine
from app.models import User, Category, Item, Order, OrderLine, StockAdjustment  # noqa
from app.services.auth_service import hash_password

Base.metadata.create_all(bind=engine)

db = SessionLocal()

# ── Users ──────────────────────────────────────────────────────────────────
USERS = [
    {"username": "supervisor1", "password": "supervisor123", "role": "supervisor", "display_name": "Ahmed (Supervisor)"},
    {"username": "store1", "password": "store123", "role": "store_employee", "display_name": "Omar (Store)"},
    {"username": "painter1", "password": "paint123", "role": "painter", "display_name": "Khalid (Painter)"},
    {"username": "painter2", "password": "paint123", "role": "painter", "display_name": "Samir (Painter)"},
    {"username": "runner1", "password": "run123", "role": "runner", "display_name": "Yusuf (Runner)"},
    {"username": "runner2", "password": "run123", "role": "runner", "display_name": "Hassan (Runner)"},
]

for u in USERS:
    if not db.query(User).filter(User.username == u["username"]).first():
        db.add(User(
            username=u["username"],
            password_hash=hash_password(u["password"]),
            role=u["role"],
            display_name=u["display_name"],
        ))

db.commit()
print("OK: Users seeded")

# ── Categories ─────────────────────────────────────────────────────────────
CATEGORIES = [
    {"name": "Paints & Coatings", "description": "Marine paints, primers, antifouling", "sort_order": 1},
    {"name": "Solvents & Thinners", "description": "Thinners, cleaners, strippers", "sort_order": 2},
    {"name": "Abrasives", "description": "Sandpaper, grinding discs, pads", "sort_order": 3},
    {"name": "Brushes & Rollers", "description": "Paintbrushes, foam rollers, trays", "sort_order": 4},
    {"name": "PPE", "description": "Gloves, masks, goggles, coveralls", "sort_order": 5},
    {"name": "Tape & Masking", "description": "Masking tape, protective film", "sort_order": 6},
    {"name": "Fillers & Fairing", "description": "Epoxy filler, fairing compounds", "sort_order": 7},
]

cat_map = {}
for c in CATEGORIES:
    existing = db.query(Category).filter(Category.name == c["name"]).first()
    if not existing:
        cat = Category(**c)
        db.add(cat)
        db.flush()
        cat_map[c["name"]] = cat.id
    else:
        cat_map[c["name"]] = existing.id

db.commit()
print("OK: Categories seeded")

# ── Items ──────────────────────────────────────────────────────────────────
ITEMS = [
    # Paints & Coatings
    {"name": "Antifouling Paint Black 1L", "sku": "PNT-AF-BLK-1L", "unit": "tin", "stock_qty": 24, "low_stock_threshold": 6, "category": "Paints & Coatings"},
    {"name": "Antifouling Paint Blue 1L", "sku": "PNT-AF-BLU-1L", "unit": "tin", "stock_qty": 18, "low_stock_threshold": 6, "category": "Paints & Coatings"},
    {"name": "Epoxy Primer Grey 2.5L", "sku": "PNT-EP-GRY-25L", "unit": "tin", "stock_qty": 10, "low_stock_threshold": 3, "category": "Paints & Coatings"},
    {"name": "Topcoat White 1L", "sku": "PNT-TC-WHT-1L", "unit": "tin", "stock_qty": 30, "low_stock_threshold": 8, "category": "Paints & Coatings"},
    {"name": "Underwater Hull Paint Red 5L", "sku": "PNT-UH-RED-5L", "unit": "tin", "stock_qty": 4, "low_stock_threshold": 5, "category": "Paints & Coatings"},

    # Solvents & Thinners
    {"name": "Epoxy Thinner 1L", "sku": "SLV-EP-1L", "unit": "litre", "stock_qty": 20, "low_stock_threshold": 5, "category": "Solvents & Thinners"},
    {"name": "Antifouling Thinner 1L", "sku": "SLV-AF-1L", "unit": "litre", "stock_qty": 15, "low_stock_threshold": 4, "category": "Solvents & Thinners"},
    {"name": "Acetone 1L", "sku": "SLV-ACE-1L", "unit": "litre", "stock_qty": 25, "low_stock_threshold": 6, "category": "Solvents & Thinners"},

    # Abrasives
    {"name": "Sandpaper P80 (pack of 10)", "sku": "ABR-P80", "unit": "pack", "stock_qty": 40, "low_stock_threshold": 10, "category": "Abrasives"},
    {"name": "Sandpaper P120 (pack of 10)", "sku": "ABR-P120", "unit": "pack", "stock_qty": 35, "low_stock_threshold": 10, "category": "Abrasives"},
    {"name": "Sandpaper P220 (pack of 10)", "sku": "ABR-P220", "unit": "pack", "stock_qty": 28, "low_stock_threshold": 8, "category": "Abrasives"},
    {"name": "Grinding Disc 115mm", "sku": "ABR-GD-115", "unit": "each", "stock_qty": 50, "low_stock_threshold": 10, "category": "Abrasives"},

    # Brushes & Rollers
    {"name": "3-inch Paintbrush", "sku": "BRS-3IN", "unit": "each", "stock_qty": 20, "low_stock_threshold": 5, "category": "Brushes & Rollers"},
    {"name": "4-inch Foam Roller (pack of 5)", "sku": "BRS-FR4-PK5", "unit": "pack", "stock_qty": 12, "low_stock_threshold": 3, "category": "Brushes & Rollers"},
    {"name": "9-inch Roller Frame", "sku": "BRS-RF9", "unit": "each", "stock_qty": 8, "low_stock_threshold": 2, "category": "Brushes & Rollers"},

    # PPE
    {"name": "Nitrile Gloves Medium (box of 100)", "sku": "PPE-GLV-M", "unit": "box", "stock_qty": 6, "low_stock_threshold": 3, "category": "PPE"},
    {"name": "Half-face Respirator", "sku": "PPE-RESP", "unit": "each", "stock_qty": 10, "low_stock_threshold": 3, "category": "PPE"},
    {"name": "Safety Goggles", "sku": "PPE-GOG", "unit": "each", "stock_qty": 12, "low_stock_threshold": 4, "category": "PPE"},
    {"name": "Disposable Coveralls L", "sku": "PPE-CVR-L", "unit": "each", "stock_qty": 20, "low_stock_threshold": 5, "category": "PPE"},

    # Tape & Masking
    {"name": "Masking Tape 25mm x 50m", "sku": "MSK-25MM", "unit": "roll", "stock_qty": 30, "low_stock_threshold": 8, "category": "Tape & Masking"},
    {"name": "Masking Tape 50mm x 50m", "sku": "MSK-50MM", "unit": "roll", "stock_qty": 25, "low_stock_threshold": 6, "category": "Tape & Masking"},
    {"name": "Protective Plastic Sheet 4m x 5m", "sku": "MSK-PS-4X5", "unit": "each", "stock_qty": 15, "low_stock_threshold": 4, "category": "Tape & Masking"},

    # Fillers & Fairing
    {"name": "Epoxy Fairing Compound 1L", "sku": "FIL-EFC-1L", "unit": "tin", "stock_qty": 8, "low_stock_threshold": 2, "category": "Fillers & Fairing"},
    {"name": "Two-Part Epoxy Filler 500g", "sku": "FIL-2PE-500G", "unit": "each", "stock_qty": 12, "low_stock_threshold": 3, "category": "Fillers & Fairing"},
]

for i in ITEMS:
    if not db.query(Item).filter(Item.sku == i["sku"]).first():
        db.add(Item(
            name=i["name"],
            sku=i["sku"],
            unit=i["unit"],
            stock_qty=i["stock_qty"],
            low_stock_threshold=i["low_stock_threshold"],
            category_id=cat_map[i["category"]],
        ))

db.commit()
print("OK: Items seeded")
print()
print("Seed complete. Credentials:")
for u in USERS:
    print(f"  {u['role']:16s} | {u['username']:12s} / {u['password']}")
