#!/usr/bin/env python3
"""
Test script to verify permission-based authorization
"""
import requests
import json

# Configuration
API_BASE_URL = "http://localhost:8000"
TOKEN = "YOUR_TOKEN_HERE"  # Replace with actual token

def test_endpoint(method, endpoint, permission_required, data=None):
    """Test an endpoint and check permission enforcement"""
    url = f"{API_BASE_URL}{endpoint}"
    headers = {
        "Authorization": f"Bearer {TOKEN}",
        "Content-Type": "application/json"
    }
    
    print(f"\n{'='*60}")
    print(f"Testing: {method} {endpoint}")
    print(f"Required permission: {permission_required}")
    print(f"{'='*60}")
    
    try:
        if method == "GET":
            response = requests.get(url, headers=headers)
        elif method == "POST":
            response = requests.post(url, headers=headers, json=data or {})
        elif method == "PUT":
            response = requests.put(url, headers=headers, json=data or {})
        elif method == "DELETE":
            response = requests.delete(url, headers=headers)
        
        print(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ SUCCESS - Permission granted")
            print(f"Response: {json.dumps(response.json(), indent=2)[:200]}...")
        elif response.status_code == 201:
            print("✅ SUCCESS - Resource created")
            print(f"Response: {json.dumps(response.json(), indent=2)[:200]}...")
        elif response.status_code == 403:
            print("❌ FORBIDDEN - Missing permission")
            print(f"Error: {response.json().get('detail')}")
        elif response.status_code == 401:
            print("❌ UNAUTHORIZED - Invalid token")
            print(f"Error: {response.json().get('detail')}")
        elif response.status_code == 404:
            print("⚠️  NOT FOUND - Resource doesn't exist")
        elif response.status_code == 400:
            print("⚠️  BAD REQUEST - Invalid data")
            print(f"Error: {response.json().get('detail')}")
        else:
            print(f"⚠️  Unexpected status: {response.status_code}")
            print(f"Response: {response.text}")
            
    except requests.exceptions.ConnectionError:
        print("❌ ERROR - Cannot connect to backend. Is it running?")
    except Exception as e:
        print(f"❌ ERROR - {str(e)}")

def main():
    print("🔐 Permission-Based Authorization Test")
    print("=" * 60)
    
    if TOKEN == "YOUR_TOKEN_HERE":
        print("❌ Please set your token in the TOKEN variable")
        print("\nTo get your token:")
        print("1. Log in to the frontend")
        print("2. Open browser console (F12)")
        print("3. Run: localStorage.getItem('@@auth0spajs@@::...')")
        print("4. Copy the token value")
        return
    
    # Test data
    workflow_data = {
        "name": "test-workflow",
        "description": "Test workflow",
        "params": "test=true",
        "state": "Active"
    }
    
    update_data = {
        "description": "Updated workflow",
        "params": "test=updated",
        "state": "Draft"
    }
    
    # Test all endpoints
    test_endpoint("GET", "/api/workflows", "read:workflows")
    test_endpoint("POST", "/api/workflows", "create:workflows", workflow_data)
    test_endpoint("GET", "/api/workflows/1", "read:workflows")
    test_endpoint("PUT", "/api/workflows/1", "update:workflows", update_data)
    test_endpoint("POST", "/api/workflows/1/run", "run:workflows")
    test_endpoint("DELETE", "/api/workflows/1", "delete:workflows")
    
    print(f"\n{'='*60}")
    print("Test completed!")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    main()
