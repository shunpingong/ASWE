from selenium import webdriver
from datetime import datetime, timedelta
import os
import re
import pandas as pd

from dotenv import load_dotenv

load_dotenv()

selenium_hub_url = os.getenv('SELENIUM_HUB_URL', 'http://localhost:4444/wd/hub')

JOB_TYPES_MAPPING = {
    "fulltime": "Full time",
    "full time": "Full time",
    "parttime": "Part time",
    "part time": "Part time",
    "contract": "Contract",
    "internship": "Internship"
}

JOB_CATEGORIES_MAPPING = {
    "Technology": ["software", "developer", "engineer", "network", "it ", "cybersecurity", "system", "database", "cloud", "ai", "ml", "data"],
    "Engineering": ["mechanical", "electrical", "civil", "manufacturing", "construction", "design", "automation", "hardware"],
    "Accounting": ["accounting", "audit", "tax", "finance report", "bookkeeping", "financial statements"],
    "Banking": ["bank", "investment", "trading", "portfolio", "asset management", "loans", "credit risk"],
    "Sales": ["sales", "business development", "account manager", "client acquisition", "revenue", "targets", "leads"],
    "HR": ["human resources", "recruitment", "talent", "payroll", "employee relations", "hr policies", "training"]
}

def get_selenium_driver(headless: bool = True):
    """
    Create and return a Selenium WebDriver instance using remote Chrome.
    
    Args:
        headless: Run Chrome in headless mode (default: True)
        
    Returns:
        webdriver.Remote: Configured Chrome WebDriver instance
        
    Raises:
        Exception: If unable to connect to Selenium Hub
    """
    options = webdriver.ChromeOptions()
    
    # SSL and certificate options
    options.add_argument('--ignore-ssl-errors=yes')
    options.add_argument('--ignore-certificate-errors')
    options.add_argument('--ignore-certificate-errors-spki-list')
    options.add_argument('--ignore-ssl-errors')
    
    # Stability and performance options
    options.add_argument('--no-sandbox')
    options.add_argument('--disable-dev-shm-usage')
    options.add_argument('--disable-gpu')
    options.add_argument('--disable-extensions')
    options.add_argument('--disable-plugins')
    options.add_argument('--disable-javascript')
    
    if headless:
        options.add_argument('--headless=new')
    options.add_argument('--user-agent=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36')
    
    try:
        driver = webdriver.Remote(
            command_executor=selenium_hub_url,
            options=options
        )
        driver.set_window_size(1366, 768)
        driver.maximize_window()
        driver.implicitly_wait(10)
        driver.set_page_load_timeout(30)
        return driver
    except Exception as e:
        raise Exception(f"Failed to create Selenium driver: {str(e)}. Make sure Selenium Hub is running at {selenium_hub_url}")

def categorize_job(description: str) -> str:
    """
    Categorize a job description into one of the predefined job categories.
    Returns the category name, or 'Not stated' if no match is found.
    """
    if not description:
        return "Not stated"

    desc_lower = description.lower()
    scores = {cat: 0 for cat in JOB_CATEGORIES_MAPPING}
    for category, keywords in JOB_CATEGORIES_MAPPING.items():
        for kw in keywords:
            if re.search(rf"\b{re.escape(kw)}\b", desc_lower):
                scores[category] += 1

    best_category, best_score = max(scores.items(), key=lambda x: x[1])
    if best_score == 0:
        return "Not stated"
    return best_category

def standardize_salary(salary: str) -> str:
    """
    Standardize salary strings into a consistent format.
    Examples:
        "$4,000 – $6,000 per month" → "SGD 4000 - 6000 /month"
    """
    if not salary:
        return "Not stated"

    salary = re.sub(r"[–—−]", "-", salary)
    salary = salary.replace(",", "").strip()
    match = re.findall(r"(\d+(?:\.\d+)?)", salary)
    currency_match = re.search(r"(\$|SGD|USD|EUR|RM)", salary, re.IGNORECASE)
    if match:
        if len(match) == 1:
            amount_str = match[0]
            range_str = f"{amount_str}"
        else:
            range_str = f"{match[0]} - {match[1]}"
    else:
        return "Not stated"

    currency = "SGD"
    if currency_match:
        c = currency_match.group(1).upper()
        if c == "$":
            currency = "SGD"
        else:
            currency = c

    if "year" in salary.lower():
        period = "/year"
    elif "hour" in salary.lower():
        period = "/hour"
    else:
        period = "/month"

    return f"{currency} {range_str} {period}"

def standardize_job_description(description: str) -> str:
    """
    Clean and standardize job descriptions into readable paragraphs.
    Handles edge cases like markdown, headers, bullets, salary/job-type lines,
    and excessive escape/backslashes.
    """
    if not description or description.strip().lower() in {"not stated", "na"}:
        return "Not stated"

    description = re.sub(r"\*{1,3}(.*?)\*{1,3}", r"\1", description)  
    description = re.sub(r"#{2,}\s*", "", description)
    description = re.sub(r"=+\s*$", "", description, flags=re.MULTILINE) 
    description = re.sub(r"[\u2022\u00B7\-•·▪►\*]+", "\n", description)
    description = re.sub(
        r"(Job Types?:.*|Pay:.*|Benefits?:.*|Schedule:.*|Supplemental Pay:.*|Work Location:.*|Date Posted.*)",
        "",
        description,
        flags=re.IGNORECASE,
    )
    description = description.replace("\\", "")
    description = re.sub(r"\n\s*\n+", "\n\n", description)
    description = re.sub(r"\s+", " ", description)
    description = description.replace("\n ", "\n").replace(" \n", "\n")

    # Split into paragraphs
    paragraphs = [p.strip() for p in description.split("\n") if p.strip()]
    cleaned_text = "\n\n".join(paragraphs)

    return cleaned_text.strip()

def standardize_job_location(location: str) -> str:
    """
    Standardize job location strings by removing excessive commas, 
    normalizing whitespace, and handling SG/Singapore variations.
    """
    if not location or not isinstance(location, str):
        return "Not stated"

    # Remove excessive commas and extra spaces
    cleaned = re.sub(r"\s*,\s*", ", ", location)
    cleaned = re.sub(r",\s*,+", ", ", cleaned)
    cleaned = re.sub(r"\s+", " ", cleaned).strip()
    
    sg_variants = ["SG", "SINGAPORE", "Singapore, Singapore"]
    if cleaned in sg_variants or cleaned.lower().strip() in ["sg", "singapore"]:
        return "Singapore"

    cleaned = re.sub(r"\s*,\s*$", "", cleaned)
    return cleaned

def standardize_posted_at(date_text: str) -> str:
    """Parse job listing date from text and return ISO date string."""
    if not date_text:
        return datetime.now().date().isoformat()
        
    date_text = date_text.strip()
    
    if date_text.endswith(" ago"):
        time_part = date_text[:-4].strip()
        if time_part.endswith("h"):
            hours = int(time_part[:-1])
            dt = datetime.now() - timedelta(hours=hours)
            return dt.date().isoformat()
        elif time_part.endswith("d"):
            days = int(time_part[:-1])
            dt = datetime.now() - timedelta(days=days)
            return dt.date().isoformat()
    
        return datetime.now().date().isoformat()

    elif date_text.lower().startswith("posted"):
        try:
            date_part = date_text.replace("Posted", "").strip()
            dt = datetime.strptime(date_part, "%d %b %Y")
            return dt.date().isoformat()
        except:
            pass
        return datetime.now().date().isoformat()
    
    return datetime.now().date().isoformat()

def parse_posted_at(x):
    """Parse job listing date from text for Jobspy scraper"""
    if pd.isna(x) or x == "":
        return datetime.now().date().isoformat()
    if isinstance(x, str):
        try:
            dt = pd.to_datetime(x)
            return dt.date().isoformat()
        except:
            return datetime.now().date().isoformat()
    return str(x)
    
def standardize_job_type(job_type: str, description: str = "") -> str:
    """
    Standardize job type based on known mappings or job description hints.
    
    Args:
        job_type (str): Raw job type scraped.
        description (str): Job description text (optional, for fallback).
    
    Returns:
        str: Standardized job type ("Full time", "Part time", "Contract", "Internship", "Not stated").
    """
    if job_type:
        jt = job_type.strip().lower()
        if jt in JOB_TYPES_MAPPING:
            return JOB_TYPES_MAPPING[jt]
    
    if description:
        desc = description.lower()
        for key, value in JOB_TYPES_MAPPING.items():
            if re.search(rf"\b{re.escape(key)}\b", desc):
                return value
    
    return "Not stated"

def generate_ai_summary(description: str) -> str:
    return ""