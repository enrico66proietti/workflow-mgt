"""
Database initialization script
Creates tables and adds sample data for development/testing
"""
from database import engine, Base, SessionLocal
from models.workflow import WorkflowItem, WorkflowState
from datetime import datetime


def init_database():
    """Create all tables in the database"""
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Database tables created successfully!")


def add_sample_data():
    """Add sample workflow items for development/testing"""
    db = SessionLocal()
    
    try:
        # Check if data already exists
        existing_count = db.query(WorkflowItem).count()
        if existing_count > 0:
            print(f"Database already contains {existing_count} workflow items. Skipping sample data.")
            return
        
        print("Adding sample data...")
        
        sample_items = [
            WorkflowItem(
                description="Process customer onboarding workflow",
                params="customer_id: string, email: string, account_type: premium",
                state=WorkflowState.ACTIVE,
                created_by="auth0|sample_user_1"
            ),
            WorkflowItem(
                description="Generate monthly reports",
                params="report_type: monthly, format: pdf, recipients: [admin@example.com]",
                state=WorkflowState.ACTIVE,
                created_by="auth0|sample_user_1"
            ),
            WorkflowItem(
                description="Data backup and archival process",
                params="backup_type: full, retention_days: 30, storage: s3",
                state=WorkflowState.DRAFT,
                created_by="auth0|sample_user_2"
            ),
            WorkflowItem(
                description="Email notification workflow",
                params="template: welcome_email, trigger: user_signup, delay: 0",
                state=WorkflowState.ACTIVE,
                created_by="auth0|sample_user_1"
            ),
            WorkflowItem(
                description="Inventory sync workflow",
                params="source: warehouse_db, destination: ecommerce_db, frequency: hourly",
                state=WorkflowState.DRAFT,
                created_by="auth0|sample_user_2"
            )
        ]
        
        db.add_all(sample_items)
        db.commit()
        print(f"Successfully added {len(sample_items)} sample workflow items!")
        
    except Exception as e:
        print(f"Error adding sample data: {e}")
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    init_database()
    add_sample_data()
    print("\nDatabase initialization complete!")
