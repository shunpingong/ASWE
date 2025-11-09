import json
import os
from datetime import datetime
from urllib.parse import urlparse, parse_qs
from typing import List, Dict, Any

from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.wait import WebDriverWait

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

def scrape(debug: bool = False) -> List[Dict[str, Any]]:
    """Scrape JobStreet for job listings."""    
    prefix = "[JOBSTREET]"
    
    # Initialize driver with better error handling
    driver = None
    try:
        logger.info(f"{prefix} Initializing Chrome driver...")
        driver = get_selenium_driver(headless=False)
        logger.info(f"{prefix} Chrome driver initialized successfully")
    except Exception as e:
        logger.error(f"{prefix} Failed to initialize Chrome driver: {e}")
        return []

    all_jobs: List[Dict[str, Any]] = []
    
    job_categories = {
        "Technology": "https://sg.jobstreet.com/jobs-in-information-communication-technology",
        # "Engineering": "https://sg.jobstreet.com/jobs-in-engineering",
        # "Accounting": "https://sg.jobstreet.com/jobs-in-accounting",
        # "Banking": "https://sg.jobstreet.com/jobs-in-banking-financial-services",
        # "Sales": "https://sg.jobstreet.com/jobs-in-sales",
        # "HR": "https://sg.jobstreet.com/jobs-in-human-resources-recruitment"
    }

    try:
        logger.info(f"{prefix} Starting scraping process for {len(job_categories)} job categories")
        for job_category, redirect_link in job_categories.items():
            logger.info(f"{prefix} Navigating to category: {job_category} -> {redirect_link}")
            
            # Add timeout and better error handling for page load
            try:
                driver.get(redirect_link)
                WebDriverWait(driver, 5).until(
                    lambda driver: driver.execute_script("return document.readyState") == "complete"
                )
                # driver.save_screenshot(LOG_DIRECTORY + "/" + "ss.png")
                # logger.info(f"{prefix} Page loaded successfully and screenshot saved for {job_category}")
            except Exception as e:
                logger.error(f"{prefix} Failed to load page {redirect_link}: {e}")
                continue
            
            try:
                elements = WebDriverWait(driver, 5).until(
                    EC.presence_of_all_elements_located((By.CSS_SELECTOR, 'article[data-card-type="JobCard"]'))
                )
                logger.info(f"{prefix} Found {len(elements)} job cards in {job_category} category")
            except Exception as e:
                # driver.save_screenshot(LOG_DIRECTORY + "/" + "ss.png")
                logger.error(f"{prefix} No job cards found for category {job_category}: {e}")
                continue
            
            logger.info(f"{prefix} Processing first {min(5, len(elements))} job cards from {job_category}")
            for idx, element in enumerate(elements[:5], 1):
                try:
                    logger.debug(f"{prefix} Processing job card {idx}/5 in category {job_category}...")
                    # Scroll to element before clicking
                    driver.execute_script("arguments[0].scrollIntoView(true);", element)
                    WebDriverWait(driver, 3).until(EC.element_to_be_clickable(element))
                    element.click()
                    
                    # Wait for page to load with better timeout handling
                    try:
                        WebDriverWait(driver, 5).until(
                            EC.presence_of_element_located((By.CSS_SELECTOR, '[data-automation="jobDetailsPage"]'))
                        )
                        logger.debug(f"{prefix} Job details page loaded for job {idx}")
                    except Exception:
                        logger.error(f"{prefix} Job details page took too long to load for job {idx}, skipping...")
                        # driver.save_screenshot(LOG_DIRECTORY + "/" + "ss1.png")
                        continue
                    
                    # Extract all data fields first
                    # Job ID from URL
                    url = driver.current_url
                    job_id = parse_qs(urlparse(url).query).get("jobId", [None])[0]
                    job_id = job_id or ""
                    logger.debug(f"{prefix} Extracted job ID: {job_id} from URL: {url}")
                    
                    # Extract job title
                    try:
                        job_title = element.find_element(By.CSS_SELECTOR, '[data-automation="jobTitle"]').text.strip()
                        logger.debug(f"{prefix} Extracted job title: {job_title}")
                    except:
                        job_title = ""
                        logger.warning(f"{prefix} Failed to extract job title for job {idx}")
                    
                    # Extract company name
                    try:
                        company_name = element.find_element(By.CSS_SELECTOR, '[data-automation="jobCompany"]').text.strip()
                        logger.debug(f"{prefix} Extracted company name: {company_name}")
                    except:
                        company_name = ""
                        logger.warning(f"{prefix} Failed to extract company name for job {idx}")
                    
                    # Extract job location
                    try:
                        location_elems = element.find_elements(By.CSS_SELECTOR, '[data-automation="jobCardLocation"]')
                        locations = [loc.text.strip() for loc in location_elems if loc.text.strip()]
                        job_location = ", ".join(locations) if locations else "Singapore"
                        logger.debug(f"{prefix} Extracted job location: {job_location}")
                    except:
                        job_location = ""
                        logger.warning(f"{prefix} Failed to extract job location for job {idx}, defaulting to Singapore")
                    
                    # Get job details from the detail page
                    try:
                        job_detail = driver.find_element(By.CSS_SELECTOR, '[data-automation="jobDetailsPage"]')
                        logger.debug(f"{prefix} Extracting job details from details page for job {idx}")
                        try:
                            job_type = job_detail.find_element(By.CSS_SELECTOR, '[data-automation="job-detail-work-type"]').text.strip()
                            logger.debug(f"{prefix} Extracted job type: {job_type}")
                        except:
                            job_type = ""
                            logger.warning(f"{prefix} Failed to extract job type for job {idx}, defaulting to Full time")
                        
                        try:
                            job_description = job_detail.find_element(By.TAG_NAME, 'section').text.strip()[:5000]
                            logger.debug(f"{prefix} Extracted job description ({len(job_description)} chars)")
                        except:
                            job_description = ""
                            logger.warning(f"{prefix} Failed to extract job description for job {idx}")
                        
                        try:
                            job_salary = job_detail.find_element(By.CSS_SELECTOR, '[data-automation="job-detail-salary"]').text.strip()
                            logger.debug(f"{prefix} Extracted job salary: {job_salary}")
                        except:
                            job_salary = ""
                            logger.warning(f"{prefix} Failed to extract job salary for job {idx}")
                            
                    except Exception as e:
                        logger.error(f"{prefix} Error extracting job details for job {idx}: {e}")
                    
                    try:
                        posted_at = element.find_element(By.CSS_SELECTOR, '[data-automation="jobListingDate"]').text.strip()
                        logger.debug(f"{prefix} Extracted posted date text: {posted_at}")
                    except:
                        posted_at = ""
                        logger.warning(f"{prefix} Failed to extract posted date for job {idx}")

                    # Construct job dictionary with standardized fields
                    job_data = {
                        "job_id": job_id,
                        "job_title": job_title,
                        "company_name": company_name,
                        "job_link": url,
                        "job_location": standardize_job_location(job_location),
                        "job_salary": standardize_salary(job_salary),
                        "job_category": categorize_job(job_description) if job_category == "ALL" else job_category,
                        "job_type": standardize_job_type(job_type, job_description),
                        "job_description": standardize_job_description(job_description),
                        "ai_summary": generate_ai_summary(job_description),
                        "posted_at": standardize_posted_at(posted_at) if posted_at else datetime.now().date().isoformat(),
                        "platform": "Jobstreet",
                    }

                    all_jobs.append(job_data)
                    logger.info(f"{prefix} Successfully added job {idx}: '{job_data['job_title']}' at '{job_data['company_name']}' (ID: {job_data['job_id']})")
                        
                except Exception as e:
                    logger.error(f"{prefix} Error processing job element {idx} in category {job_category}: {e}")
                    continue
        
        logger.info(f"{prefix} Scraping completed successfully. Total jobs collected: {len(all_jobs)}")
        if all_jobs:
            try:
                json_file = os.path.join(LOG_DIRECTORY, "jobs_jobstreet.json")
                with open(json_file, "w") as file:
                    json.dump(all_jobs, file, indent=4, default=str)
                logger.info(f"{prefix} Successfully saved {len(all_jobs)} jobs to backup file: {json_file}")
            except Exception as e:
                logger.error(f"{prefix} Failed to save backup file: {e}")
        else:
            logger.warning(f"{prefix} No jobs collected, skipping backup file creation")

        return all_jobs
    
    except Exception as e:
        logger.error(f"{prefix} Critical error during scraping process: {e}")
        return all_jobs
    finally:
        if driver:
            try:
                logger.info(f"{prefix} Closing Chrome driver...")
                driver.quit()
                logger.info(f"{prefix} Chrome driver closed successfully")
            except Exception as e:
                logger.error(f"{prefix} Failed to close Chrome driver: {e}")

if __name__ == "__main__":
    jobs = scrape(debug=True)
