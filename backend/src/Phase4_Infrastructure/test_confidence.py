import asyncio
from Phase3_Orchestration.confidence_pass import run_confidence_pass_async

async def main():
    prompt = "Explain how to implement JWT authentication in FastAPI."
    # A dummy response that looks like what an LLM would generate
    generated_text = """
    To implement JWT authentication in FastAPI:
    1. Install `PyJWT` and `passlib`.
    2. Create a `create_access_token` function using `jwt.encode(data, SECRET_KEY, algorithm="HS256")`.
    3. Use `OAuth2PasswordBearer` to extract the token from the request.
    4. Decode the token using `jwt.decode()`.
    """
    
    print("Running confidence pass...")
    try:
        response = await run_confidence_pass_async(prompt, generated_text)
        print("Response:", response.model_dump_json(indent=2))
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    asyncio.run(main())
