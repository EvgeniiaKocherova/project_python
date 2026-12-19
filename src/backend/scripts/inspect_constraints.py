
from sqlalchemy import inspect

from app.database.base import Base
from app.database.sessions import engine

# Регистрируем все ORM-модели
import app.models


inspector = inspect(engine)

print("=" * 80)
print("DATABASE CONSTRAINTS INSPECTION")
print("=" * 80)


for table_name, table in Base.metadata.tables.items():
    print(f"\n{'=' * 80}")
    print(f"TABLE: {table_name}")
    print("=" * 80)

    # PRIMARY KEY
    print("\nPRIMARY KEY")

    db_pk = inspector.get_pk_constraint(table_name, schema="public")
    orm_pk = [
        column.name
        for column in table.primary_key.columns
    ]

    print("  ORM:", orm_pk)
    print("  DB: ", db_pk.get("constrained_columns"))

    # FOREIGN KEYS
    print("\nFOREIGN KEYS")

    db_fks = inspector.get_foreign_keys(table_name, schema="public")

    orm_fks = [
        {
            "columns": [column.name for column in fk.columns],
            "referred_table": fk.elements[0].column.table.name,
            "referred_columns": [
                element.column.name for element in fk.elements
            ],
            "ondelete": fk.ondelete,
        }
        for fk in table.foreign_key_constraints
    ]

    print("  ORM:")
    for fk in orm_fks:
        print("   ", fk)

    print("  DB:")
    for fk in db_fks:
        print(
            "   ",
            {
                "columns": fk["constrained_columns"],
                "referred_table": fk["referred_table"],
                "referred_columns": fk["referred_columns"],
                "ondelete": fk["options"].get("ondelete"),
            }
        )

    # UNIQUE
    print("\nUNIQUE CONSTRAINTS")

    db_unique = inspector.get_unique_constraints(
        table_name,
        schema="public"
    )

    orm_unique = [
        [column.name for column in constraint.columns]
        for constraint in table.constraints
        if constraint.__class__.__name__ == "UniqueConstraint"
    ]

    print("  ORM:", orm_unique)
    print(
        "  DB:",
        [item["column_names"] for item in db_unique]
    )

    # CHECK
    print("\nCHECK CONSTRAINTS")

    db_checks = inspector.get_check_constraints(
        table_name,
        schema="public"
    )

    orm_checks = [
        str(constraint.sqltext)
        for constraint in table.constraints
        if constraint.__class__.__name__ == "CheckConstraint"
    ]

    print("  ORM:")
    for check in orm_checks:
        print("   ", check)

    print("  DB:")
    for check in db_checks:
        print(
            "   ",
            {
                "name": check["name"],
                "sqltext": check["sqltext"],
            }
        )


print("\n" + "=" * 80)
print("CONSTRAINTS INSPECTION COMPLETED")
print("=" * 80)
