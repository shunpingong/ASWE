# Scraper Configuration
import os
from dotenv import load_dotenv
import logging
from datetime import datetime
from zoneinfo import ZoneInfo

load_dotenv()

def is_docker():
    """Check if running inside a Docker container."""
    return os.path.exists('/.dockerenv') or os.getenv('DOCKER_CONTAINER')

# API Configuration
API_BASE_URL = os.getenv("API_BASE_URL") if is_docker() else "http://localhost:8000"
API_USERNAME = os.getenv("FIRST_SUPERUSER")  
API_PASSWORD = os.getenv("FIRST_SUPERUSER_PASSWORD") 

# Scraping Configuration
SCRAPE_INTERVAL_HOURS = 0.03

# JobSpy Configuration
JOBSPY_CONFIG = {
    "sites": ["indeed", "linkedin", "glassdoor"],
    "search_term": "",
    "location": "Singapore", 
    # 5 results per site, modify as needed
    "results_wanted": 5,
    "country_indeed": "singapore"
}

# MyCareersFuture Configuration
CAREERSFUTURE_CONFIG = {
    "debug": False
}

# JobStreet Configuration  
JOBSTREET_CONFIG = {
    "debug": True
}

# Logging Configuration
LOG_LEVEL = "INFO"
LOG_DIRECTORY =  "/app/app/scraper/logs" if is_docker() else "app/scraper/logs"
log_file = os.path.join(LOG_DIRECTORY, "scraper_controller.log")

class SingaporeTimeFormatter(logging.Formatter):
    """Custom formatter to display timestamps in Singapore time"""
    def formatTime(self, record, datefmt=None):
        """Format the timestamp in Singapore time"""
        dt = datetime.fromtimestamp(record.created, tz=ZoneInfo("Asia/Singapore"))
        if datefmt:
            return dt.strftime(datefmt)
        return dt.strftime('%Y-%m-%d %H:%M:%S')
singapore_formatter = SingaporeTimeFormatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')

# Configure handlers with custom formatter
file_handler = logging.FileHandler(log_file)
file_handler.setFormatter(singapore_formatter)

stream_handler = logging.StreamHandler()
stream_handler.setFormatter(singapore_formatter)

logging.basicConfig(
    level=logging.INFO,
    handlers=[file_handler, stream_handler]
)
logger = logging.getLogger(__name__)

# Retry Configuration
MAX_RETRIES = 3
RETRY_DELAY_SECONDS = 60

# Timeout Configurations (seconds)
API_TIMEOUT = 300
SCRAPER_TIMEOUT = 1800 
