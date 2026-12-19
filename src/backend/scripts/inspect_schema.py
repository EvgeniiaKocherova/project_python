from sqlalchemy import inspect

from app.database.base import Base
from app.database.sessions import engine

import app.models

inspector = inspect(engine)

print("=" * 70)
print("DATABASE SCHEMA INSPECTION")
print("=" * 70)

for table_name, table in Base.metadata.tables.items():
    print(f"\nTABLE: {table_name}")

    db_columns = {
        column["name"]: column
        for column in inspector.get_columns(table_name, schema="public")
    }

    orm_columns = {
        column.name: column
        for column in table.columns
    }

    missing_in_db = set(orm_columns) - set(db_columns)
    missing_in_orm = set(db_columns) - set(orm_columns)

    if missing_in_db:
        print("  Missing in database:", sorted(missing_in_db))

    if missing_in_orm:
        print("  Missing in ORM:", sorted(missing_in_orm))

    for column_name, orm_column in orm_columns.items():
        db_column = db_columns.get(column_name)

        if db_column is None:
            continue

        print(
            f"  {column_name}: "
            f"ORM={orm_column.type}, "
            f"DB={db_column['type']}, "
            f"ORM nullable={orm_column.nullable}, "
            f"DB nullable={db_column['nullable']}"
        )

print("\n" + "=" * 70)
print("INSPECTION COMPLETED")
print("=" * 70)
