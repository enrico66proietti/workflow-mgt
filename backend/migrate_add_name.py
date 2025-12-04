"""
Migration script to add 'name' field to workflow_items table.
This script will:
1. Add the name column
2. Generate unique names for existing records
3. Make the name column NOT NULL and UNIQUE
"""
import sqlite3
import sys

def migrate_database():
    print("🔄 Starting database migration...")
    
    try:
        # Connect to database
        conn = sqlite3.connect('workflow.db')
        cursor = conn.cursor()
        
        # Check if name column already exists
        cursor.execute("PRAGMA table_info(workflow_items)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'name' in columns:
            print("✅ Name column already exists. No migration needed.")
            conn.close()
            return
        
        print("📋 Adding 'name' column to workflow_items table...")
        
        # Step 1: Add name column as nullable first
        cursor.execute("""
            ALTER TABLE workflow_items 
            ADD COLUMN name VARCHAR(100)
        """)
        
        # Step 2: Generate unique names for existing records
        cursor.execute("SELECT id, description FROM workflow_items")
        existing_items = cursor.fetchall()
        
        print(f"📝 Generating names for {len(existing_items)} existing workflow items...")
        
        for item_id, description in existing_items:
            # Generate name from description (first 50 chars) + ID
            base_name = description[:50].strip()
            unique_name = f"{base_name}-{item_id}"
            
            cursor.execute(
                "UPDATE workflow_items SET name = ? WHERE id = ?",
                (unique_name, item_id)
            )
        
        # Step 3: Create new table with proper constraints
        print("🔨 Recreating table with proper constraints...")
        
        cursor.execute("""
            CREATE TABLE workflow_items_new (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(100) NOT NULL UNIQUE,
                description VARCHAR(80) NOT NULL,
                params TEXT NOT NULL,
                state VARCHAR(10) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                created_by VARCHAR(255) NOT NULL
            )
        """)
        
        # Step 4: Copy data to new table
        cursor.execute("""
            INSERT INTO workflow_items_new 
            (id, name, description, params, state, created_at, updated_at, created_by)
            SELECT id, name, description, params, state, created_at, updated_at, created_by
            FROM workflow_items
        """)
        
        # Step 5: Drop old table and rename new table
        cursor.execute("DROP TABLE workflow_items")
        cursor.execute("ALTER TABLE workflow_items_new RENAME TO workflow_items")
        
        # Commit changes
        conn.commit()
        
        print("✅ Migration completed successfully!")
        print(f"   - Added 'name' column")
        print(f"   - Generated unique names for {len(existing_items)} existing items")
        print(f"   - Applied NOT NULL and UNIQUE constraints")
        
        conn.close()
        
    except sqlite3.Error as e:
        print(f"❌ Database error: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"❌ Unexpected error: {e}")
        sys.exit(1)

if __name__ == "__main__":
    migrate_database()
