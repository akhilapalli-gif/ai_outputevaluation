import asyncio
import json
from typing import AsyncGenerator
from langchain_core.prompts import PromptTemplate

from Phase2_ML_Services.groq_client import get_groq_client
from Phase3_Orchestration.confidence_pass import run_confidence_pass_async
from Phase2_ML_Services.stakes_classifier import classify_stakes_async
from Phase1_Foundation.models import StakesRequest

# Create a prompt template for standard generation
GENERATION_PROMPT = PromptTemplate(
    template="You are a helpful AI assistant.\\n\\n{history_str}\\nUser: {prompt}\\nAI:",
    input_variables=["prompt", "history_str"]
)

async def stream_generation_with_lens(prompt: str, history: list) -> AsyncGenerator[dict, None]:
    """
    Generator that streams the LLM response chunk-by-chunk and concurrently 
    processes the Confidence Lens, yielding an SSE event at the end.
    """
    llm = get_groq_client(model_name="llama-3.1-8b-instant")
    
    # Enable streaming for the main LLM call
    chain = GENERATION_PROMPT | llm
    
    history_str = "\\n".join([f"User: {t.get('user', '')}\\nAI: {t.get('ai', '')}" for t in history])
    
    # 0. Fast pre-stream Stakes Classification
    try:
        stakes_req = StakesRequest(prompt=prompt, history=history)
        stakes_result = await classify_stakes_async(stakes_req)
        yield {
            "event": "message",
            "data": json.dumps({
                "type": "stakes", 
                "data": stakes_result.model_dump()
            })
        }
    except Exception as e:
        print(f"Stakes Classification Error: {e}")
        # Default to medium if it fails
        yield {
            "event": "message",
            "data": json.dumps({
                "type": "stakes", 
                "data": {"stakes_level": "medium", "domain": "unknown", "reversibility": "reversible", "reason": "Failed to classify"}
            })
        }

    # We will buffer the complete response string to feed to the Confidence Pass
    full_response = ""
    
    # 1. Stream the text chunks
    try:
        async for chunk in chain.astream({"prompt": prompt, "history_str": history_str}):
            if chunk.content:
                full_response += chunk.content
                yield {
                    "event": "message",
                    "data": json.dumps({"type": "text", "content": chunk.content})
                }
    except Exception as e:
        yield {
            "event": "error",
            "data": json.dumps({"type": "error", "content": str(e)})
        }
        return
        
    # 2. Yield a status event indicating the secondary pass is running
    # Skip if stakes are "none"
    stakes_val = stakes_result.stakes_level.lower() if 'stakes_result' in locals() else 'medium'
    if stakes_val == 'none':
        yield {
            "event": "message",
            "data": json.dumps({
                "type": "lens_markers", 
                "data": {"verify_worthy": [], "assumptions": [], "missing_info": []}
            })
        }
        return

    yield {
        "event": "message",
        "data": json.dumps({"type": "status", "content": "Analysing response for confidence flags..."})
    }
    
    # 3. Kick off the Secondary Confidence Pass asynchronously
    try:
        # Increase the latency budget to 60 seconds to allow the 70B model to process long texts
        confidence_result = await asyncio.wait_for(
            run_confidence_pass_async(prompt, full_response),
            timeout=60.0
        )
        
        # 4. Yield the lens markers payload
        yield {
            "event": "message",
            "data": json.dumps({
                "type": "lens_markers", 
                "data": confidence_result.model_dump()
            })
        }
    except asyncio.TimeoutError:
        yield {
            "event": "error",
            "data": json.dumps({"type": "error", "content": "Confidence pass timed out."})
        }
    except Exception as e:
        yield {
            "event": "error",
            "data": json.dumps({"type": "error", "content": f"Confidence pass failed: {str(e)}"})
        }

async def address_markers_async(prompt: str, flagged_claims: list) -> str:
    """
    Action endpoint logic to regenerate/follow-up based on flagged claims.
    """
    llm = get_groq_client(model_name="llama-3.1-8b-instant")
    claims_str = "\\n".join([f"- {c['claim_text']} (Reason: {c['reason']})" for c in flagged_claims])
    
    ADDRESS_PROMPT = PromptTemplate(
        template="The user is asking you to address and verify the following flagged claims in your previous response:\\n{claims_str}\\n\\nUser prompt:\\n{prompt}\\n\\nPlease provide a follow-up response that either corrects these claims or provides solid reasoning/sources for them.",
        input_variables=["prompt", "claims_str"]
    )
    
    chain = ADDRESS_PROMPT | llm
    response = await chain.ainvoke({"prompt": prompt, "claims_str": claims_str})
    return response.content
