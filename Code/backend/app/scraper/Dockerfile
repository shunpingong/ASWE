FROM python:3.11-slim

# Set timezone to Singapore
ENV TZ=Asia/Singapore
RUN ln -snf /usr/share/zoneinfo/$TZ /etc/localtime && echo $TZ > /etc/timezone

# Set working directory
WORKDIR /app

# Install minimal system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install only scraper dependencies
COPY app/scraper/requirements.txt /tmp/scraper-requirements.txt
RUN pip install --no-cache-dir -r /tmp/scraper-requirements.txt

# Copy only the scraper code
RUN mkdir -p /app/app/scraper
COPY app/scraper/ /app/app/scraper/
RUN echo "" > /app/app/__init__.py

# Create non-root user and set permissions
RUN useradd --create-home --shell /bin/bash scraper \
    && chown -R scraper:scraper /app

# Set environment variables
ENV PYTHONPATH=/app

# Switch to non-root user
USER scraper

# Default command
CMD ["python", "/app/app/scraper/scrape_controller.py"]