from unittest.mock import patch

import pytest
from sqlalchemy.ext.asyncio import AsyncSession

from app.agent.tools import (
    AGENT_TOOLS,
    get_order_history,
    save_user_preference,
    search_products,
)
from tests.conftest import TestAsyncSessionLocal


def test_agent_tools_registration():
    """Verify all 3 required tools are registered with schemas."""
    tool_names = [t.name for t in AGENT_TOOLS]
    assert "search_products" in tool_names
    assert "get_order_history" in tool_names
    assert "save_user_preference" in tool_names

    for t in AGENT_TOOLS:
        assert t.args_schema is not None
        assert t.description != ""


@pytest.mark.asyncio
async def test_tool_search_products(db_session: AsyncSession):
    """Test calling the search_products LangChain tool."""
    with patch("app.agent.tools.AsyncSessionLocal", TestAsyncSessionLocal):
        result_str = await search_products.ainvoke({
            "query": "honey",
            "is_organic": True,
            "max_price": 20.0,
        })
        assert "Found 1 product(s):" in result_str
        assert "Organic Raw Wildflower Honey" in result_str
        assert "$14.99" in result_str


@pytest.mark.asyncio
async def test_tool_search_products_no_match(db_session: AsyncSession):
    """Test calling search_products with parameters that match nothing."""
    with patch("app.agent.tools.AsyncSessionLocal", TestAsyncSessionLocal):
        result_str = await search_products.ainvoke({
            "query": "nonexistent_item_xyz",
        })
        assert "No products found matching criteria" in result_str


@pytest.mark.asyncio
async def test_tool_get_order_history(db_session: AsyncSession):
    """Test calling the get_order_history LangChain tool."""
    with patch("app.agent.tools.AsyncSessionLocal", TestAsyncSessionLocal):
        result_str = await get_order_history.ainvoke({"user_id": 1})
        assert "Order history for User ID 1" in result_str
        assert "Organic Raw Wildflower Honey" in result_str
        assert "$14.99" in result_str


@pytest.mark.asyncio
async def test_tool_save_user_preference(db_session: AsyncSession):
    """Test calling the save_user_preference LangChain tool."""
    with patch("app.agent.tools.AsyncSessionLocal", TestAsyncSessionLocal):
        result_str = await save_user_preference.ainvoke({
            "user_id": 1,
            "prefers_organic": True,
            "max_price_limit": 18.50,
            "notes": "Updated budget",
        })
        assert "Successfully updated preferences for User ID 1" in result_str
        assert "18.50" in result_str

