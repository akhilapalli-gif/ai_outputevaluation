import os
from dotenv import load_dotenv
from langchain_groq import ChatGroq

load_dotenv()

def get_groq_client(model_name: str = "llama-3.1-8b-instant") -> ChatGroq:
    """
    Initializes and returns a ChatGroq client.
    """
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key or api_key == "your_groq_api_key_here":
        raise ValueError("GROQ_API_KEY is not set or is using the placeholder.")
    
    # Initialize the LangChain Groq wrapper
    return ChatGroq(
        temperature=0, 
        groq_api_key=api_key, 
        model_name=model_name
    )

async def check_health() -> bool:
    """
    Validates connection to the Groq API.
    """
    try:
        llm = get_groq_client()
        response = await llm.ainvoke("ping")
        return True if response else False
    except Exception as e:
        print(f"Groq API Health Check Failed: {e}")
        return False
