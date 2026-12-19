from sqlalchemy import inspect

from app.database.base import Base
from app.database.sessions import engine
import app.models


def main():
    db_inspector = inspect(engine)

    print("=" * 80)
    print("INDEXES AND DEFAULTS INSPECTION")
    print("=" * 80)

    for table_name, table in sorted(Base.metadata.tables.items()):
        print(f"\n{'=' * 80}")
        print(f"TABLE: {table_name}")
        print("=" * 80)

        print("\nORM INDEXES:")
        orm_indexes = sorted(table.indexes, key=lambda index: index.name or "")

        if not orm_indexes:
            print("  None")

        for index in orm_indexes:
            columns = [column.name for column in index.columns]
            print(
                f"  {index.name}: "
                f"columns={columns}, unique={index.unique}"
            )

        print("\nDATABASE INDEXES:")
        db_indexes = db_inspector.get_indexes(table_name)

        if not db_indexes:
            print("  None")

        for index in db_indexes:
            print(
                f"  {index['name']}: "
                f"columns={index.get('column_names')}, "
                f"unique={index.get('unique')}"
            )

        print("\nORM DEFAULTS:")

        orm_defaults = [
            column
            for column in table.columns
            if column.server_default is not None or column.default is not None
        ]

        if not orm_defaults:
            print("  None")

        for column in orm_defaults:
            print(
                f"  {column.name}: "
                f"server_default={column.server_default}, "
                f"python_default={column.default}"
            )

        print("\nDATABASE DEFAULTS:")

        db_columns = db_inspector.get_columns(table_name)
        db_defaults = [
            column
            for column in db_columns
            if column.get("default") is not None
        ]

        if not db_defaults:
            print("  None")

        for column in db_defaults:
            print(
                f"  {column['name']}: "
                f"default={column['default']}"
            )

    print("\n" + "=" * 80)
    print("INSPECTION COMPLETED")
    print("=" * 80)


if __name__ == "__main__":
    main()
