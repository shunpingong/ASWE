import requests
import asyncio
from datetime import datetime
from typing import List, Dict, Any

# Import scrapers
from app.scraper.scrapers.scrape_jobspy import scrape as scrape_jobspy
from app.scraper.scrapers.scrape_careersfuture import scrape as scrape_careersfuture
from app.scraper.scrapers.scrape_jobstreet import scrape as scrape_jobstreet
from app.scraper.config import (
    API_BASE_URL, API_USERNAME, API_PASSWORD, 
    JOBSPY_CONFIG, JOBSTREET_CONFIG, CAREERSFUTURE_CONFIG,
    SCRAPE_INTERVAL_HOURS, API_TIMEOUT, RETRY_DELAY_SECONDS, logger
)

class ScrapeController:
    def __init__(self, 
                 api_base_url: str = API_BASE_URL,
                 username: str = API_USERNAME,
                 password: str = API_PASSWORD,
                 interval_hours: int = SCRAPE_INTERVAL_HOURS):
        """
        Initialize the scrape controller.
        
        Args:
            api_base_url: Base URL for your FastAPI backend
            username: Username for API authentication
            password: Password for API authentication
            interval_hours: How often to run scrapers (in hours)
        """
        self.api_base_url = api_base_url
        self.login_url = f"{api_base_url}/api/v1/login/access-token" 
        self.bulk_insert_url = f"{api_base_url}/api/v1/jobs/bulk"
        self.username = username
        self.password = password
        self.access_token = None
        self.token_expires_at = None
        self.interval_hours = interval_hours
        self.interval_seconds = interval_hours * 3600
        self.running = False
        
    def get_auth_token(self, scraper_name: str = None) -> str:
        """
        Get authentication token from your API.
        """
        try:
            # Check if we have a valid token
            if self.access_token and self.token_expires_at:
                if datetime.now().timestamp() < self.token_expires_at:
                    return self.access_token
            
            # Get new token
            prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
            logger.info(f"{prefix}Getting new authentication token...")
            
            # Prepare login data (adjust format based on your API)
            login_data = {
                "username": self.username,
                "password": self.password
            }
            
            # Make login request
            response = requests.post(
                self.login_url,
                data=login_data, 
                headers={"Content-Type": "application/x-www-form-urlencoded"},
                timeout=API_TIMEOUT
            )
            
            if response.status_code == 200:
                token_data = response.json()
                self.access_token = token_data.get("access_token")
                
                # Calculate token expiry (assuming 'expires_in' in seconds)
                expires_in = token_data.get("expires_in", 3600)  
                self.token_expires_at = datetime.now().timestamp() + expires_in - 60  
                
                prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
                logger.info(f"{prefix}Successfully obtained authentication token")
                return self.access_token
            else:
                logger.error(f"Login failed: {response.status_code} - {response.text}")
                return None
                
        except Exception as e:
            logger.error(f"Error getting auth token: {e}")
            return None

    def get_auth_headers(self, scraper_name: str = None) -> Dict[str, str]:
        """
        Get headers with authentication token.
        """
        token = self.get_auth_token(scraper_name)
        if token:
            return {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
        return {"Content-Type": "application/json"}

    def bulk_insert_jobs(self, jobs: List[Dict[str, Any]], scraper_name: str = None) -> Dict[str, Any]:
        """
        Send jobs to your bulk insert API endpoint with authentication.
        """
        if not jobs:
            prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
            logger.warning(f"{prefix}No jobs to insert")
            return {"error": "No jobs provided"}
        
        try:
            prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
            logger.info(f"{prefix}Sending {len(jobs)} jobs to bulk insert API...")
            
            # Get authentication headers
            headers = self.get_auth_headers(scraper_name)
            
            # Prepare payload
            payload = {"jobs": jobs}
            
            # Make request with authentication
            response = requests.post(
                self.bulk_insert_url,
                json=payload,
                headers=headers,
                timeout=API_TIMEOUT
            )
            
            if response.status_code == 200:
                result = response.json()
                prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
                logger.info(f"{prefix}Bulk insert successful: {result}")
                return result
            else:
                prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
                logger.error(f"{prefix}API request failed: {response.status_code} {response.reason} for url: {self.bulk_insert_url}")
                logger.error(f"{prefix}Response status: {response.status_code}")
                logger.error(f"{prefix}Response text: {response.text}")
                return {"error": f"{response.status_code} {response.reason} for url: {self.bulk_insert_url}"}
                
        except requests.exceptions.RequestException as e:
            prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
            logger.error(f"{prefix}Network error during bulk insert: {e}")
            return {"error": f"Network error: {e}"}
        except Exception as e:
            prefix = f"[{scraper_name.upper()}] " if scraper_name else ""
            logger.error(f"{prefix}Unexpected error during bulk insert: {e}")
            return {"error": f"Unexpected error: {e}"}

    def run_all_scrapers(self) -> Dict[str, Any]:
        """
        Run all scrapers and insert their data immediately after each scraper finishes.
        """
        logger.info("=" * 60)
        logger.info(f"Starting scraping cycle")
        logger.info("=" * 60)
        
        scraper_results = {}
        insert_results = {}

        # # Run JobSpy scraper
        try:
            logger.info("[JOBSPY] Starting scraping process...")
            jobspy_jobs = scrape_jobspy(**JOBSPY_CONFIG)
            scraper_results["jobspy"] = len(jobspy_jobs)
            logger.info(f"[JOBSPY] Found {len(jobspy_jobs)} jobs")
            if jobspy_jobs:
                insert_results["jobspy"] = self.bulk_insert_jobs(jobspy_jobs, "jobspy")
            else:
                logger.warning("[JOBSPY] No jobs found")
        except Exception as e:
            logger.error(f"[JOBSPY] Scraper failed: {e}")
            scraper_results["jobspy"] = 0
            insert_results["jobspy"] = {"error": str(e)}
        
        # Run MyCareersFuture scraper
        try:
            logger.info("[CAREERSFUTURE] Starting scraping process...")
            careers_jobs = scrape_careersfuture(**CAREERSFUTURE_CONFIG)
            scraper_results["careersfuture"] = len(careers_jobs)
            logger.info(f"[CAREERSFUTURE] Found {len(careers_jobs)} jobs")
            if careers_jobs:
                insert_results["careersfuture"] = self.bulk_insert_jobs(careers_jobs, "careersfuture")
            else:
                logger.warning("[CAREERSFUTURE] No jobs found")
        except Exception as e:
            logger.error(f"[CAREERSFUTURE] Scraper failed: {e}")
            scraper_results["careersfuture"] = 0
            insert_results["careersfuture"] = {"error": str(e)}
        
        # Run JobStreet scraper
        try:
            logger.info("[JOBSTREET] Starting scraping process...")
            jobstreet_jobs = scrape_jobstreet(**JOBSTREET_CONFIG)
            scraper_results["jobstreet"] = len(jobstreet_jobs)
            logger.info(f"[JOBSTREET] Found {len(jobstreet_jobs)} jobs")
            if jobstreet_jobs:
                insert_results["jobstreet"] = self.bulk_insert_jobs(jobstreet_jobs, "jobstreet")
            else:
                logger.warning("[JOBSTREET] No jobs found")
        except Exception as e:
            logger.error(f"[JOBSTREET] Scraper failed: {e}")
            scraper_results["jobstreet"] = 0
            insert_results["jobstreet"] = {"error": str(e)}
        
        total_scraped = sum(scraper_results.values())
        
        # Prepare summary
        summary = {
            "timestamp": datetime.now().isoformat(),
            "scraper_results": scraper_results,
            "total_scraped": total_scraped,
            "insert_results": insert_results
        }
        
        logger.info(f"Scraping cycle completed. Summary: {summary}")
        return summary

    async def start_scheduler(self):
        """Start the automated scraping scheduler."""
        self.running = True
        logger.info(f"Starting scraper scheduler. Will run every {self.interval_hours} hours.")
        
        while self.running:
            try:
                # Run scrapers
                result = self.run_all_scrapers()
                
                if self.running:  # Check if we should continue
                    logger.info(f"Next run in {self.interval_hours} hours")
                    await asyncio.sleep(self.interval_seconds)
                    
            except Exception as e:
                logger.error(f"Error in scheduler: {e}")
                if self.running:
                    logger.info(f"Retrying in {RETRY_DELAY_SECONDS} seconds...")
                    await asyncio.sleep(RETRY_DELAY_SECONDS)

    def stop_scheduler(self):
        """Stop the automated scraping scheduler."""
        self.running = False
        logger.info("Scraper scheduler stopped")

    def run_once(self):
        """Run the scrapers once (for testing)."""
        return self.run_all_scrapers()


# Example usage and main function
async def main():
    """Main function to run the scrape controller."""
    controller = ScrapeController()
    # Start the scheduler
    await controller.start_scheduler()


if __name__ == "__main__":
    # For one-time run (testing)
    # controller = ScrapeController()
    # result = controller.run_once()
    # print(f"One-time scraping result: {result}")
    
    # For continuous running (uncomment below)
    asyncio.run(main())
