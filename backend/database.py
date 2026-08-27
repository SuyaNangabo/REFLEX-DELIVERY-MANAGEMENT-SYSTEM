import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).parent / "reflex.db"

def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection

def create_tables():
    connection = get_connection()
    connection.execute("""CREATE TABLE IF NOT EXISTS deliveries (
        id INTEGER PRIMARY KEY AUTOINCREMENT, customer_name TEXT NOT NULL,
        customer_phone TEXT NOT NULL, delivery_address TEXT NOT NULL,
        item_description TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'Pending',
        rider_id INTEGER, rider_name TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )""")
    columns = [row[1] for row in connection.execute("PRAGMA table_info(deliveries)")]
    if "rider_name" not in columns:
        connection.execute("ALTER TABLE deliveries ADD COLUMN rider_name TEXT")
    connection.commit()
    connection.close()

def create_delivery(customer_name, customer_phone, delivery_address, item_description):
    connection = get_connection()
    cursor = connection.execute("INSERT INTO deliveries (customer_name, customer_phone, delivery_address, item_description) VALUES (?, ?, ?, ?)", (customer_name, customer_phone, delivery_address, item_description))
    connection.commit()
    delivery = connection.execute("SELECT * FROM deliveries WHERE id = ?", (cursor.lastrowid,)).fetchone()
    connection.close()
    return dict(delivery)

def get_deliveries():
    connection = get_connection()
    rows = connection.execute("SELECT * FROM deliveries ORDER BY id DESC").fetchall()
    connection.close()
    return [dict(row) for row in rows]

def get_delivery(delivery_id):
    connection = get_connection()
    row = connection.execute("SELECT * FROM deliveries WHERE id = ?", (delivery_id,)).fetchone()
    connection.close()
    return dict(row) if row else None

def assign_delivery(delivery_id, rider_id, rider_name):
    connection = get_connection()
    connection.execute("UPDATE deliveries SET rider_id = ?, rider_name = ?, status = 'Assigned' WHERE id = ?", (rider_id, rider_name, delivery_id))
    connection.commit()
    row = connection.execute("SELECT * FROM deliveries WHERE id = ?", (delivery_id,)).fetchone()
    connection.close()
    return dict(row)

def update_delivery_status(delivery_id, status):
    connection = get_connection()
    connection.execute("UPDATE deliveries SET status = ? WHERE id = ?", (status, delivery_id))
    connection.commit()
    row = connection.execute("SELECT * FROM deliveries WHERE id = ?", (delivery_id,)).fetchone()
    connection.close()
    return dict(row)