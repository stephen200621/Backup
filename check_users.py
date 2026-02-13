from sqlalchemy import create_engine, MetaData, Table, select

engine = create_engine("sqlite:///./sql_app_v5.db")
metadata = MetaData()
users = Table('users', metadata, autoload_with=engine)

with engine.connect() as conn:
    stmt = select(users)
    result = conn.execute(stmt).fetchall()
    for row in result:
        print(f"ID: {row.id}, Name: {row.name}, Email: {row.email}, Role: {row.role}")
