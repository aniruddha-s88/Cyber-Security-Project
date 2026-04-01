"""
User Dashboard Backend Routes
Handles all user-specific endpoints for security features
"""

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session
from database import get_db
import models
from auth import hash_password, verify_password
from datetime import datetime, timedelta
import json
import random
import string

router = APIRouter(prefix="/user", tags=["user"])

# Never mark localhost as blocked in this project demo.
SAFE_IPS = {"127.0.0.1", "::1"}

# ===================== AUTHENTICATION & DEPENDENCY =====================

def get_current_user_from_token(request: Request, db: Session = Depends(get_db)):
    """Extract user from request and get from DB"""
    auth_header = request.headers.get("Authorization")
    if not auth_header:
        raise HTTPException(status_code=401, detail="No authorization token")

    try:
        from jose import JWTError, jwt
        from auth import SECRET_KEY, ALGORITHM

        token = auth_header.split(" ")[1]
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        username = payload.get("sub")

        if not username:
            raise HTTPException(status_code=401, detail="Invalid token")

        user = db.query(models.User).filter(models.User.username == username).first()
        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
    except IndexError:
        raise HTTPException(status_code=401, detail="Invalid authorization header")

# ===================== 1. MY SECURITY STATUS =====================

@router.get("/my-status")
def get_my_security_status(user: models.User = Depends(get_current_user_from_token),
                           request: Request = None, db: Session = Depends(get_db)):
    """Get user's security status"""

    ip = request.client.host if request else "Unknown"

    # Check if IP is blocked
    is_blocked = False if ip in SAFE_IPS else db.query(models.BlockedIP).filter(
        models.BlockedIP.ip_address == ip
    ).first() is not None

    # Get recent threats for this user (from their known IPs)
    recent_threats = db.query(models.ThreatLog).filter(
        models.ThreatLog.ip_address == ip
    ).order_by(models.ThreatLog.timestamp.desc()).limit(5).all()

    # Get failed login attempts
    failed_attempts = user.failed_attempts

    # Get last login
    last_login = db.query(models.LoginSession).filter(
        models.LoginSession.user_id == user.id,
        models.LoginSession.success == True
    ).order_by(models.LoginSession.login_time.desc()).first()

    return {
        "username": user.username,
        "current_ip": ip,
        "is_ip_blocked": is_blocked,
        "account_status": "Locked" if user.is_locked else "Active",
        "failed_login_attempts": failed_attempts,
        "is_at_risk": user.is_locked or failed_attempts >= 3 or is_blocked,
        "last_login": last_login.login_time if last_login else None,
        "recent_threats_count": len(recent_threats),
        "recent_threats": [
            {
                "attack_type": t.attack_type,
                "risk_score": t.risk_score,
                "timestamp": t.timestamp
            } for t in recent_threats
        ]
    }

# ===================== 2. MY LOGIN ACTIVITY =====================

@router.get("/activity-log")
def get_activity_log(user: models.User = Depends(get_current_user_from_token),
                     db: Session = Depends(get_db)):
    """Get user's login activity history"""

    sessions = db.query(models.LoginSession).filter(
        models.LoginSession.user_id == user.id
    ).order_by(models.LoginSession.login_time.desc()).limit(20).all()

    return {
        "total_sessions": len(sessions),
        "sessions": [
            {
                "id": s.id,
                "ip_address": s.ip_address,
                "login_time": s.login_time,
                "logout_time": s.logout_time,
                "duration_minutes": (s.logout_time - s.login_time).total_seconds() / 60 if s.logout_time else None,
                "success": s.success,
                "failure_reason": s.failure_reason,
                "device": s.user_agent[:50] if s.user_agent else "Unknown"
            } for s in sessions
        ]
    }

# ===================== 3. ACCOUNT SETTINGS =====================

@router.post("/change-password")
def change_password(old_password: str, new_password: str,
                   user: models.User = Depends(get_current_user_from_token),
                   db: Session = Depends(get_db)):
    """Change user password"""

    # Verify old password
    if not verify_password(old_password, user.password):
        raise HTTPException(status_code=400, detail="Current password is incorrect")

    # Validate new password
    if len(new_password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")

    if not any(c.isupper() for c in new_password):
        raise HTTPException(status_code=400, detail="Password must contain uppercase letter")

    if not any(c.isdigit() for c in new_password):
        raise HTTPException(status_code=400, detail="Password must contain digit")

    if not any(c in "!@#$%^&*" for c in new_password):
        raise HTTPException(status_code=400, detail="Password must contain special character")

    # Store old password in history
    password_record = models.PasswordHistory(
        user_id=user.id,
        password_hash=user.password
    )
    db.add(password_record)

    # Update password
    user.password = hash_password(new_password)
    db.commit()

    return {"message": "Password changed successfully"}

@router.get("/password-policy")
def get_password_policy():
    """Get password requirements"""
    return {
        "min_length": 8,
        "require_uppercase": True,
        "require_digit": True,
        "require_special_char": True,
        "special_chars": "!@#$%^&*",
        "password_expiry_days": 90,
        "history_count": 5
    }

# ===================== 4. SECURITY ALERTS =====================

@router.get("/my-alerts")
def get_my_alerts(user: models.User = Depends(get_current_user_from_token),
                  db: Session = Depends(get_db)):
    """Get user-specific security alerts"""

    alerts = []
    now = datetime.utcnow()

    # Alert 1: Failed login attempts
    if user.failed_attempts >= 1:
        alerts.append({
            "type": "warning",
            "severity": "high" if user.failed_attempts >= 3 else "medium",
            "title": "Failed Login Attempts",
            "message": f"{user.failed_attempts} failed login attempts in last 24 hours. Account will lock after 3 attempts.",
            "timestamp": now
        })

    # Alert 2: Account locked
    if user.is_locked:
        alerts.append({
            "type": "error",
            "severity": "critical",
            "title": "Account Locked",
            "message": "Your account has been locked due to multiple failed login attempts. Please contact support.",
            "timestamp": now
        })

    # Alert 3: Recent high-risk threats
    recent_threats = db.query(models.ThreatLog).filter(
        models.ThreatLog.risk_score >= 70
    ).order_by(models.ThreatLog.timestamp.desc()).limit(5).all()

    if recent_threats:
        alerts.append({
            "type": "warning",
            "severity": "high",
            "title": f"High Risk Threats Detected",
            "message": f"{len(recent_threats)} high-risk attacks detected on the network in last 24 hours.",
            "timestamp": now
        })

    # Alert 4: Multiple IPs detected
    last_24_hours = db.query(models.LoginSession).filter(
        models.LoginSession.user_id == user.id,
        models.LoginSession.login_time >= now - timedelta(hours=24)
    ).all()

    unique_ips = set(s.ip_address for s in last_24_hours)
    if len(unique_ips) > 3:
        alerts.append({
            "type": "info",
            "severity": "medium",
            "title": "Multiple Login Locations",
            "message": f"Your account accessed from {len(unique_ips)} different IPs in last 24 hours.",
            "timestamp": now
        })

    # Alert 5: Password age
    last_password_change = db.query(models.PasswordHistory).filter(
        models.PasswordHistory.user_id == user.id
    ).order_by(models.PasswordHistory.changed_at.desc()).first()

    if last_password_change:
        days_old = (now - last_password_change.changed_at).days
        if days_old > 60:
            alerts.append({
                "type": "warning",
                "severity": "medium",
                "title": "Password Expiring",
                "message": f"Your password is {days_old} days old. Consider changing it soon.",
                "timestamp": now
            })

    return {
        "total_alerts": len(alerts),
        "alerts": sorted(alerts, key=lambda x: x['timestamp'], reverse=True)
    }

# ===================== 5. IP WHITELIST =====================

@router.get("/whitelisted-ips")
def get_whitelisted_ips(user: models.User = Depends(get_current_user_from_token),
                       db: Session = Depends(get_db)):
    """Get user's trusted IPs"""

    ips = db.query(models.UserTrustedIP).filter(
        models.UserTrustedIP.user_id == user.id
    ).order_by(models.UserTrustedIP.last_used.desc()).all()

    return {
        "total_trusted_ips": len(ips),
        "ips": [
            {
                "id": ip.id,
                "ip_address": ip.ip_address,
                "name": ip.name or "Unnamed",
                "added_at": ip.added_at,
                "last_used": ip.last_used
            } for ip in ips
        ]
    }

@router.post("/whitelist-ip")
def whitelist_ip(ip_address: str, name: str = None,
                user: models.User = Depends(get_current_user_from_token),
                db: Session = Depends(get_db)):
    """Add a trusted IP"""

    # Check if already whitelisted
    existing = db.query(models.UserTrustedIP).filter(
        models.UserTrustedIP.user_id == user.id,
        models.UserTrustedIP.ip_address == ip_address
    ).first()

    if existing:
        return {"message": "IP already whitelisted", "ip": ip_address}

    trusted_ip = models.UserTrustedIP(
        user_id=user.id,
        ip_address=ip_address,
        name=name or ip_address
    )
    db.add(trusted_ip)
    db.commit()

    return {"message": "IP whitelisted successfully", "ip": ip_address}

@router.delete("/whitelist-ip/{ip_id}")
def remove_whitelisted_ip(ip_id: int,
                         user: models.User = Depends(get_current_user_from_token),
                         db: Session = Depends(get_db)):
    """Remove a trusted IP"""

    ip = db.query(models.UserTrustedIP).filter(
        models.UserTrustedIP.id == ip_id,
        models.UserTrustedIP.user_id == user.id
    ).first()

    if not ip:
        raise HTTPException(status_code=404, detail="IP not found")

    db.delete(ip)
    db.commit()

    return {"message": "IP removed from whitelist"}

# ===================== 6. TWO-FACTOR AUTHENTICATION (2FA) =====================

@router.get("/2fa-status")
def get_2fa_status(user: models.User = Depends(get_current_user_from_token),
                  db: Session = Depends(get_db)):
    """Get user's 2FA status"""

    settings = db.query(models.User2FASettings).filter(
        models.User2FASettings.user_id == user.id
    ).first()

    if not settings:
        # Create default settings
        settings = models.User2FASettings(user_id=user.id, enabled=False)
        db.add(settings)
        db.commit()

    return {
        "enabled": settings.enabled,
        "created_at": settings.created_at,
        "has_secret": bool(settings.secret_key)
    }

@router.post("/setup-2fa")
def setup_2fa(user: models.User = Depends(get_current_user_from_token),
             db: Session = Depends(get_db)):
    """Setup 2FA - Generate secret key"""

    try:
        import pyotp
    except ImportError:
        raise HTTPException(status_code=500, detail="2FA not configured on server. Install pyotp: pip install pyotp")

    # Generate secret
    secret = pyotp.random_base32()

    # Generate backup codes
    backup_codes = [''.join(random.choices(string.ascii_uppercase + string.digits, k=8)) for _ in range(10)]

    # Get or create settings
    settings = db.query(models.User2FASettings).filter(
        models.User2FASettings.user_id == user.id
    ).first()

    if not settings:
        settings = models.User2FASettings(user_id=user.id)
        db.add(settings)

    settings.secret_key = secret
    settings.backup_codes = json.dumps(backup_codes)
    db.commit()

    # Generate QR code
    totp = pyotp.TOTP(secret)
    qr_uri = totp.provisioning_uri(name=user.email, issuer_name='CyberIDS')

    return {
        "secret": secret,
        "qr_uri": qr_uri,
        "backup_codes": backup_codes,
        "message": "Scan QR code with authenticator app and save backup codes"
    }

@router.post("/verify-2fa")
def verify_2fa(token: str, user: models.User = Depends(get_current_user_from_token),
              db: Session = Depends(get_db)):
    """Verify 2FA token and enable 2FA"""

    try:
        import pyotp
    except ImportError:
        raise HTTPException(status_code=500, detail="2FA not configured")

    settings = db.query(models.User2FASettings).filter(
        models.User2FASettings.user_id == user.id
    ).first()

    if not settings or not settings.secret_key:
        raise HTTPException(status_code=400, detail="2FA setup not initiated")

    totp = pyotp.TOTP(settings.secret_key)

    if not totp.verify(token):
        raise HTTPException(status_code=400, detail="Invalid OTP token")

    # Enable 2FA
    settings.enabled = True
    db.commit()

    return {"message": "2FA enabled successfully"}

@router.post("/disable-2fa")
def disable_2fa(password: str, user: models.User = Depends(get_current_user_from_token),
               db: Session = Depends(get_db)):
    """Disable 2FA"""

    # Verify password
    if not verify_password(password, user.password):
        raise HTTPException(status_code=400, detail="Invalid password")

    settings = db.query(models.User2FASettings).filter(
        models.User2FASettings.user_id == user.id
    ).first()

    if settings:
        settings.enabled = False
        db.commit()

    return {"message": "2FA disabled"}

# ===================== 7. SESSION MANAGEMENT =====================

@router.get("/sessions")
def get_active_sessions(user: models.User = Depends(get_current_user_from_token),
                       db: Session = Depends(get_db)):
    """Get user's active sessions"""

    # Define active = logged in last 24 hours without logout
    last_24h = datetime.utcnow() - timedelta(hours=24)

    sessions = db.query(models.LoginSession).filter(
        models.LoginSession.user_id == user.id,
        models.LoginSession.login_time >= last_24h,
        models.LoginSession.logout_time == None
    ).order_by(models.LoginSession.login_time.desc()).all()

    return {
        "active_sessions": len(sessions),
        "sessions": [
            {
                "id": s.id,
                "ip_address": s.ip_address,
                "login_time": s.login_time,
                "device": s.user_agent[:60] if s.user_agent else "Unknown"
            } for s in sessions
        ]
    }

@router.post("/logout-session/{session_id}")
def logout_session(session_id: int, user: models.User = Depends(get_current_user_from_token),
                  db: Session = Depends(get_db)):
    """Logout a specific session"""

    session = db.query(models.LoginSession).filter(
        models.LoginSession.id == session_id,
        models.LoginSession.user_id == user.id
    ).first()

    if not session:
        raise HTTPException(status_code=404, detail="Session not found")

    session.logout_time = datetime.utcnow()
    db.commit()

    return {"message": "Session terminated"}

@router.post("/logout-all-sessions")
def logout_all_sessions(user: models.User = Depends(get_current_user_from_token),
                       db: Session = Depends(get_db)):
    """Logout all user sessions"""

    sessions = db.query(models.LoginSession).filter(
        models.LoginSession.user_id == user.id,
        models.LoginSession.logout_time == None
    ).all()

    for session in sessions:
        session.logout_time = datetime.utcnow()

    db.commit()

    return {"message": f"Logged out {len(sessions)} sessions"}

# ===================== 8. PROFILE & ACCOUNT INFO =====================

@router.get("/profile")
def get_user_profile(user: models.User = Depends(get_current_user_from_token)):
    """Get user profile information"""

    return {
        "username": user.username,
        "email": user.email,
        "role": user.role,
        "created_at": user.created_at,
        "account_age_days": (datetime.utcnow() - user.created_at).days if user.created_at else 0
    }

@router.post("/update-email")
def update_email(new_email: str, password: str,
                user: models.User = Depends(get_current_user_from_token),
                db: Session = Depends(get_db)):
    """Update user email"""

    # Verify password
    if not verify_password(password, user.password):
        raise HTTPException(status_code=400, detail="Invalid password")

    # Check if email exists
    existing = db.query(models.User).filter(models.User.email == new_email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already in use")

    user.email = new_email
    db.commit()

    return {"message": "Email updated successfully"}
