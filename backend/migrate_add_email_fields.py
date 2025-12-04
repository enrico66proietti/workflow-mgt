#!/usr/bin/env python3
"""
Migration script to add email_user_id, email_user_password, and prefix_bucket fields
to the workflow_items table.
"""

import sqlite3
import sys
from pathlib import Path

# Database path
DB_PATH = Path(__file__).parent / "workflow.db"


def check_column_exists(cursor, table_name, column_name):
    """Check if a column exists in a table."""
    cursor.execute(f"PRAGMA table_info({table_name})")
    columns = [row[1] for row in cursor.fetchall()]
    return column_name in columns


def migrate():
    """Add new fields to workflow_items table."""
    
    if not DB_PATH.exists():
        print(f"❌ Database not found at {DB_PATH}")
        print("Please run init_db.py first to create the database.")
        sys.exit(1)
    
    print(f"🔄 Starting migration on {DB_PATH}")
    
    try:
        # Connect to database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        # Check which columns need to be added
        columns_to_add = [
            ("email_user_id", "VARCHAR(255)"),
            ("email_user_password", "VARCHAR(255)"),
            ("prefix_bucket", "VARCHAR(255)")
        ]
        
        added_columns = []
        skipped_columns = []
        
        for column_name, column_type in columns_to_add:
            if check_column_exists(cursor, "workflow_items", column_name):
                print(f"⏭️  Column '{column_name}' already exists, skipping...")
                skipped_columns.append(column_name)
            else:
                print(f"➕ Adding column '{column_name}'...")
                cursor.execute(f"""
                    ALTER TABLE workflow_items 
                    ADD COLUMN {column_name} {column_type}
                """)
                added_columns.append(column_name)
        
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
        
        if added_columns:
            print(f"\n✨ Added {len(added_columns)} new column(s): {', '.join(added_columns)}")
        if skipped_columns:
            print(f"⏭️  Skipped {len(skipped_columns)} existing column(s): {', '.join(skipped_columns)}")
        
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
    print("  Database Migration: Add Email and Bucket Fields")
    print("=" * 60)
    print()
    
    migrate()
    
    print("\n" + "=" * 60)
    print("  Migration Complete!")
    print("=" * 60)
