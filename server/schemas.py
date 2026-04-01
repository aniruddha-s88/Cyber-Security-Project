from pydantic import BaseModel
from datetime import datetime

class UserCreate(BaseModel):
    username: str
    email: str
    password: str
    role: str = "user"  # Default to 'user', can be 'admin' for student projects

class UserLogin(BaseModel):
    username: str
    password: str

class ThreatResponse(BaseModel):
    id: int
    ip_address: str
    attack_type: str
    severity: str
    risk_score: int
    timestamp: datetime

    class Config:
        orm_mode = True