import io
import pdfplumber
from docx import Document

from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.engine.cursor import CursorResult
from fastapi import APIRouter, HTTPException, Response, UploadFile, File, Form
from app.api.deps import CurrentUser, SessionDep

from app.models import Resume
from app.ai import  analyze_job_suitability

import logging
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/resume",tags=["resume"])

@router.get("/")
def get_resume(*,session:SessionDep, current_user: CurrentUser):
    resume = session.get(Resume, current_user.user_id)
    if resume == None:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume

@router.post("/")
def create_resume(body: dict[str, str],  current_user: CurrentUser, session:SessionDep, response:Response ):
    statement = insert(Resume).values(user_id = current_user.user_id, resume_fields = body)
    statement = statement.on_conflict_do_update(index_elements= ["user_id"],set_= dict(resume_fields = body));
    print(statement)
    result:CursorResult = session.exec(statement)
    session.commit()
    response.status_code = 201
    return current_user.user_id

@router.post("/analyze-suitability")
async def analyze_profile_suitability(
    current_user: CurrentUser,
    file: UploadFile = File(None),
    profile_content: str = Form("")
):
    """
    Analyze a resume/profile to provide job suitability recommendations.
    Accepts either a file upload or text input.
    """
    extracted_text = profile_content.strip()

    # If a file is uploaded, extract text based on file type
    if file:
        if file.content_type == "application/pdf":
            try:
                pdf_bytes = await file.read()
                with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
                    extracted_text = "\n".join(page.extract_text() or "" for page in pdf.pages)
                    logger.info("Extracted PDF text: %s", extracted_text)
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to extract PDF text: {str(e)}")
        elif file.content_type in ["application/vnd.openxmlformats-officedocument.wordprocessingml.document", "application/msword"]:
            try:
                doc_bytes = await file.read()
                doc = Document(io.BytesIO(doc_bytes))
                extracted_text = "\n".join([para.text for para in doc.paragraphs])
                logger.info("Extracted text: %s", extracted_text)
            except Exception as e:
                raise HTTPException(status_code=400, detail=f"Failed to extract DOCX text: {str(e)}")
        elif file.content_type.startswith("text/"):
            extracted_text = (await file.read()).decode("utf-8")
            logger.info("Extracted new text: %s", extracted_text)

        else:
            raise HTTPException(status_code=400, detail="Unsupported file type for analysis.")

    if not extracted_text:
        raise HTTPException(status_code=400, detail="No profile content provided for analysis.")

    try:
        analysis = analyze_job_suitability(extracted_text)
        logger.info(f"Analaysis: {analysis}")
        return {"analysis": analysis}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to analyze profile: {str(e)}")