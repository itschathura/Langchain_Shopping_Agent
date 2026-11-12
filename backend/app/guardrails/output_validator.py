import re
from dataclasses import dataclass, field
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import AsyncSessionLocal
from app.models.product import Product


@dataclass
class OutputValidationResult:
    is_valid: bool
    hallucinations: list[str] = field(default_factory=list)
    preference_violations: list[str] = field(default_factory=list)
    cleaned_response: str = ""
    is_numbered_list: bool = False


PRICE_REGEX = re.compile(r"\$(\d+(?:\.\d{1,2})?)")
PRODUCT_ID_REGEX = re.compile(r"(?:ID\s*#?|product\s*id:?\s*)(\d+)", re.IGNORECASE)
NUMBERED_ITEM_REGEX = re.compile(r"^\s*\d+[\.\)]\s+", re.MULTILINE)


def validate_output_rules(
    response_text: str,
    catalog: dict[int, Any] | None = None,
    max_price_limit: float | None = None,
    prefers_organic: bool | None = None,
) -> OutputValidationResult:
    """Pure-code deterministic output validator (<1ms, $0.00 cost).
    
    Validates:
    1. Numbered list format compliance.
    2. Catalog existence of cited product IDs (anti-hallucination).
    3. User budget limit adherence.
    4. User organic preference adherence.
    """
    hallucinations = []
    preference_violations = []

    # 1. Check numbered list format
    numbered_matches = NUMBERED_ITEM_REGEX.findall(response_text)
    is_numbered_list = len(numbered_matches) >= 1

    # 2. Extract Product IDs if cited
    cited_ids = [int(match) for match in PRODUCT_ID_REGEX.findall(response_text)]

    # 3. Validate against catalog if provided
    if catalog is not None and cited_ids:
        for pid in cited_ids:
            product = catalog.get(pid)
            if not product:
                hallucinations.append(f"Product ID #{pid} does not exist in catalog.")
                continue

            # Check price/budget cap
            price = float(product.price if hasattr(product, "price") else product["price"])
            if max_price_limit is not None and price > max_price_limit:
                name = product.name if hasattr(product, "name") else product["name"]
                preference_violations.append(
                    f"Product '{name}' (${price:.2f}) exceeds budget cap of ${max_price_limit:.2f}."
                )

            # Check organic requirement
            is_org = bool(product.is_organic if hasattr(product, "is_organic") else product["is_organic"])
            if prefers_organic is True and not is_org:
                name = product.name if hasattr(product, "name") else product["name"]
                preference_violations.append(
                    f"Product '{name}' is conventional, violating user's organic preference."
                )

    is_valid = len(hallucinations) == 0

    return OutputValidationResult(
        is_valid=is_valid,
        hallucinations=hallucinations,
        preference_violations=preference_violations,
        cleaned_response=response_text,
        is_numbered_list=is_numbered_list,
    )


async def validate_agent_output(
    response_text: str,
    max_price_limit: float | None = None,
    prefers_organic: bool | None = None,
    session: AsyncSession | None = None,
) -> OutputValidationResult:
    """Async wrapper that fetches cited products from DB and validates."""
    cited_ids = [int(match) for match in PRODUCT_ID_REGEX.findall(response_text)]
    catalog: dict[int, Any] = {}

    if cited_ids:
        if session:
            for pid in cited_ids:
                stmt = select(Product).where(Product.id == pid)
                res = await session.execute(stmt)
                p = res.scalar_one_or_none()
                if p:
                    catalog[pid] = p
        else:
            try:
                async with AsyncSessionLocal() as sess:
                    for pid in cited_ids:
                        stmt = select(Product).where(Product.id == pid)
                        res = await sess.execute(stmt)
                        p = res.scalar_one_or_none()
                        if p:
                            catalog[pid] = p
            except Exception:
                pass

    return validate_output_rules(
        response_text=response_text,
        catalog=catalog if (session or cited_ids) else None,
        max_price_limit=max_price_limit,
        prefers_organic=prefers_organic,
    )
