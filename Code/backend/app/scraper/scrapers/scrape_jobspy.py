# pip install -U python-jobspy
# https://github.com/speedyapply/JobSpy

import json
import os

import pandas as pd
from jobspy import scrape_jobs

from ..config import LOG_DIRECTORY, logger
from ..utils import (
    categorize_job, 
    standardize_job_description, 
    standardize_job_location, 
    parse_posted_at, 
    standardize_salary, 
    standardize_job_type,
    generate_ai_summary
)

def scrape(
    sites=["indeed", "linkedin", "glassdoor"],
    search_term="",
    location="Singapore",
    results_wanted=10,
    country_indeed="singapore",
    hours_old=None,
    verbose=1,
):
    """
    Scrape jobs from multiple job boards and save them to a JSON file
    with standardized fields.
    """
    prefix = "[JOBSPY]"
    
    logger.info(f"{prefix} Starting JobSpy scraping process")
    logger.info(f"{prefix} Configuration - Sites: {sites}, Search term: '{search_term}', Location: {location}, Results wanted: {results_wanted}")
    try:
        logger.info(f"{prefix} Initiating job scraping from {len(sites)} sites...")
        jobs = scrape_jobs(
            site_name=sites,
            search_term=search_term,
            location=location,
            results_wanted=results_wanted,
            country_indeed=country_indeed,
            hours_old=hours_old,
            verbose=verbose,
        )
        logger.info(f"{prefix} Successfully scraped {len(jobs)} raw jobs from job boards")
    except Exception as e:
        logger.error(f"{prefix} Failed to scrape jobs: {e}")
        return []

    # If want to see the raw data
    # if hasattr(jobs, "to_dict"):
    #     jobs_list = jobs.to_dict(orient="records")
    # else:
    #     jobs_list = jobs  # already a list of dicts

    # if not jobs_list:
    #     logger.info("No jobs scraped")
    # else:    
    #     # Save raw jobs to JSON
    #     json_file = os.path.join(LOG_DIRECTORY, "jobs_jobspy_raw.json")
    #     with open(json_file, "w") as f:
    #         json.dump(jobs_list, f, indent=4, default=str)

    # return jobs_list

    # Map JobSpy fields
    logger.info(f"{prefix} Converting {len(jobs)} jobs to standardized format...")
    jobs_standardized = []
    for idx, (_, row) in enumerate(jobs.iterrows(), 1):
        # Extract all data fields
        job_id = row.get("id", "").split("-")[-1] if row.get("id") else ""
        job_title = row.get("title", "") if pd.notna(row.get("title", "")) else ""
        company_name = row.get("company", "") if pd.notna(row.get("company", "")) else ""
        job_link = row.get("job_url", "") if pd.notna(row.get("job_url", "")) else ""
        job_location = row.get("location", "") if pd.notna(row.get("location", "")) else ""
        job_type = row.get("job_type", "") if pd.notna(row.get("job_type")) else ""
        job_description = row.get("description", "") if pd.notna(row.get("description", "")) else ""
        posted_at = row.get("date_posted", "") if pd.notna(row.get("date_posted", "")) else ""
        platform = row.get("site", "") if pd.notna(row.get("site")) else ""
        
        # Merge the salary fields
        if pd.isna(row.get("min_amount")) and pd.isna(row.get("max_amount")):
            job_salary = ""
        else:
            parts = []
            currency = row.get("currency", "")
            if pd.notna(row.get("min_amount")):
                parts.append(f"{currency}{row['min_amount']}")
            if pd.notna(row.get("max_amount")):
                parts.append(f"{currency}{row['max_amount']}")
            job_salary = " - ".join(parts)
            if pd.notna(row.get("interval")) and row.get("interval") != "":
                job_salary += f" {row['interval']}"
        
        # Construct job dictionary
        job_data = {
            "job_id": job_id,
            "job_title": job_title,
            "company_name": company_name,
            "job_link": job_link,
            "job_location": standardize_job_location(job_location),
            "job_salary": standardize_salary(job_salary),
            "job_category": categorize_job(job_description),
            "job_type": standardize_job_type(job_type),
            "job_description": standardize_job_description(job_description),
            "ai_summary": generate_ai_summary(job_description),
            "posted_at": parse_posted_at(posted_at),
            "platform": platform,
        }
        
        logger.debug(f"{prefix} Processed job {idx}: '{job_data['job_title']}' at '{job_data['company_name']}' from {job_data['platform']}")
        jobs_standardized.append(job_data)

    if not jobs_standardized:
        logger.warning(f"{prefix} No jobs collected after standardization")
        return []
    else:    
        logger.info(f"{prefix} Successfully standardized {len(jobs_standardized)} jobs")
        try:
            json_file = os.path.join(LOG_DIRECTORY, "jobs_jobspy.json")
            with open(json_file, "w") as f:
                json.dump(jobs_standardized, f, indent=4, default=str)
            logger.info(f"{prefix} Successfully saved {len(jobs_standardized)} jobs to backup file: {json_file}")
        except Exception as e:
            logger.error(f"{prefix} Failed to save backup file: {e}")

    logger.info(f"{prefix} JobSpy scraping process completed successfully with {len(jobs_standardized)} total jobs")
    return jobs_standardized

if __name__ == "__main__":
    logger.info("[JOBSPY] Starting JobSpy scraper in standalone mode")
    scrape()
