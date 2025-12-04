"""
Authentication dependencies for FastAPI endpoints.
"""
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
import requests
from functools import lru_cache
from typing import Dict, Any

from config import settings

security = HTTPBearer()


@lru_cache()
def get_auth0_public_key() -> Dict[str, Any]:
    """
    Fetch and cache Auth0 public key for JWT verification.
    
    Returns:
        Dict containing the JWKS (JSON Web Key Set) from Auth0
    
    Raises:
        HTTPException: If unable to fetch the public key
    """
    try:
        jwks_url = f"https://{settings.auth0_domain}/.well-known/jwks.json"
        response = requests.get(jwks_url, timeout=10)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Unable to fetch Auth0 public key: {str(e)}"
        )


def verify_token(
    credentials: HTTPAuthorizationCredentials = Depends(security)
) -> Dict[str, Any]:
    """
    Verify JWT token from Authorization header and return user information.
    
    This dependency function:
    1. Extracts the JWT token from the Authorization header
    2. Fetches Auth0's public key for verification
    3. Verifies the token signature and claims
    4. Returns the decoded token payload with user information
    
    Args:
        credentials: HTTP Bearer token from Authorization header
    
    Returns:
        Dict containing user information from the decoded token
    
    Raises:
        HTTPException 401: If token is invalid, expired, or verification fails
    
    Requirements: 1.3, 1.5
    """
    token = credentials.credentials
    
    # Debug logging
    print(f"🔍 Verifying token...")
    print(f"📋 Expected audience: {settings.auth0_audience}")
    print(f"📋 Expected issuer: https://{settings.auth0_domain}/")
    
    try:
        # Get Auth0 public key
        jwks = get_auth0_public_key()
        
        # Decode the token header to get the key ID
        unverified_header = jwt.get_unverified_header(token)
        
        # Find the correct key from JWKS
        rsa_key = {}
        for key in jwks.get("keys", []):
            if key["kid"] == unverified_header["kid"]:
                rsa_key = {
                    "kty": key["kty"],
                    "kid": key["kid"],
                    "use": key["use"],
                    "n": key["n"],
                    "e": key["e"]
                }
                break
        
        if not rsa_key:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Unable to find appropriate key",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        # Verify and decode the token
        payload = jwt.decode(
            token,
            rsa_key,
            algorithms=[settings.auth0_algorithms],
            audience=settings.auth0_audience,
            issuer=f"https://{settings.auth0_domain}/"
        )
        
        print(f"✅ Token verified successfully!")
        print(f"👤 User: {payload.get('sub')}")
        print(f"📧 Email: {payload.get('email', 'N/A')}")
        
        return payload
        
    except jwt.ExpiredSignatureError:
        print(f"❌ Token expired")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token has expired",
            headers={"WWW-Authenticate": "Bearer"}
        )
    except jwt.JWTClaimsError as e:
        print(f"❌ JWT Claims Error: {str(e)}")
        print(f"   This usually means audience or issuer mismatch")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token claims. Please check the audience and issuer",
            headers={"WWW-Authenticate": "Bearer"}
        )
    except JWTError as e:
        print(f"❌ JWT Error: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Invalid token: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"}
        )
    except Exception as e:
        print(f"❌ Unexpected error: {str(e)}")
        import traceback
        traceback.print_exc()
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=f"Unable to validate credentials: {str(e)}",
            headers={"WWW-Authenticate": "Bearer"}
        )


def get_current_user_id(token_payload: Dict[str, Any] = Depends(verify_token)) -> str:
    """
    Extract user ID from verified token payload.
    
    Args:
        token_payload: Decoded and verified JWT token payload
    
    Returns:
        User ID string from the token (typically the 'sub' claim)
    
    Raises:
        HTTPException 401: If user ID cannot be extracted from token
    """
    user_id = token_payload.get("sub")
    
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User ID not found in token",
            headers={"WWW-Authenticate": "Bearer"}
        )
    
    return user_id


def require_permission(required_permission: str):
    """
    Dependency factory to check if user has required permission.
    
    Args:
        required_permission: The permission string required (e.g., "read:workflows")
    
    Returns:
        A dependency function that checks for the permission
    
    Raises:
        HTTPException 403: If user doesn't have the required permission
    """
    def check_permission(token_payload: Dict[str, Any] = Depends(verify_token)) -> Dict[str, Any]:
        """
        Check if the token contains the required permission.
        
        Args:
            token_payload: Decoded and verified JWT token payload
        
        Returns:
            The token payload if permission check passes
        
        Raises:
            HTTPException 403: If required permission is not present
        """
        permissions = token_payload.get("permissions", [])
        
        print(f"🔐 Checking permission: {required_permission}")
        print(f"📋 User permissions: {permissions}")
        
        if required_permission not in permissions:
            print(f"❌ Permission denied: {required_permission} not found")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Insufficient permissions. Required permission: '{required_permission}'"
            )
        
        print(f"✅ Permission granted: {required_permission}")
        return token_payload
    
    return check_permission
