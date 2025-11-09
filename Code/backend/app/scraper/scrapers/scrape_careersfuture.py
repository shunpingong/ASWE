import json
import os
import random
import time
from datetime import datetime

from selenium.webdriver.common.by import By

from ..config import LOG_DIRECTORY, logger
from ..utils import (
    get_selenium_driver, 
    categorize_job, 
    standardize_job_description, 
    standardize_job_location, 
    standardize_posted_at, 
    standardize_salary, 
    standardize_job_type,
    generate_ai_summary
)

def scrape(debug: bool = False) -> list[dict]:
    """Scrape MyCareersFuture jobs with categories and consistent fields."""
    prefix = "[CAREERSFUTURE]"
    driver = None
    try:
        logger.info(f"{prefix} Initializing Chrome driver...")
        driver = get_selenium_driver(headless=False)
        logger.info(f"{prefix} Chrome driver initialized successfully")
    except Exception as e:
        logger.error(f"{prefix} Failed to initialize Chrome driver: {e}")
        return []

    all_jobs = []

    # Define categories to loop through
    job_categories = {
        "Technology": "https://www.mycareersfuture.gov.sg/job/information-technology?sortBy=relevancy&page=0",
        # "Engineering": "https://www.mycareersfuture.gov.sg/job/engineering?sortBy=relevancy&page=0",
        # "Accounting": "https://www.mycareersfuture.gov.sg/job/accounting?sortBy=relevancy&page=0",
        # "Banking": "https://www.mycareersfuture.gov.sg/job/banking-finance?sortBy=relevancy&page=0",
        # "Sales": "https://www.mycareersfuture.gov.sg/job/sales?sortBy=relevancy&page=0",
        # "HR": "https://www.mycareersfuture.gov.sg/job/human-resources?sortBy=relevancy&page=0"
    }
    try:
        logger.info(f"{prefix} Starting scraping process for {len(job_categories)} job categories")
        for job_category, redirect_link in job_categories.items():
            logger.info(f"{prefix} Navigating to category: {job_category} -> {redirect_link}")
            driver.get(redirect_link)
            time.sleep(random.uniform(1, 2))  # Wait for page load

            # driver.save_screenshot(LOG_DIRECTORY + "/" + "ss.png")
            # logger.info(f"{prefix} Page loaded successfully and screenshot saved for category: {job_category}")

            jobs = driver.find_elements(By.CSS_SELECTOR, "[id^='job-card']")
            logger.info(f"{prefix} Found {len(jobs)} job cards in {job_category} category")

            # Limit to first job for testing
            logger.info(f"{prefix} Processing first {min(1, len(jobs))} job(s) from {job_category}")
            job_links = [
                job.find_element(By.CSS_SELECTOR, '[data-testid="job-card-link"]').get_attribute("href")
                for job in jobs[:3]
            ]
            logger.info(f"{prefix} Extracted {len(job_links)} job links for category {job_category}")

            for idx, link in enumerate(job_links, 1):
                logger.info(f"{prefix} Processing job {idx}/{len(job_links)}: {link}")
                driver.get(link)
                time.sleep(3)

                try:
                    job_id = driver.find_element(By.CSS_SELECTOR, '[data-testid="job-details-info-job-post-id"]').text.strip()
                    job_title = driver.find_element(By.CSS_SELECTOR, '[data-testid="job-details-info-job-title"]').text.strip()
                    company_name = driver.find_element(By.CSS_SELECTOR, '[data-testid="company-hire-info"]').text.strip()
                    job_description = driver.find_element(By.CSS_SELECTOR, '[data-testid="description-content"]').text.strip()
                    logger.info(f"{prefix} Successfully extracted basic job details for '{job_title}' at '{company_name}' (ID: {job_id})")
                except Exception as e:
                    logger.error(f"{prefix} Failed to extract basic job info for job {idx}: {e}")
                    continue

                try:
                    job_location = driver.find_element(By.CSS_SELECTOR, '[data-testid="job-details-info-location-map"]').text.strip()
                    logger.debug(f"{prefix} Extracted job location: {job_location}")
                except:
                    job_location = ""
                    logger.warning(f"{prefix} Failed to extract job location for job {idx}, defaulting to Singapore")

                try:
                    job_salary = driver.find_element(By.CSS_SELECTOR, '[data-testid="salary-range"]').text.replace("to", "-").strip()
                    logger.debug(f"{prefix} Extracted job salary: {job_salary}")
                except:
                    job_salary = ""
                    logger.warning(f"{prefix} Failed to extract job salary for job {idx}")
                
                try:
                    job_type = driver.find_element(By.CSS_SELECTOR, '[data-testid="job-details-info-employment-type"]').text.strip()
                    logger.debug(f"{prefix} Extracted job type: {job_type}")
                except:
                    job_type = ""
                    logger.warning(f"{prefix} Failed to extract job type for job {idx}")

                try:
                    posted_at = driver.find_element(By.CSS_SELECTOR, '[data-testid="job-details-info-last-posted-date"]').text.strip()
                    logger.debug(f"{prefix} Extracted posted date: {posted_at}")
                except:
                    posted_at = datetime.now().date().isoformat()
                    logger.warning(f"{prefix} Failed to extract posted date for job {idx}, using current date")

                # Construct job dictionary
                job_data = {
                    "job_id": job_id.split("-")[-1],
                    "job_title": job_title,
                    "company_name": company_name,
                    "job_link": link,
                    "job_location": standardize_job_location(job_location),
                    "job_salary": standardize_salary(job_salary),
                    "job_category": categorize_job(job_description) if job_category == "ALL" else job_category,
                    "job_type": standardize_job_type(job_type, job_description),
                    "job_description": standardize_job_description(job_description),
                    "ai_summary": generate_ai_summary(job_description),
                    "posted_at": standardize_posted_at(posted_at),
                    "platform": "MyCareersFuture"
                }

                all_jobs.append(job_data)
                logger.info(f"{prefix} Successfully added job {idx}: '{job_data['job_title']}' at '{job_data['company_name']}' (ID: {job_data['job_id']})")

    except Exception as e:
        logger.error(f"{prefix} Critical error during scraping process: {e}")
    finally:
        if driver:
            try:
                logger.info(f"{prefix} Closing Chrome driver...")
                driver.quit()
                logger.info(f"{prefix} Chrome driver closed successfully")
            except Exception as e:
                logger.error(f"{prefix} Failed to close Chrome driver: {e}")

    if not all_jobs:
        logger.warning(f"{prefix} No jobs collected during scraping process")
        return []
    else:
        logger.info(f"{prefix} Scraping completed successfully. Total jobs collected: {len(all_jobs)}")
        try:
            json_file = os.path.join(LOG_DIRECTORY, "jobs_careersfuture.json")
            with open(json_file, "w") as file:
                json.dump(all_jobs, file, indent=4, default=str)
            logger.info(f"{prefix} Successfully saved {len(all_jobs)} jobs to backup file: {json_file}")
        except Exception as e:
            logger.error(f"{prefix} Failed to save backup file: {e}")

    return all_jobs

if __name__ == "__main__":
    scrape(debug=True)
