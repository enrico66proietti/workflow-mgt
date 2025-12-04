"""
Unit tests for authentication functionality
Tests verify_token dependency with valid and invalid tokens
"""
import pytest
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from unittest.mock import Mock, patch, MagicMock
from jose import jwt

from auth.dependencies import verify_token, get_auth0_public_key


# Mock Auth0 configuration
MOCK_AUTH0_DOMAIN = "test-domain.auth0.com"
MOCK_AUTH0_AUDIENCE = "test-audience"
MOCK_AUTH0_ALGORITHMS = "RS256"


@pytest.fixture
def mock_settings():
    """Mock settings for Auth0 configuration"""
    with patch('backend.auth.dependencies.settings') as mock:
        mock.auth0_domain = MOCK_AUTH0_DOMAIN
        mock.auth0_audience = MOCK_AUTH0_AUDIENCE
        mock.auth0_algorithms = MOCK_AUTH0_ALGORITHMS
        yield mock


@pytest.fixture
def mock_jwks():
    """Mock JWKS response from Auth0"""
    return {
        "keys": [
            {
                "kty": "RSA",
                "kid": "test-key-id",
                "use": "sig",
                "n": "test-n-value",
                "e": "AQAB"
            }
        ]
    }


@pytest.fixture
def valid_token_payload():
    """Mock valid token payload"""
    return {
        "sub": "auth0|test_user_123",
        "aud": MOCK_AUTH0_AUDIENCE,
        "iss": f"https://{MOCK_AUTH0_DOMAIN}/",
        "exp": 9999999999  # Far future expiration
    }


def test_verify_token_with_valid_token(mock_settings, mock_jwks, valid_token_payload):
    """Test verify_token dependency with valid token"""
    # Mock the JWKS fetch
    with patch('backend.auth.dependencies.get_auth0_public_key', return_value=mock_jwks):
        # Mock JWT decoding functions
        with patch('backend.auth.dependencies.jwt.get_unverified_header', return_value={"kid": "test-key-id"}):
            with patch('backend.auth.dependencies.jwt.decode', return_value=valid_token_payload):
                # Create mock credentials
                credentials = HTTPAuthorizationCredentials(
                    scheme="Bearer",
                    credentials="valid.jwt.token"
                )
                
                # Call verify_token
                result = verify_token(credentials)
                
                # Verify the result
                assert result == valid_token_payload
                assert result["sub"] == "auth0|test_user_123"
                assert result["aud"] == MOCK_AUTH0_AUDIENCE


def test_verify_token_with_expired_token(mock_settings, mock_jwks):
    """Test verify_token dependency with expired token"""
    from jose import jwt as jose_jwt
    
    # Mock the JWKS fetch
    with patch('backend.auth.dependencies.get_auth0_public_key', return_value=mock_jwks):
        # Mock JWT decoding to raise ExpiredSignatureError
        with patch('backend.auth.dependencies.jwt.get_unverified_header', return_value={"kid": "test-key-id"}):
            with patch('backend.auth.dependencies.jwt.decode', side_effect=jose_jwt.ExpiredSignatureError("Token expired")):
                # Create mock credentials
                credentials = HTTPAuthorizationCredentials(
                    scheme="Bearer",
                    credentials="expired.jwt.token"
                )
                
                # Verify HTTPException 401 is raised
                with pytest.raises(HTTPException) as exc_info:
                    verify_token(credentials)
                
                assert exc_info.value.status_code == 401
                assert "expired" in exc_info.value.detail.lower()


def test_verify_token_with_invalid_claims(mock_settings, mock_jwks):
    """Test verify_token dependency with invalid token claims"""
    from jose import jwt as jose_jwt
    
    # Mock the JWKS fetch
    with patch('backend.auth.dependencies.get_auth0_public_key', return_value=mock_jwks):
        # Mock JWT decoding to raise JWTClaimsError
        with patch('backend.auth.dependencies.jwt.get_unverified_header', return_value={"kid": "test-key-id"}):
            with patch('backend.auth.dependencies.jwt.decode', side_effect=jose_jwt.JWTClaimsError("Invalid claims")):
                # Create mock credentials
                credentials = HTTPAuthorizationCredentials(
                    scheme="Bearer",
                    credentials="invalid.claims.token"
                )
                
                # Verify HTTPException 401 is raised
                with pytest.raises(HTTPException) as exc_info:
                    verify_token(credentials)
                
                assert exc_info.value.status_code == 401
                assert "claims" in exc_info.value.detail.lower()


def test_verify_token_with_malformed_token(mock_settings, mock_jwks):
    """Test verify_token dependency with malformed token"""
    from jose import JWTError
    
    # Mock the JWKS fetch
    with patch('backend.auth.dependencies.get_auth0_public_key', return_value=mock_jwks):
        # Mock JWT decoding to raise JWTError
        with patch('backend.auth.dependencies.jwt.get_unverified_header', side_effect=JWTError("Malformed token")):
            # Create mock credentials
            credentials = HTTPAuthorizationCredentials(
                scheme="Bearer",
                credentials="malformed.token"
            )
            
            # Verify HTTPException 401 is raised
            with pytest.raises(HTTPException) as exc_info:
                verify_token(credentials)
            
            assert exc_info.value.status_code == 401
            assert "Invalid token" in exc_info.value.detail or "Unable to validate" in exc_info.value.detail


def test_verify_token_with_missing_key_id(mock_settings, mock_jwks):
    """Test verify_token dependency when key ID is not found in JWKS"""
    # Mock the JWKS fetch
    with patch('backend.auth.dependencies.get_auth0_public_key', return_value=mock_jwks):
        # Mock JWT header with non-existent key ID
        with patch('backend.auth.dependencies.jwt.get_unverified_header', return_value={"kid": "non-existent-key"}):
            # Create mock credentials
            credentials = HTTPAuthorizationCredentials(
                scheme="Bearer",
                credentials="token.with.wrong.kid"
            )
            
            # Verify HTTPException 401 is raised
            with pytest.raises(HTTPException) as exc_info:
                verify_token(credentials)
            
            assert exc_info.value.status_code == 401
            # The error message should indicate authentication failure
            assert exc_info.value.detail is not None


def test_http_exception_401_error_handling(mock_settings):
    """Test that all authentication errors return HTTPException with status 401"""
    from jose import JWTError
    
    test_cases = [
        (jwt.ExpiredSignatureError("expired"), "expired"),
        (jwt.JWTClaimsError("invalid claims"), "claims"),
        (JWTError("jwt error"), "Invalid token"),
    ]
    
    for error, expected_detail_keyword in test_cases:
        with patch('backend.auth.dependencies.get_auth0_public_key', return_value={"keys": []}):
            with patch('backend.auth.dependencies.jwt.get_unverified_header', side_effect=error):
                credentials = HTTPAuthorizationCredentials(
                    scheme="Bearer",
                    credentials="test.token"
                )
                
                with pytest.raises(HTTPException) as exc_info:
                    verify_token(credentials)
                
                # Verify status code is 401
                assert exc_info.value.status_code == 401
                # Verify WWW-Authenticate header is present
                assert exc_info.value.headers.get("WWW-Authenticate") == "Bearer"
