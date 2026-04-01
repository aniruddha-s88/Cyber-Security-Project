from passlib.context import CryptContext
from jose import JWTError, jwt
from datetime import datetime, timedelta

SECRET_KEY = "supersecretkey"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

# Use argon2 instead of bcrypt - no 72-byte password limit
pwd_context = CryptContext(schemes=["argon2"], deprecated="auto")

# Helper function - no longer needed for argon2, but keep for compatibility
def _truncate_password(password: str, max_bytes: int = 72) -> str:
    """Argon2 has no password length limit, so just return the password as-is"""
    return password

def hash_password(password: str):
    """Hash password with argon2 (no length restrictions)"""
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    """Verify plain password against argon2 hash"""
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)