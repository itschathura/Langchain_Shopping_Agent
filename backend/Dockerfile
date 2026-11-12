# ------------------------------------------------------------------------------
# Production Dockerfile for FastAPI + LangGraph Backend (uv-powered)
# ------------------------------------------------------------------------------

FROM python:3.13-slim

WORKDIR /app

# Install Astral uv package manager
COPY --from=ghcr.io/astral-sh/uv:latest /uv /bin/uv

# Set environment flags
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_SYSTEM_PYTHON=1

# Copy project metadata & install dependencies
COPY requirements.txt pyproject.toml ./
RUN uv pip install --system -r requirements.txt

# Copy backend source code
COPY app ./app
COPY scripts ./scripts

# Expose FastAPI port
EXPOSE 8000

# Start Uvicorn server
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]

