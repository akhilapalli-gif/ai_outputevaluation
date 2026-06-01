import asyncio
from langchain_core.prompts import PromptTemplate
from backend.llm.groq_client import get_groq_client

async def test_models():
    models = ["llama-3.1-8b-instant", "llama3-8b-8192", "mixtral-8x7b-32768", "gemma2-9b-it", "llama3-70b-8192", "llama-3.3-70b-versatile"]
    prompt = PromptTemplate(template="Say 'hello {name}'", input_variables=["name"])
    
    for model in models:
        print(f"Testing {model}...")
        try:
            llm = get_groq_client(model_name=model)
            chain = prompt | llm
            res = await chain.ainvoke({"name": "world"})
            print(f"  Success: {res.content[:20]}")
        except Exception as e:
            print(f"  Failed: {e}")

if __name__ == "__main__":
    asyncio.run(test_models())
