# Use Python 3.10 base image
FROM python:3.10

# Set timezone to Singapore
ENV TZ=Asia/Singapore
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

# Show logs immediately
ENV PYTHONUNBUFFERED=1
WORKDIR /app

# Install uv
COPY --from=ghcr.io/astral-sh/uv:0.5.11 /uv /uvx /bin/
ENV PATH="/app/.venv/bin:$PATH"

# Compile bytecode and use copy link mode for uv
ENV UV_COMPILE_BYTECODE=1
ENV UV_LINK_MODE=copy

# Install dependencies using uv
RUN --mount=type=cache,target=/root/.cache/uv \
    --mount=type=bind,source=uv.lock,target=uv.lock \
    --mount=type=bind,source=pyproject.toml,target=pyproject.toml \
    uv sync --frozen --no-install-project

# Set Python path
ENV PYTHONPATH=/app

# Copy project files
COPY ./pyproject.toml ./uv.lock /app/
COPY ./app /app/app

# Final sync to ensure dependencies are ready
RUN --mount=type=cache,target=/root/.cache/uv \
    uv sync

# Start FastAPI with 4 workers
CMD ["fastapi", "run", "--workers", "4", "app/main.py"]
