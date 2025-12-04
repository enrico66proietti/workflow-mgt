"""
Authentication module for Auth0 integration.
"""
from auth.dependencies import verify_token, get_current_user_id

__all__ = ["verify_token", "get_current_user_id"]
