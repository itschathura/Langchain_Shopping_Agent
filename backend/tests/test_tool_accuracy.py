import asyncio

from langchain_core.messages import HumanMessage

from app.agent.graph import shopping_graph
from app.config import settings

# ==============================================================================
# Golden Test Cases for Tool-Calling Accuracy Benchmark
# ==============================================================================
GOLDEN_TOOL_CASES = [
    {
        "id": "TC01",
        "description": "Organic honey under budget",
        "query": "Show me organic honey under $20",
        "user_id": 1,
        "expected_tool": "search_products",
        "expected_params": {"query": "honey", "is_organic": True, "max_price": 20.0},
    },
    {
        "id": "TC02",
        "description": "Gluten free snacks",
        "query": "Find gluten-free snacks in the store",
        "user_id": 1,
        "expected_tool": "search_products",
        "expected_params": {"query": "gluten-free", "category": "Snacks"},
    },
    {
        "id": "TC03",
        "description": "Rolled oats under $5",
        "query": "I need rolled oats for under $5",
        "user_id": 1,
        "expected_tool": "search_products",
        "expected_params": {"query": "oats", "max_price": 5.0},
    },
    {
        "id": "TC04",
        "description": "Almond milk search",
        "query": "Do you have almond milk?",
        "user_id": 1,
        "expected_tool": "search_products",
        "expected_params": {"query": "almond milk"},
    },
    {
        "id": "TC05",
        "description": "Customer order history lookup",
        "query": "What did I order previously?",
        "user_id": 1,
        "expected_tool": "get_order_history",
        "expected_params": {"user_id": 1},
    },
    {
        "id": "TC06",
        "description": "Past receipts query",
        "query": "Show my past order receipts",
        "user_id": 42,
        "expected_tool": "get_order_history",
        "expected_params": {"user_id": 42},
    },
    {
        "id": "TC07",
        "description": "Save preference - organic preference only",
        "query": "Please remember that I prefer organic food",
        "user_id": 1,
        "expected_tool": "save_user_preference",
        "expected_params": {"user_id": 1, "prefers_organic": True},
    },
    {
        "id": "TC08",
        "description": "Save preference - max price budget limit",
        "query": "Never show me items over $15, update my budget limit",
        "user_id": 1,
        "expected_tool": "save_user_preference",
        "expected_params": {"user_id": 1, "max_price_limit": 15.0},
    },
    {
        "id": "TC09",
        "description": "Save preference - dietary notes",
        "query": "Remember that I have a severe peanut allergy",
        "user_id": 7,
        "expected_tool": "save_user_preference",
        "expected_params": {"user_id": 7, "notes": "peanut allergy"},
    },
    {
        "id": "TC10",
        "description": "Category search - Honey & Sweeteners",
        "query": "What sweeteners and syrups do you carry?",
        "user_id": 1,
        "expected_tool": "search_products",
        "expected_params": {"category": "Honey & Sweeteners"},
    },
    {
        "id": "TC11",
        "description": "Organic eggs or dairy",
        "query": "Show me organic pasture-raised dairy items",
        "user_id": 1,
        "expected_tool": "search_products",
        "expected_params": {"is_organic": True, "category": "Dairy & Alternatives"},
    },
    {
        "id": "TC12",
        "description": "Cheap snacks under $3",
        "query": "Find me snacks under 3 dollars",
        "user_id": 1,
        "expected_tool": "search_products",
        "expected_params": {"category": "Snacks", "max_price": 3.0},
    },
]


def test_golden_dataset_structure():
    """Verify golden dataset completeness and parameter schema adherence."""
    assert len(GOLDEN_TOOL_CASES) >= 12
    valid_tools = {"search_products", "get_order_history", "save_user_preference"}
    
    for case in GOLDEN_TOOL_CASES:
        assert case["expected_tool"] in valid_tools
        assert case["query"] != ""
        assert isinstance(case["expected_params"], dict)
        assert len(case["expected_params"]) > 0


def test_tool_calling_accuracy_suite():
    """Evaluates agent tool-calling accuracy.
    
    If GEMINI_API_KEY is configured:
      Executes live Gemini 1.5 Flash tool calling with a mandatory 4-second delay
      between queries to guarantee strict adherence to the Google AI Studio 15 RPM free limit.
    If GEMINI_API_KEY is not configured:
      Runs simulated schema & rule validation to ensure pipeline testability in offline/CI environments.
    """
    has_api_key = bool(settings.active_gemini_api_key and settings.active_gemini_api_key != "your_gemini_api_key_here")
    
    if not has_api_key:
        # Offline / 0-LLM CI Mode: Verify that each golden case passes input guardrails
        # and has a valid expected tool binding in the agent's tool set
        from app.agent.tools import AGENT_TOOLS
        from app.guardrails.rules import check_input_rules

        registered_tools = {t.name: t for t in AGENT_TOOLS}
        for case in GOLDEN_TOOL_CASES:
            # 1. Ensure golden query passes Tier 1 guardrails
            guardrail_res = check_input_rules(case["query"])
            assert guardrail_res.passed is True, f"Golden test query falsely blocked by guardrails: {case['query']}"
            
            # 2. Ensure expected tool is registered
            tool_name = case["expected_tool"]
            assert tool_name in registered_tools, f"Tool {tool_name} not found in agent tools"
            
            # 3. Ensure expected parameters match the tool schema
            tool_schema = registered_tools[tool_name].args_schema.model_fields
            for param in case["expected_params"]:
                assert param in tool_schema, f"Expected param '{param}' not found in {tool_name} schema"
        return

    # Live Mode: Run evaluation against Gemini 1.5 Flash
    async def _run_live():
        passed_cases = 0
        total_cases = len(GOLDEN_TOOL_CASES)
        results = []

        for case in GOLDEN_TOOL_CASES:
            res = await shopping_graph.ainvoke({
                "messages": [HumanMessage(content=case["query"])],
                "user_id": case["user_id"],
            })
            
            # Verify tool calls in messages
            messages = res.get("messages", [])
            tool_calls = []
            for msg in messages:
                if hasattr(msg, "tool_calls") and msg.tool_calls:
                    tool_calls.extend(msg.tool_calls)

            matched = False
            if tool_calls:
                first_call = tool_calls[0]
                if first_call.get("name") == case["expected_tool"]:
                    args = first_call.get("args", {})
                    # Check key expected parameters
                    param_match = all(
                        args.get(k) == v or (isinstance(v, str) and v.lower() in str(args.get(k, "")).lower())
                        for k, v in case["expected_params"].items()
                    )
                    if param_match:
                        matched = True

            if matched:
                passed_cases += 1
            results.append((case["id"], case["expected_tool"], matched))

            # Free tier safety: 4s delay between queries -> max 15 RPM
            await asyncio.sleep(4.0)

        accuracy_rate = (passed_cases / total_cases) * 100
        print(f"\nLive Gemini 1.5 Flash Tool-Calling Accuracy: {accuracy_rate:.1f}% ({passed_cases}/{total_cases})")
        assert accuracy_rate >= 80.0, f"Tool-calling accuracy {accuracy_rate:.1f}% below 80% threshold"

    asyncio.run(_run_live())
