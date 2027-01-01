from pydantic import BaseModel, Field, ConfigDict
from typing import Optional

class ProjectCreate(BaseModel):
    name: str = Field(min_length=2, max_length=180)
    client_name: str = Field(default="Unassigned", max_length=180)
    category: str = "Other"
    original_request: str = Field(min_length=10)
    deadline: Optional[str] = None
    budget_inr: Optional[float] = Field(default=None, ge=0)

class ProjectOut(BaseModel):
    id: int
    name: str
    client_name: str
    category: str
    original_request: str
    deadline: Optional[str]
    budget_inr: Optional[float]
    status: str
    model_config = ConfigDict(from_attributes=True)

class EnquiryCreate(BaseModel):
    name: str = Field(min_length=2)
    email: str
    company: Optional[str] = None
    project_title: str
    description: str = Field(min_length=10)
