import os
from dotenv import load_dotenv

from groq import Groq

load_dotenv()

JOB_SUITABILITY_PROMPT = """
You are an expert career counselor and job market analyst. Your task is to analyze a resume/profile and provide a comprehensive job suitability assessment.

Based on the provided resume/profile content, analyze and provide your response STRICTLY in the following JSON format:

{
  "overallScore": 85,
  "strengths": [
    "Strong technical skills in relevant technologies",
    "Good problem-solving abilities",
    "Experience with modern development tools",
    "Adaptable to new technologies",
    "Strong communication skills"
  ],
  "improvementAreas": [
    "Backend development experience could be expanded",
    "Cloud platform knowledge needs improvement",
    "Project management skills could be developed",
    "Data analysis capabilities need strengthening"
  ],
  "recommendedJobTypes": [
    "Frontend Developer",
    "Full Stack Developer (Junior to Mid-level)",
    "UI/UX Developer",
    "React Developer",
    "JavaScript Developer"
  ],
  "skillGaps": [
    "Node.js for backend development",
    "AWS/Azure cloud platforms",
    "Database management (SQL/NoSQL)",
    "DevOps and CI/CD pipelines",
    "Testing frameworks and methodologies"
  ],
  "careerAdvice": [
    "Focus on learning backend technologies to become a full-stack developer",
    "Consider obtaining cloud certifications (AWS/Azure)",
    "Build a portfolio of diverse projects showcasing different skills",
    "Contribute to open-source projects to gain experience",
    "Consider pursuing leadership or project management training"
  ]
}

IMPORTANT: 
- Respond ONLY with valid JSON in the exact format above
- Include 3-6 items in each array
- Make the overallScore a number between 0-100 based on current job market competitiveness
- Ensure all strings are properly escaped for JSON
- Do not include any text before or after the JSON
"""

JOB_SUMMARY_PROMPT = """
You are an expert job market analyst. Create a well-formatted, easy-to-read summary of the job description in paragraph form.

Format your response as follows:
- Start with the job title and company name in a clear opening sentence
- Follow with 2-3 well-structured paragraphs covering key responsibilities, requirements, and important details
- Use natural paragraph breaks for better readability
- Focus on the most important information job seekers need to know
- Keep the tone professional but conversational
- Include salary, work arrangement, and benefits when mentioned
- End with application information if provided

Write in complete sentences and paragraphs - do NOT use bullet points, numbered lists, or section headers. The summary should flow naturally and be pleasant to read while capturing all essential information that would help a job seeker decide if they should apply.
"""

# Initialize Groq client
client = Groq(
    api_key=os.environ.get("GROQ_API_KEY"),
)

def summarize_description(description: str) -> str:
    """
    Summarize a job description to highlight key information for job seekers.
    """
    try:
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": JOB_SUMMARY_PROMPT
                },
                {
                    "role": "user",
                    "content": f"Please summarize this job description:\n\n{description}"
                }
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.3,
            max_tokens=1000
        )
        
        return chat_completion.choices[0].message.content
    
    except Exception as e:
        return f"Error summarizing job description: {str(e)}"

def analyze_job_suitability(profile_content: str) -> str:
    """
    Analyze a resume/profile to provide job suitability recommendations.
    """
    try:
        chat_completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": JOB_SUITABILITY_PROMPT
                },
                {
                    "role": "user",
                    "content": f"Please analyze this resume/profile for job suitability:\n\n{profile_content}"
                }
            ],
            model="llama-3.3-70b-versatile",
            temperature=0.2,
            max_tokens=2000
        )
        
        return chat_completion.choices[0].message.content
    
    except Exception as e:
        return f"Error analyzing profile: {str(e)}"