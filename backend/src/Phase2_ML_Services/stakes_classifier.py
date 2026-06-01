import asyncio
from langchain_core.prompts import PromptTemplate
from langchain_core.output_parsers import PydanticOutputParser
from pydantic import BaseModel, Field

from Phase2_ML_Services.groq_client import get_groq_client
from Phase1_Foundation.models import StakesRequest, StakesResponse

# Create a parser for the StakesResponse
stakes_parser = PydanticOutputParser(pydantic_object=StakesResponse)

STAKES_PROMPT_TEMPLATE = """
You are an expert AI system classifying the "stakes" of a user's prompt to an AI assistant.
The stakes level determines how much scrutiny the user should apply to the AI's response.

Classification Rules:
- "high": The user is relying on the output for something with a blast radius. Examples: production code, medical questions, legal drafts, client presentations. **For the Coding Domain**: any request involving deployment, security, architecture, or running scripts on production databases is HIGH stakes.
- "medium": Everything else, or if you are unsure. **For the Coding Domain**: standard debugging or script writing defaults to MEDIUM.
- "low": Casual chatting, brainstorming, trivial questions. **For the Coding Domain**: asking for basic syntax or trivial examples is LOW stakes.
- "none": The prompt is non-substantive, a greeting (e.g. "hi", "thanks", "ok"), or requires zero cognitive load from the AI.

Also identify the domain (e.g., 'code', 'research', 'writing', 'casual') and reversibility ('reversible', 'irreversible').

Conversation History:
{history_str}

Current Prompt:
{prompt}

Format Instructions:
{format_instructions}
"""

async def classify_stakes_async(request: StakesRequest) -> StakesResponse:
    """
    Asynchronously classifies the stakes of the given prompt and history.
    Fails open to 'medium' if the LLM call fails.
    """
    try:
        llm = get_groq_client()
        prompt_template = PromptTemplate(
            template=STAKES_PROMPT_TEMPLATE,
            input_variables=["prompt", "history_str"],
            partial_variables={"format_instructions": stakes_parser.get_format_instructions()}
        )
        
        # Build chain
        chain = prompt_template | llm | stakes_parser
        
        history_str = "\\n".join([f"User: {t.get('user', '')}\\nAI: {t.get('ai', '')}" for t in request.history])
        if not history_str:
            history_str = "No prior history."

        # Execute with a slightly larger timeout to prevent premature failures on cold starts.
        response = await asyncio.wait_for(
            chain.ainvoke({"prompt": request.prompt, "history_str": history_str}),
            timeout=10.0
        )
        return response

    except Exception as e:
        import traceback
        print(f"Stakes Classification Error: {e}")
        traceback.print_exc()
        # Fail gracefully
        return StakesResponse(
            stakes_level="medium",
            domain="unknown",
            reversibility="reversible"
        )
