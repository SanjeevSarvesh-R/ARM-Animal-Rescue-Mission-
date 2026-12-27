"""
Pydantic data schemas for API requests and responses.
"""
from typing import List, Optional
from pydantic import BaseModel, Field

class ChatRequest(BaseModel):
    message: str = Field(..., description="User question or description of pet injury/symptom", min_length=1)
    session_id: Optional[str] = Field(None, description="Optional unique session identifier for conversational continuity")

class SourceCitation(BaseModel):
    title: str = Field(..., description="Source document title")
    page: int = Field(..., description="Verified page number in source document")
    section: Optional[str] = Field(None, description="Topic or section heading")
    species: Optional[str] = Field(None, description="Applicable species (DOG, CAT, BOTH)")

class ChatResponse(BaseModel):
    reply: str = Field(..., description="Grounded first-aid guidance and safety instructions")
    sources: List[SourceCitation] = Field(default_factory=list, description="Verified source citations retrieved from PDF")
    is_emergency: bool = Field(False, description="Flag indicating urgent or life-threatening veterinary situation")
    session_id: str = Field(..., description="Active session ID for follow-up questions")

