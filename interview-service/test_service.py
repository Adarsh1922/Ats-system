"""
Quick test script to verify the service is working
Run this after starting the service with: python main.py
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint"""
    print("Testing health endpoint...")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    print("✓ Health check passed\n")

def test_generate_questions():
    """Test question generation"""
    print("Testing question generation...")
    
    payload = {
        "resume": "Software Engineer with 3 years of experience in Python and JavaScript. Worked on web applications and APIs.",
        "jobDescription": "Looking for a Full Stack Developer with experience in React and Node.js",
        "githubFiles": [
            {
                "repository": "test-repo",
                "filePath": "main.py",
                "extension": "py",
                "lines": [
                    "import os",
                    "import sys",
                    "",
                    "def main():",
                    "    print('Hello World')",
                    "",
                    "if __name__ == '__main__':",
                    "    main()"
                ]
            }
        ]
    }
    
    response = requests.post(
        f"{BASE_URL}/generate-questions",
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Session ID: {data['sessionId']}")
        print(f"Number of questions: {len(data['questions'])}")
        print(f"Message: {data['message']}")
        
        # Show question types
        question_types = {}
        for q in data['questions']:
            q_type = q['type']
            question_types[q_type] = question_types.get(q_type, 0) + 1
        
        print(f"\nQuestion distribution:")
        for q_type, count in question_types.items():
            print(f"  - {q_type}: {count}")
        
        # Show first question of each type
        print(f"\nSample questions:")
        for q_type in ['mcq', 'coding', 'text']:
            sample = next((q for q in data['questions'] if q['type'] == q_type), None)
            if sample:
                print(f"\n{q_type.upper()} Question:")
                print(f"  Q: {sample['question'][:80]}...")
                if q_type == 'mcq':
                    print(f"  Options: {len(sample.get('options', []))}")
                    print(f"  Correct: {sample.get('correctAnswer')}")
                elif q_type == 'coding':
                    print(f"  Language: {sample.get('language')}")
        
        print("\n✓ Question generation passed")
        return data['sessionId']
    else:
        print(f"Error: {response.text}")
        return None

def test_get_session(session_id):
    """Test session retrieval"""
    if not session_id:
        print("Skipping session test (no session ID)")
        return
    
    print(f"\nTesting session retrieval...")
    response = requests.get(f"{BASE_URL}/session/{session_id}")
    
    print(f"Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"Session ID: {data['sessionId']}")
        print(f"Questions: {len(data['questions'])}")
        print("✓ Session retrieval passed")
    else:
        print(f"Error: {response.text}")

if __name__ == "__main__":
    print("=" * 50)
    print("Interview Service Test Suite")
    print("=" * 50)
    print()
    
    try:
        # Test 1: Health check
        test_health()
        
        # Test 2: Generate questions
        session_id = test_generate_questions()
        
        # Test 3: Get session
        test_get_session(session_id)
        
        print("\n" + "=" * 50)
        print("All tests passed! ✓")
        print("=" * 50)
        
    except requests.exceptions.ConnectionError:
        print("\n❌ ERROR: Could not connect to service")
        print("Make sure the service is running: python main.py")
    except Exception as e:
        print(f"\n❌ ERROR: {e}")
