import httpx
import json

import pytest

@pytest.mark.asyncio
async def test_streaming():
    url = "http://127.0.0.1:8000/api/v1/generation/stream"
    payload = {
        "prompt": "Who is the Prime Minister of India?",
        "history": []
    }
    
    print("Connecting to stream...")
    async with httpx.AsyncClient() as client:
        async with client.stream("POST", url, json=payload, timeout=20.0) as response:
            async for line in response.aiter_lines():
                if line:
                    if line.startswith("data: "):
                        data_str = line[6:]
                        try:
                            data = json.loads(data_str)
                            print(f"[{data.get('type')}] {data.get('content', '')}")
                            if data.get('type') == 'lens_markers':
                                print("\\n--- LENS MARKERS ---")
                                print(json.dumps(data.get('data'), indent=2))
                        except json.JSONDecodeError:
                            print(f"Raw data: {data_str}")

if __name__ == "__main__":
    import asyncio
    asyncio.run(test_streaming())
