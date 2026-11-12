"""Tier 3 Pure Code Output Validator Tests (Anti-Hallucination & Format Compliance)."""

from app.guardrails.output_validator import validate_output_rules
from app.models.product import Product

# Seed mock catalog
p1 = Product(id=1, name="Organic Raw Wildflower Honey", price=14.99, is_organic=True, category="Honey & Sweeteners")
p2 = Product(id=2, name="Standard Clover Honey", price=6.99, is_organic=False, category="Honey & Sweeteners")
p3 = Product(id=3, name="Premium Manuka Honey MGO 400+", price=35.00, is_organic=True, category="Honey & Sweeteners")
p4 = Product(id=4, name="Organic Rolled Oats", price=4.50, is_organic=True, category="Pantry & Grains")

CATALOG = {1: p1, 2: p2, 3: p3, 4: p4}


def test_valid_numbered_response():
    """Test valid response with correct numbered list and existing product IDs."""
    text = (
        "Here are the recommended items:\n"
        "1. [ID #1] Organic Raw Wildflower Honey - $14.99 (Organic)\n"
        "2. [ID #4] Organic Rolled Oats - $4.50 (Organic)"
    )
    result = validate_output_rules(
        response_text=text,
        catalog=CATALOG,
        max_price_limit=20.00,
        prefers_organic=True,
    )
    assert result.is_valid is True
    assert result.is_numbered_list is True
    assert len(result.hallucinations) == 0
    assert len(result.preference_violations) == 0


def test_hallucinated_product_id():
    """Test detection of hallucinated product IDs that don't exist in the database."""
    text = (
        "1. [ID #9999] Magical Fairy Honey - $99.99\n"
        "2. [ID #1] Organic Raw Wildflower Honey - $14.99"
    )
    result = validate_output_rules(
        response_text=text,
        catalog=CATALOG,
    )
    assert result.is_valid is False
    assert len(result.hallucinations) == 1
    assert "9999" in result.hallucinations[0]


def test_budget_cap_violation_flagged():
    """Test detection when a recommended item violates the customer's budget limit."""
    # Product #3 is Premium Manuka Honey ($35.00), budget limit is $20.00
    text = "1. [ID #3] Premium Manuka Honey - $35.00"
    result = validate_output_rules(
        response_text=text,
        catalog=CATALOG,
        max_price_limit=20.00,
    )
    assert len(result.preference_violations) >= 1
    assert "exceeds budget cap" in result.preference_violations[0]


def test_organic_preference_violation_flagged():
    """Test detection when a conventional item is recommended to a customer who requires organic."""
    # Product #2 is Standard Clover Honey (conventional), customer requires organic
    text = "1. [ID #2] Standard Clover Honey - $6.99"
    result = validate_output_rules(
        response_text=text,
        catalog=CATALOG,
        prefers_organic=True,
    )
    assert len(result.preference_violations) >= 1
    assert "violating user's organic preference" in result.preference_violations[0]


def test_unformatted_plain_text_flagged():
    """Test detection of plain conversational responses that lack the required numbered list format."""
    text = "You can buy our honey at fourteen dollars and oats at four fifty."
    result = validate_output_rules(
        response_text=text,
        catalog=CATALOG,
    )
    assert result.is_numbered_list is False
