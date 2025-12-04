#!/usr/bin/env python3
"""
Test script to verify Auth0 token locally
"""
import sys
from jose import jwt, JWTError
import requests

# Your token (paste it here)
TOKEN = """eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjVfYWJfYzEyMyJ9..."""  # Replace with actual token

# Configuration
AUTH0_DOMAIN = "dev-ce3zxdsq1y2byazv.us.auth0.com"
AUTH0_AUDIENCE = "https://workflows.example.com"
AUTH0_ALGORITHMS = "RS256"

def test_token():
    print("🔍 Testing Auth0 Token Verification\n")
    
    # Fetch JWKS
    print(f"📡 Fetching JWKS from Auth0...")
    jwks_url = f"https://{AUTH0_DOMAIN}/.well-known/jwks.json"
    try:
        response = requests.get(jwks_url, timeout=10)
        response.raise_for_status()
        jwks = response.json()
        print(f"✅ JWKS fetched successfully")
        print(f"   Found {len(jwks.get('keys', []))} keys\n")
    except Exception as e:
        print(f"❌ Failed to fetch JWKS: {e}")
        return
    
    # Decode token header
    print(f"🔓 Decoding token header...")
    try:
        unverified_header = jwt.get_unverified_header(TOKEN)
        print(f"✅ Token header decoded")
        print(f"   Algorithm: {unverified_header.get('alg')}")
        print(f"   Key ID: {unverified_header.get('kid')}\n")
    except Exception as e:
        print(f"❌ Failed to decode header: {e}")
        return
    
    # Find matching key
    print(f"🔑 Finding matching RSA key...")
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
            print(f"✅ Found matching key: {key['kid']}\n")
            break
    
    if not rsa_key:
        print(f"❌ No matching key found!")
        return
    
    # Verify token
    print(f"🔐 Verifying token...")
    print(f"   Expected audience: {AUTH0_AUDIENCE}")
    print(f"   Expected issuer: https://{AUTH0_DOMAIN}/")
    
    try:
        payload = jwt.decode(
            TOKEN,
            rsa_key,
            algorithms=[AUTH0_ALGORITHMS],
            audience=AUTH0_AUDIENCE,
            issuer=f"https://{AUTH0_DOMAIN}/"
        )
        
        print(f"\n✅ TOKEN VERIFIED SUCCESSFULLY!\n")
        print(f"📋 Token Payload:")
        print(f"   Subject (sub): {payload.get('sub')}")
        print(f"   Audience (aud): {payload.get('aud')}")
        print(f"   Issuer (iss): {payload.get('iss')}")
        print(f"   Issued At (iat): {payload.get('iat')}")
        print(f"   Expires (exp): {payload.get('exp')}")
        print(f"   Scope: {payload.get('scope')}")
        print(f"   Permissions: {payload.get('permissions')}")
        
    except jwt.ExpiredSignatureError:
        print(f"\n❌ TOKEN EXPIRED")
    except jwt.JWTClaimsError as e:
        print(f"\n❌ JWT CLAIMS ERROR: {e}")
        print(f"   This usually means audience or issuer mismatch")
        
        # Decode without verification to see actual values
        unverified = jwt.get_unverified_claims(TOKEN)
        print(f"\n📋 Actual token values:")
        print(f"   Audience: {unverified.get('aud')}")
        print(f"   Issuer: {unverified.get('iss')}")
    except JWTError as e:
        print(f"\n❌ JWT ERROR: {e}")
    except Exception as e:
        print(f"\n❌ UNEXPECTED ERROR: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    if "eyJ" not in TOKEN:
        print("❌ Please paste your actual token in the TOKEN variable")
        print("\nYou can get it from:")
        print("1. Browser console after login")
        print("2. Network tab → Look for Authorization header")
        sys.exit(1)
    
    test_token()
