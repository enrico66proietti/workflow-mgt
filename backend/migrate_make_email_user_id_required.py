#!/usr/bin/env python3
"""
Migration script to make email_user_id field required (NOT NULL).
This migration sets a default value for existing NULL entries before applying the constraint.
"""

import sqlite3
import sys
from pathlib import Path

# Database path
DB_PATH = Path(__file__).parent / "workflow.db"


def migrate():
    """Make email_user_id field required."""
    
    if not DB_PATH.exists():
        print(f"❌ Database not found at {DB_PATH}")
        print("Please run init_db.py first to create the database.")
        sys.exit(1)
    
    print(f"🔄 Starting migration on {DB_PATH}")
    
    try:
        # Connect to database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Check if email_user_id column exists
        cursor.execute("PRAGMA table_info(workflow_items)")
        columns = {row[1]: row for row in cursor.fetchall()}
        
        if 'email_user_id' not in columns:
            print("❌ Column 'email_user_id' does not exist. Please run migrate_add_email_fields.py first.")
            sys.exit(1)
        
        # Count NULL values
        cursor.execute("SELECT COUNT(*) FROM workflow_items WHERE email_user_id IS NULL")
        null_count = cursor.fetchone()[0]
        
        if null_count > 0:
            print(f"⚠️  Found {null_count} workflow(s) with NULL email_user_id")
            print(f"📝 Setting default value 'default@example.com' for these workflows...")
            
            # Update NULL values with a default
            cursor.execute("""
                UPDATE workflow_items 
                SET email_user_id = 'default@example.com' 
                WHERE email_user_id IS NULL
            """)
            print(f"✅ Updated {null_count} workflow(s)")
        else:
            print("✅ No NULL values found in email_user_id column")
        
        # SQLite doesn't support ALTER COLUMN to add NOT NULL constraint directly
        # We need to recreate the table
        print("\n🔄 Recreating table with NOT NULL constraint...")
        
        # Create new table with NOT NULL constraint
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
                email_user_password VARCHAR(255),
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
        
        # Verify email_user_id is NOT NULL
        email_col = [c for c in columns if c[1] == 'email_user_id'][0]
        if email_col[3] == 1:  # not_null flag
            print("\n✅ email_user_id is now required (NOT NULL)")
        else:
            print("\n⚠️  Warning: email_user_id constraint may not have been applied correctly")
        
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
    print("  Database Migration: Make email_user_id Required")
    print("=" * 60)
    print()
    
    migrate()
    
    print("\n" + "=" * 60)
    print("  Migration Complete!")
    print("=" * 60)
