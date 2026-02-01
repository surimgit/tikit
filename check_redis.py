import redis
import os

# Connect to Redis
client = redis.Redis(host='localhost', port=6379, decode_responses=True)

# Key to check
key = "card:3:3"

# Check existence
if not client.exists(key):
    print(f"Key {key} does not exist.")
else:
    print(f"Key {key} found. Type: {client.type(key)}")
    data = client.hgetall(key)
    print("Fields in Hash:")
    for field, value in data.items():
        # Truncate vector for display
        if field == "vector":
             print(f"  - {field}: [Binary Data Length: {len(value)}]")
        else:
             print(f"  - {field}: {value}")
