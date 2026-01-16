
import json

try:
    with open('lint-results-6.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
        for file_data in data:
            for message in file_data.get('messages', []):
                print(f"File: {file_data['filePath']}")
                print(f"Line: {message['line']}")
                print(f"Message: {message['message']}")
                print("-" * 20)
except Exception as e:
    print(f"Error: {e}")
