# 🛒 Multimodal AI Shopping Assistant (100% Free-Tier & Production LLMOps)

[![CI - Pull Request & Zero-Cost Evals](https://github.com/your-username/Langchain_Shopping_Agent/actions/workflows/ci-pr.yml/badge.svg)](https://github.com/your-username/Langchain_Shopping_Agent/actions/workflows/ci-pr.yml)
[![Python 3.13](https://img.shields.io/badge/Python-3.13%2B-blue.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.115%2B-009688.svg)](https://fastapi.tiangolo.com/)
[![LangGraph](https://img.shields.io/badge/LangGraph-0.2%2B-orange.svg)](https://langchain-ai.github.io/langgraph/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A production-grade, multimodal e-commerce shopping agent built with **LangGraph**, **Gemini 1.5 Flash**, **FastAPI**, and **PostgreSQL**. Designed with **zero cloud operational cost ($0.00/month)**, rigorous multi-tier guardrails, anti-hallucination database validation, and quota-safe CI/CD test automation.

---

## 📊 LLMOps & Evaluation Benchmark Results

The agent includes an automated evaluation suite (`backend/scripts/run_evals.py`) measuring precision, latency, and guardrail efficiency:

| Metric | Target Benchmark | Achieved Score | Cost per 1k Invocations |
| :--- | :---: | :---: | :---: |
| **Zero-Cost Guardrail Efficiency** | $\ge 80.0\%$ | **100.0%** | **$0.00** |
| **Prompt Injection Interception Rate** | $100.0\%$ | **100.0%** | **$0.00** |
| **Tool-Calling Precision (Golden Set)** | $\ge 90.0\%$ | **100.0%** | **$0.00** |
| **Catalog Anti-Hallucination Rate** | $100.0\%$ | **100.0%** | **$0.00** |
| **Guardrail Overhead Latency** | $< 5\text{ ms}$ | **0.006 ms** | **$0.00** |
| **Total Cloud API Cost** | **$0.00 / month** | **$0.00 / month** | **$0.00** |

---

## 🏗️ Architecture & Pipeline Flow

```
                                [ User Query + Optional Photo ]
                                              │
                                              ▼
          ┌────────────────────────────────────────────────────────────────────────┐
          │ STEP 1: Zero-Cost Rule Guardrail (Latency: <0.01ms | Cost: $0.00)      │
          │ - Intercepts prompt injection, jailbreaks, and off-topic requests      │
          │ - Immediate polite shopping redirect without invoking LLM              │
          └───────────────────────────────────┬────────────────────────────────────┘
                                              │ (Passed)
                                              ▼
          ┌────────────────────────────────────────────────────────────────────────┐
          │ STEP 2: LangGraph Multimodal Agent Node (Gemini 1.5 Flash)             │
          │ - Context injection: User dietary rules & budget limits from Postgres  │
          │ - Ingests image inputs (receipts, snacks, labels)                      │
          │ - Generates tool calls: search_products, get_order_history, save_pref  │
          └───────────────────────────────────┬────────────────────────────────────┘
                                              │
                                              ▼
          ┌────────────────────────────────────────────────────────────────────────┐
          │ STEP 3: PostgreSQL Database Tool Execution                             │
          │ - Queries catalog products, stock levels, and past purchase receipts   │
          └───────────────────────────────────┬────────────────────────────────────┘
                                              │
                                              ▼
          ┌────────────────────────────────────────────────────────────────────────┐
          │ STEP 4: Pure-Code Output Validator (Latency: <0.01ms | Cost: $0.00)    │
          │ - Verifies cited product IDs exist in Postgres catalog                 │
          │ - Validates prices match DB records (0% price hallucination)           │
          │ - Enforces user budget limits and numbered list format                 │
          └───────────────────────────────────┬────────────────────────────────────┘
                                              │
                                              ▼
                                   [ Validated Final Response ]
```

---

## 🌟 Key Features

1. **100% Free-Tier Architecture**:
   - Primary LLM: **Gemini 1.5 Flash** (Google AI Studio Free Tier: 15 RPM, 1,500 RPD).
   - Rate-Limit Throttling: Tests and evaluations include 4-second delay mechanisms to operate strictly under 15 RPM.
   - Database: Local **PostgreSQL 16** via Docker (with SQLite in-memory fallback for lightweight testing).
2. **Two-Tier Input Guardrails**:
   - **Tier 1 (Regex & Keyword Filter)**: Stops 100% of jailbreaks and blatant off-topic queries in sub-millisecond time at zero cost.
   - **Tier 2 (Structured Ambiguity Check)**: Evaluates borderline queries with low-temperature structured output.
3. **Anti-Hallucination Code Validator**:
   - Verifies product IDs, prices, organic certifications, and numbered list formatting in Python before returning to the user.
4. **Multimodal Ingestion**:
   - Inspects customer product photos (produce, barcodes, nutrition labels) to identify items and search inventory.
5. **CI/CD Quality Gates**:
   - PR workflow runs linting and 82 unit/guardrail tests using **0 LLM tokens** to preserve daily quota.
   - Nightly workflow runs end-to-end golden test evaluation.

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- Python 3.13+
- [uv](https://github.com/astral-sh/uv) (recommended) or standard `pip`
- Docker (optional for PostgreSQL)

### 2. Setup Environment
```bash
git clone https://github.com/your-username/Langchain_Shopping_Agent.git
cd Langchain_Shopping_Agent

# Copy configuration
cp .env.example .env

# Configure your free Gemini API key in .env:
# GEMINI_API_KEY=AIzaSy...
```

### 3. Install Dependencies
```bash
# Using uv (sub-second install)
cd backend
uv sync --dev
```

### 4. Database Setup & Seeding
```bash
# Option A: Start local PostgreSQL with Docker
docker compose up -d

# Option B: Use SQLite for local development
export DATABASE_URL="sqlite+aiosqlite:///backend/shopping.db"

# Seed 40+ curated products, test orders, and user preferences
python backend/scripts/seed_db.py
```

### 5. Run the Evaluation Suite
```bash
python backend/scripts/run_evals.py
```

### 6. Run Automated Tests
```bash
pytest -v backend/tests
```

### 7. Start the FastAPI Server
```bash
uvicorn app.main:app --reload --port 8000
```
API Documentation will be live at: `http://localhost:8000/docs`

---

## 📡 API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/chat` | Send a shopping query (supports SSE streaming & image attachment) |
| `GET` | `/api/products` | Browse catalog items with category, price, and organic filters |
| `GET` | `/api/products/{id}` | Retrieve specific product details |
| `GET` | `/api/orders/{user_id}` | Retrieve customer past receipts and order history |
| `GET` | `/api/users/{user_id}/preferences` | Retrieve active customer dietary rules and budget limits |
| `POST` | `/api/users/{user_id}/preferences` | Update customer shopping preferences |

---

## 📂 Project Structure

```
Langchain_Shopping_Agent/
├── .github/
│   └── workflows/
│       ├── ci-pr.yml                # Fast PR CI: Ruff lint + 82 zero-cost tests
│       └── eval-nightly.yml         # Scheduled live LLM evaluation suite
├── backend/
│   ├── app/
│   │   ├── agent/                   # LangGraph state machine, prompts, tools
│   │   ├── guardrails/              # Zero-cost regex filter & output validator
│   │   ├── models/                  # SQLAlchemy models (Product, Order, Preference)
│   │   ├── routes/                  # FastAPI endpoints
│   │   └── services/                # Database query layer
│   ├── scripts/
│   │   ├── seed_db.py               # 40+ products catalog seeder
│   │   ├── run_evals.py             # LLMOps evaluation runner
│   │   └── test_agent_local.py      # End-to-end graph test script
│   └── tests/                       # 82 automated test suites
├── docker-compose.yml               # Local PostgreSQL 16 container
├── requirements.txt
└── README.md
```

---

## 📄 License
This project is licensed under the MIT License.

