#!/usr/bin/env python3
"""
Migration script to make both email_user_id and email_user_password fields required (NOT NULL).
This migration sets default values for existing NULL entries before applying the constraints.
"""

import sqlite3
import sys
from pathlib import Path

# Database path
DB_PATH = Path(__file__).parent / "workflow.db"


def migrate():
    """Make email_user_id and email_user_password fields required."""
    
    if not DB_PATH.exists():
        print(f"❌ Database not found at {DB_PATH}")
        print("Please run init_db.py first to create the database.")
        sys.exit(1)
    
    print(f"🔄 Starting migration on {DB_PATH}")
    
    try:
        # Connect to database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Check if columns exist
        cursor.execute("PRAGMA table_info(workflow_items)")
        columns = {row[1]: row for row in cursor.fetchall()}
        
        if 'email_user_id' not in columns or 'email_user_password' not in columns:
            print("❌ Required columns do not exist. Please run migrate_add_email_fields.py first.")
            sys.exit(1)
        
        # Count NULL values
        cursor.execute("SELECT COUNT(*) FROM workflow_items WHERE email_user_id IS NULL")
        null_id_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT COUNT(*) FROM workflow_items WHERE email_user_password IS NULL")
        null_pwd_count = cursor.fetchone()[0]
        
        if null_id_count > 0:
            print(f"⚠️  Found {null_id_count} workflow(s) with NULL email_user_id")
            print(f"📝 Setting default value 'default@example.com' for these workflows...")
            cursor.execute("""
                UPDATE workflow_items 
                SET email_user_id = 'default@example.com' 
                WHERE email_user_id IS NULL
            """)
            print(f"✅ Updated {null_id_count} workflow(s)")
        
        if null_pwd_count > 0:
            print(f"⚠️  Found {null_pwd_count} workflow(s) with NULL email_user_password")
            print(f"📝 Setting default value 'default_password' for these workflows...")
            cursor.execute("""
                UPDATE workflow_items 
                SET email_user_password = 'default_password' 
                WHERE email_user_password IS NULL
            """)
            print(f"✅ Updated {null_pwd_count} workflow(s)")
        
        if null_id_count == 0 and null_pwd_count == 0:
            print("✅ No NULL values found in email fields")
        
        # SQLite doesn't support ALTER COLUMN to add NOT NULL constraint directly
        # We need to recreate the table
        print("\n🔄 Recreating table with NOT NULL constraints...")
        
        # Create new table with NOT NULL constraints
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
        
        # Verify both fields are NOT NULL
        email_id_col = [c for c in columns if c[1] == 'email_user_id'][0]
        email_pwd_col = [c for c in columns if c[1] == 'email_user_password'][0]
        
        if email_id_col[3] == 1 and email_pwd_col[3] == 1:
            print("\n✅ Both email_user_id and email_user_password are now required (NOT NULL)")
        else:
            print("\n⚠️  Warning: Constraints may not have been applied correctly")
        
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
    print("  Database Migration: Make Email Fields Required")
    print("=" * 60)
    print()
    
    migrate()
    
    print("\n" + "=" * 60)
    print("  Migration Complete!")
    print("=" * 60)
