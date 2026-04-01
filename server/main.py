from fastapi import FastAPI, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from database import engine, Base, get_db
import models
from schemas import UserCreate, UserLogin
from auth import hash_password, verify_password, create_access_token, SECRET_KEY, ALGORITHM
from attack_simulator import AttackSimulator, ThreatAnalyzer, AttackType, SeverityLevel, log_threat, is_ip_blocked
from recommendations import SecurityRecommender
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from user_routes import router as user_router
from fastapi.middleware.cors import CORSMiddleware
from jose import JWTError, jwt
from datetime import datetime
from ipaddress import ip_address as parse_ip_address
import random

app = FastAPI()


origins = [
    "http://localhost:3000",  # React dev server
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

# Never block localhost in this project demo.
SAFE_IPS = {"127.0.0.1", "::1"}

def is_protected_ip(ip: str) -> bool:
    return ip in SAFE_IPS

def ensure_localhost_unblocked() -> None:
    db = next(get_db())
    try:
        db.query(models.BlockedIP).filter(models.BlockedIP.ip_address.in_(SAFE_IPS)).delete(synchronize_session=False)
        db.commit()
    finally:
        db.close()

ensure_localhost_unblocked()

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)

# Include user routes
app.include_router(user_router)


def random_ipv4() -> str:
    """Generate a random, non-reserved IPv4 for simulation mode."""
    first_octet = random.randint(11, 223)
    return f"{first_octet}.{random.randint(0,255)}.{random.randint(0,255)}.{random.randint(1,254)}"


def resolve_source_ip(request: Request, source_ip: str = None, random_ip: bool = False) -> str:
    """
    Resolve source IP for threat simulation/detection.
    If random_ip is true, generate random IPv4.
    If source_ip is provided, validate and use it.
    Otherwise use the actual request client host.
    """
    if random_ip:
        return random_ipv4()

    if source_ip:
        try:
            return str(parse_ip_address(source_ip.strip()))
        except ValueError:
            raise HTTPException(status_code=400, detail=f"Invalid source IP: {source_ip}")

    return request.client.host

# Dependency to get current user from token
def get_current_user(request: Request, db: Session = Depends(get_db)):
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(status_code=401, detail="No authorization token")

    try:
        token = auth_header.split(" ")[1]
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")
        role = payload.get("role")

        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")

        return {"username": username, "role": role}
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    except IndexError:
        raise HTTPException(status_code=401, detail="Invalid authorization header")

# Dependency to check if user is admin
def require_admin(current_user: dict = Depends(get_current_user)):
    if current_user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

# Register
@app.post("/register")
def register(user: UserCreate, db: Session = Depends(get_db)):
    hashed = hash_password(user.password)
    new_user = models.User(
        username=user.username,
        email=user.email,
        password=hashed,
        role="admin"  # Single-role app: enforce admin only
    )
    db.add(new_user)
    db.commit()
    return {"message": "User created"}

# Login with brute force detection
@app.post("/login")
def login(data: UserLogin, request: Request, db: Session = Depends(get_db)):

    ip = request.client.host

    if not is_protected_ip(ip) and is_ip_blocked(db, ip):
        raise HTTPException(status_code=403, detail="IP Blocked")

    user = db.query(models.User).filter(
        models.User.username == data.username
    ).first()

    if not user:
        log_threat(db, ip, "Invalid Username", "Medium", 50)
        # Log failed login attempt
        dummy_user_id = 0  # We don't have a user_id for invalid users
        raise HTTPException(status_code=401, detail="Invalid Credentials")

    if user.is_locked:
        raise HTTPException(status_code=403, detail="Account Locked")

    if not verify_password(data.password, user.password):
        user.failed_attempts += 1
        db.commit()

        log_threat(db, ip, AttackType.BRUTE_FORCE.value, SeverityLevel.HIGH.value, 80)

        if user.failed_attempts >= 3:
            user.is_locked = True
            db.commit()

        raise HTTPException(status_code=401, detail="Invalid Credentials")

    user.failed_attempts = 0
    db.commit()

    # Log successful login session
    login_session = models.LoginSession(
        user_id=user.id,
        ip_address=ip,
        user_agent=request.headers.get("user-agent", "Unknown"),
        success=True
    )
    db.add(login_session)
    db.commit()

    token = create_access_token({"sub": user.username, "role": user.role})

    return {"access_token": token}

# Admin - View Threat Logs (Protected)
@app.get("/admin/threats")
def get_threats(current_user: dict = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(models.ThreatLog).all()

# Admin - View Blocked IPs (Protected)
@app.get("/admin/blocked")
def get_blocked_ips(current_user: dict = Depends(require_admin), db: Session = Depends(get_db)):
    return db.query(models.BlockedIP).all()

# Make user admin (for testing/setup)
@app.post("/make-admin/{username}")
def make_admin(username: str, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == username).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.role = "admin"
    db.commit()
    return {"message": f"User {username} is now admin"}

# ==================== ATTACK DETECTION & SIMULATION ====================

# Simulate a specific attack or random attack
@app.post("/simulate-attack")
def simulate_attack(
    request: Request,
    db: Session = Depends(get_db),
    attack_type: str = None,
    source_ip: str = None,
    ip_address: str = None,
    random_ip: bool = False
):
    """Simulate a specific attack or random attack for testing purposes"""
    # Support both query names to avoid falling back to request.client.host.
    provided_ip = source_ip or ip_address
    ip = resolve_source_ip(request, source_ip=provided_ip, random_ip=random_ip)

    # If attack_type is specified, simulate that specific attack
    if attack_type:
        attack_type_lower = attack_type.lower()
        if "brute" in attack_type_lower and "force" in attack_type_lower:
            attack = {
                "ip_address": ip,
                "attack_type": AttackType.BRUTE_FORCE,
                "severity": SeverityLevel.HIGH,
                "risk_score": 85,
                "username": "admin",
                "description": "Brute Force attack simulated"
            }
        elif "dos" in attack_type_lower:
            attack = {
                "ip_address": ip,
                "attack_type": AttackType.DOS_ATTACK,
                "severity": SeverityLevel.HIGH,
                "risk_score": 90,
                "request_count": 500,
                "description": "DoS attack simulated - Excessive request volume"
            }
        else:
            # Default to random if invalid type
            attack = AttackSimulator.simulate_random_attack(ip)
    else:
        # Generate random attack if no type specified
        attack = AttackSimulator.simulate_random_attack(ip)

    # Log the attack with string value of attack_type
    threat = models.ThreatLog(
        ip_address=attack["ip_address"],
        attack_type=attack["attack_type"].value,  # Convert Enum to string
        severity=attack["severity"].value,  # Convert Enum to string
        risk_score=attack["risk_score"]
    )
    db.add(threat)
    db.commit()

    # Check if should block IP
    if ThreatAnalyzer.should_block(attack["risk_score"]) and not is_protected_ip(ip):
        reason = ThreatAnalyzer.get_block_reason(attack["attack_type"])
        # Check if IP is already blocked
        existing = db.query(models.BlockedIP).filter(models.BlockedIP.ip_address == ip).first()
        if not existing:
            blocked_ip = models.BlockedIP(
                ip_address=ip,
                reason=reason
            )
            db.add(blocked_ip)
            db.commit()

    return {
        "status": "attack_detected",
        "attack": {
            "ip_address": attack["ip_address"],
            "attack_type": attack["attack_type"].value,  # Convert to string for JSON
            "severity": attack["severity"].value,  # Convert to string for JSON
            "risk_score": attack["risk_score"],
            "description": attack.get("description", "")
        },
        "blocked": ThreatAnalyzer.should_block(attack["risk_score"])
    }

# Detect SQL Injection attack
@app.post("/detect/sql-injection")
def detect_sql_injection(user_input: str, request: Request, ip_address: str = None, db: Session = Depends(get_db)):
    """Detect SQL Injection attacks in user input"""
    ip_address = resolve_source_ip(request, source_ip=ip_address)
    attack = AttackSimulator.detect_sql_injection(user_input, ip_address)

    if attack:
        # Log the attack with string value of attack_type
        threat = models.ThreatLog(
            ip_address=attack["ip_address"],
            attack_type=attack["attack_type"].value,  # Convert Enum to string
            severity=attack["severity"].value,  # Convert Enum to string
            risk_score=attack["risk_score"]
        )
        db.add(threat)
        db.commit()

        # Block if high risk
        if ThreatAnalyzer.should_block(attack["risk_score"]) and not is_protected_ip(attack["ip_address"]):
            reason = ThreatAnalyzer.get_block_reason(attack["attack_type"])
            # Check if IP is already blocked
            existing = db.query(models.BlockedIP).filter(models.BlockedIP.ip_address == attack["ip_address"]).first()
            if not existing:
                blocked_ip = models.BlockedIP(
                    ip_address=attack["ip_address"],
                    reason=reason
                )
                db.add(blocked_ip)
                db.commit()

        return {
            "status": "threat_detected",
            "threat": {
                "ip_address": attack["ip_address"],
                "attack_type": attack["attack_type"].value,  # Convert to string for JSON
                "severity": attack["severity"].value,  # Convert to string for JSON
                "risk_score": attack["risk_score"],
                "payload": attack.get("payload", ""),
                "description": attack.get("description", "")
            },
            "blocked": ThreatAnalyzer.should_block(attack["risk_score"])
        }

    return {"status": "safe", "threat": None}

# Detect XSS attack
@app.post("/detect/xss")
def detect_xss(user_input: str, request: Request, ip_address: str = None, db: Session = Depends(get_db)):
    """Detect XSS attacks in user input"""
    ip_address = resolve_source_ip(request, source_ip=ip_address)
    attack = AttackSimulator.detect_xss(user_input, ip_address)

    if attack:
        # Log the attack with string value of attack_type
        threat = models.ThreatLog(
            ip_address=attack["ip_address"],
            attack_type=attack["attack_type"].value,  # Convert Enum to string
            severity=attack["severity"].value,  # Convert Enum to string
            risk_score=attack["risk_score"]
        )
        db.add(threat)
        db.commit()

        # Block if high risk
        if ThreatAnalyzer.should_block(attack["risk_score"]) and not is_protected_ip(attack["ip_address"]):
            reason = ThreatAnalyzer.get_block_reason(attack["attack_type"])
            # Check if IP is already blocked
            existing = db.query(models.BlockedIP).filter(models.BlockedIP.ip_address == attack["ip_address"]).first()
            if not existing:
                blocked_ip = models.BlockedIP(
                    ip_address=attack["ip_address"],
                    reason=reason
                )
                db.add(blocked_ip)
                db.commit()

        return {
            "status": "threat_detected",
            "threat": {
                "ip_address": attack["ip_address"],
                "attack_type": attack["attack_type"].value,  # Convert to string for JSON
                "severity": attack["severity"].value,  # Convert to string for JSON
                "risk_score": attack["risk_score"],
                "payload": attack.get("payload", ""),
                "description": attack.get("description", "")
            },
            "blocked": ThreatAnalyzer.should_block(attack["risk_score"])
        }

    return {"status": "safe", "threat": None}

# Manually block an IP
@app.post("/admin/block-ip")
def block_ip(ip_address: str, reason: str = "Security threat detected",
             current_user: dict = Depends(require_admin), db: Session = Depends(get_db)):
    """Manually block an IP address"""
    try:
        ip_address = str(parse_ip_address(ip_address.strip()))
    except Exception:
        raise HTTPException(status_code=400, detail=f"Invalid IP address: {ip_address}")

    if is_protected_ip(ip_address):
        raise HTTPException(status_code=400, detail="Cannot block localhost IPs in this project")

    # Check if already blocked
    existing = db.query(models.BlockedIP).filter(models.BlockedIP.ip_address == ip_address).first()
    if existing:
        return {"status": "already_blocked", "ip": ip_address}

    blocked_ip = models.BlockedIP(
        ip_address=ip_address,
        reason=reason
    )
    db.add(blocked_ip)
    db.commit()

    return {"status": "blocked", "ip": ip_address, "reason": reason}

# Unblock an IP
@app.post("/admin/unblock-ip")
def unblock_ip(ip_address: str, current_user: dict = Depends(require_admin), db: Session = Depends(get_db)):
    """Unblock a previously blocked IP address"""
    try:
        ip_address = str(parse_ip_address(ip_address.strip()))
    except Exception:
        raise HTTPException(status_code=400, detail=f"Invalid IP address: {ip_address}")

    blocked_ip = db.query(models.BlockedIP).filter(models.BlockedIP.ip_address == ip_address).first()
    if not blocked_ip:
        raise HTTPException(status_code=404, detail=f"IP {ip_address} is not blocked")

    db.delete(blocked_ip)
    db.commit()

    return {"status": "unblocked", "ip": ip_address}

# Get attack statistics
@app.get("/admin/statistics")
def get_statistics(current_user: dict = Depends(require_admin), db: Session = Depends(get_db)):
    """Get attack statistics and summary"""

    total_threats = db.query(models.ThreatLog).count()
    total_blocked = db.query(models.BlockedIP).count()

    # Count by attack type
    attack_types = {}
    threats = db.query(models.ThreatLog).all()
    for threat in threats:
        attack_type = threat.attack_type
        attack_types[attack_type] = attack_types.get(attack_type, 0) + 1

    # Count by severity
    severity_counts = {}
    for threat in threats:
        severity = threat.severity
        severity_counts[severity] = severity_counts.get(severity, 0) + 1

    # High risk IPs
    high_risk_threats = db.query(models.ThreatLog).filter(models.ThreatLog.risk_score >= 70).all()

    return {
        "total_threats": total_threats,
        "total_blocked_ips": total_blocked,
        "attack_types": attack_types,
        "severity_distribution": severity_counts,
        "high_risk_threats": len(high_risk_threats),
        "average_risk_score": sum(t.risk_score for t in threats) / max(len(threats), 1) if threats else 0
    }

# Get AI-powered security recommendations
@app.get("/admin/recommendations")
def get_recommendations(current_user: dict = Depends(require_admin), db: Session = Depends(get_db)):
    """Get AI-powered security recommendations based on detected threats"""

    recommendations = SecurityRecommender.analyze_threats(db)

    return {
        "total_recommendations": len(recommendations),
        "recommendations": recommendations,
        "generated_at": str(datetime.utcnow())
    }
