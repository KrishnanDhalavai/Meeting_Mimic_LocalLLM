import requests
import json

prompt = "Given: 'Alex, please fix the login bug'. Return JSON {action, assignee, should_interrupt, message_to_say}."

resp = requests.post(
    "http://localhost:11434/api/chat",
    json={
        "model": "phi3.5",
        "messages": [{"role": "user", "content": prompt}],
        "stream": False,
    },
)
data = resp.json()
print(json.dumps(data, indent=2))
