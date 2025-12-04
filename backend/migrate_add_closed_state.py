#!/usr/bin/env python3
"""
Migration script to add "Closed" state to the workflow_items table.
Updates the state enum to include Active, Draft, and Closed.
"""

import sqlite3
import sys
from pathlib import Path

# Database path
DB_PATH = Path(__file__).parent / "workflow.db"


def migrate():
    """Add Closed state to workflow_items table."""
    
    if not DB_PATH.exists():
        print(f"❌ Database not found at {DB_PATH}")
        print("Please run init_db.py first to create the database.")
        sys.exit(1)
    
    print(f"🔄 Starting migration on {DB_PATH}")
    
    try:
        # Connect to database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Check current state values
        cursor.execute("SELECT DISTINCT state FROM workflow_items")
        current_states = [row[0] for row in cursor.fetchall()]
        print(f"📊 Current state values in database: {current_states}")
        
        # SQLite doesn't support ALTER COLUMN for CHECK constraints
        # We need to recreate the table
        print("\n🔄 Recreating table with updated state constraint...")
        
        # Create new table with updated state constraint (no CHECK constraint in SQLite for enum)
        cursor.execute("""
            CREATE TABLE workflow_items_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(100) NOT NULL UNIQUE,
                description VARCHAR(80) NOT NULL,
                params TEXT NOT NULL,
                state VARCHAR(10) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                created_by VARCHAR(255) NOT NULL,
                email_user_id VARCHAR(255) NOT NULL,
                email_user_password VARCHAR(255) NOT NULL,
                prefix_bucket VARCHAR(255)
            )
        """)
        
        # Copy data from old table to new table
        cursor.execute("""
            INSERT INTO workflow_items_new 
            SELECT * FROM workflow_items
        """)
        
        # Drop old table
        cursor.execute("DROP TABLE workflow_items")
        
        # Rename new table
        cursor.execute("ALTER TABLE workflow_items_new RENAME TO workflow_items")
        
        # Commit changes
        conn.commit()
        
        # Verify the changes
        cursor.execute("PRAGMA table_info(workflow_items)")
        columns = cursor.fetchall()
        
        print("\n✅ Migration completed successfully!")
        print(f"\n📊 Current table structure:")
        print("-" * 60)
        for col in columns:
            col_id, name, col_type, not_null, default, pk = col
            print(f"  {name:25} {col_type:15} {'NOT NULL' if not_null else 'NULL':10} {'PK' if pk else ''}")
        print("-" * 60)
        
        # Verify state values
        cursor.execute("SELECT DISTINCT state FROM workflow_items")
        final_states = [row[0] for row in cursor.fetchall()]
        print(f"\n✅ State values after migration: {final_states}")
        print("✅ New state 'Closed' is now available for use")
        
        # Close connection
        conn.close()
        
    except sqlite3.Error as e:
        print(f"\n❌ Database error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        sys.exit(1)


if __name__ == "__main__":
    print("=" * 60)
    print("  Database Migration: Add 'Closed' State")
    print("=" * 60)
    print()
    
    migrate()
    
    print("\n" + "=" * 60)
    print("  Migration Complete!")
    print("=" * 60)
    print("\n💡 The state field now accepts: Active, Draft, Closed")
