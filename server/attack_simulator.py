"""
Attack Simulator & Detector
Simulates 4 types of cybersecurity attacks:
1. Brute Force Attack - Multiple failed login attempts
2. SQL Injection - Malicious SQL payloads detected
3. XSS (Cross-Site Scripting) - JavaScript injection attempts
4. DoS (Denial of Service) - Excessive requests from single IP
"""

from enum import Enum
from typing import List, Dict
import random
import string
from datetime import datetime
from sqlalchemy.orm import Session
from models import ThreatLog, BlockedIP

class AttackType(str, Enum):
    BRUTE_FORCE = "Brute Force Attack"
    SQL_INJECTION = "SQL Injection"
    XSS_ATTACK = "XSS Attack"
    DOS_ATTACK = "DoS Attack"

class SeverityLevel(str, Enum):
    LOW = "Low"
    MEDIUM = "Medium"
    HIGH = "High"

class AttackSimulator:
    """Simulates and detects various cybersecurity attacks"""

    # Common SQL injection payloads
    SQL_INJECTION_PAYLOADS = [
        "' OR '1'='1",
        "admin' --",
        "' OR 1=1 --",
        "'; DROP TABLE users; --",
        "' UNION SELECT * FROM passwords --",
        "' OR 'a'='a",
        "1' AND '1'='1",
    ]

    # XSS detection patterns
    XSS_PATTERNS = [
        "<script>",
        "javascript:",
        "onerror=",
        "onload=",
        "onclick=",
        "document.cookie",
        "<img src=x onerror=",
        "<svg onload=",
    ]

    @staticmethod
    def detect_brute_force(ip_address: str, failed_attempts: int, username: str = None) -> Dict:
        """
        Detect brute force attacks
        Brute force: 3+ failed login attempts from same IP
        """
        if failed_attempts >= 3:
            risk_score = min(100, failed_attempts * 20)
            severity = SeverityLevel.HIGH if failed_attempts >= 5 else SeverityLevel.MEDIUM

            return {
                "ip_address": ip_address,
                "attack_type": AttackType.BRUTE_FORCE,
                "severity": severity,
                "risk_score": risk_score,
                "username": username,
                "description": f"{failed_attempts} failed login attempts detected from {ip_address}"
            }
        return None

    @staticmethod
    def detect_sql_injection(user_input: str, ip_address: str = None) -> Dict:
        """
        Detect SQL injection attempts
        Check for common SQL injection patterns
        """
        if not user_input:
            return None

        user_input_lower = user_input.lower()

        for payload in AttackSimulator.SQL_INJECTION_PAYLOADS:
            if payload.lower() in user_input_lower:
                risk_score = 85
                return {
                    "ip_address": ip_address or "unknown",
                    "attack_type": AttackType.SQL_INJECTION,
                    "severity": SeverityLevel.HIGH,
                    "risk_score": risk_score,
                    "payload": payload,
                    "description": f"SQL Injection attempt detected: {payload[:30]}..."
                }

        # Check for suspicious keywords
        suspicious_keywords = ["union", "select", "drop", "insert", "delete", "update"]
        keyword_count = sum(1 for kw in suspicious_keywords if kw in user_input_lower)

        if keyword_count >= 2:
            return {
                "ip_address": ip_address or "unknown",
                "attack_type": AttackType.SQL_INJECTION,
                "severity": SeverityLevel.MEDIUM,
                "risk_score": 60,
                "payload": user_input[:50],
                "description": f"Suspicious SQL keywords detected in input"
            }

        return None

    @staticmethod
    def detect_xss(user_input: str, ip_address: str = None) -> Dict:
        """
        Detect XSS (Cross-Site Scripting) attacks
        Check for script tags and event handlers
        """
        if not user_input:
            return None

        user_input_lower = user_input.lower()

        for pattern in AttackSimulator.XSS_PATTERNS:
            if pattern.lower() in user_input_lower:
                risk_score = 80
                return {
                    "ip_address": ip_address or "unknown",
                    "attack_type": AttackType.XSS_ATTACK,
                    "severity": SeverityLevel.HIGH,
                    "risk_score": risk_score,
                    "payload": pattern,
                    "description": f"XSS Attack attempt detected: {pattern}"
                }

        # Check for script-like patterns
        if "<" in user_input and ">" in user_input:
            return {
                "ip_address": ip_address or "unknown",
                "attack_type": AttackType.XSS_ATTACK,
                "severity": SeverityLevel.MEDIUM,
                "risk_score": 65,
                "payload": user_input[:50],
                "description": "Suspicious HTML/Script injection detected"
            }

        return None

    @staticmethod
    def detect_dos(ip_address: str, request_count: int, time_window_seconds: int = 60) -> Dict:
        """
        Detect DoS (Denial of Service) attacks
        DoS: High number of requests from same IP in short time window
        """
        # Threshold: More than 100 requests per minute = DoS
        requests_per_second = request_count / max(time_window_seconds, 1)
        threshold = 100 / 60  # ~1.67 requests per second

        if request_count >= 100:
            risk_score = min(100, int((request_count / 100) * 100))
            severity = SeverityLevel.HIGH if request_count >= 500 else SeverityLevel.MEDIUM

            return {
                "ip_address": ip_address,
                "attack_type": AttackType.DOS_ATTACK,
                "severity": severity,
                "risk_score": risk_score,
                "request_count": request_count,
                "description": f"DoS Attack detected: {request_count} requests from {ip_address} in {time_window_seconds}s"
            }
        return None

    @staticmethod
    def simulate_random_attack(ip_address: str = None) -> Dict:
        """Generate a random attack for testing/demo purposes"""
        if not ip_address:
            ip_address = f"192.168.{random.randint(1,254)}.{random.randint(1,254)}"

        attack_type = random.choice(list(AttackType))

        if attack_type == AttackType.BRUTE_FORCE:
            return {
                "ip_address": ip_address,
                "attack_type": AttackType.BRUTE_FORCE,
                "severity": random.choice([SeverityLevel.MEDIUM, SeverityLevel.HIGH]),
                "risk_score": random.randint(50, 100),
                "username": f"user_{random.randint(1, 100)}",
                "description": f"{random.randint(3, 10)} failed login attempts from {ip_address}"
            }

        elif attack_type == AttackType.SQL_INJECTION:
            return {
                "ip_address": ip_address,
                "attack_type": AttackType.SQL_INJECTION,
                "severity": SeverityLevel.HIGH,
                "risk_score": random.randint(75, 100),
                "payload": random.choice(AttackSimulator.SQL_INJECTION_PAYLOADS),
                "description": "SQL Injection attempt detected"
            }

        elif attack_type == AttackType.XSS_ATTACK:
            return {
                "ip_address": ip_address,
                "attack_type": AttackType.XSS_ATTACK,
                "severity": SeverityLevel.HIGH,
                "risk_score": random.randint(70, 100),
                "payload": random.choice(AttackSimulator.XSS_PATTERNS),
                "description": "XSS Attack attempt detected"
            }

        else:  # DoS
            return {
                "ip_address": ip_address,
                "attack_type": AttackType.DOS_ATTACK,
                "severity": random.choice([SeverityLevel.MEDIUM, SeverityLevel.HIGH]),
                "risk_score": random.randint(60, 100),
                "request_count": random.randint(100, 5000),
                "description": f"DoS Attack detected: High request volume from {ip_address}"
            }


class ThreatAnalyzer:
    """Analyzes threats and determines blocking action"""

    RISK_THRESHOLD = 70  # Block if risk score >= 70

    @staticmethod
    def should_block(risk_score: int) -> bool:
        """Determine if IP should be blocked based on risk score"""
        return risk_score >= ThreatAnalyzer.RISK_THRESHOLD

    @staticmethod
    def get_block_reason(attack_type: str) -> str:
        """Get description for why IP is being blocked"""
        reasons = {
            AttackType.BRUTE_FORCE: "Multiple failed login attempts detected",
            AttackType.SQL_INJECTION: "SQL Injection attack attempt",
            AttackType.XSS_ATTACK: "XSS attack attempt detected",
            AttackType.DOS_ATTACK: "DoS attack detected - excessive requests"
        }
        return reasons.get(attack_type, "Security threat detected")


# ==================== DATABASE THREAT & BLOCKING HELPERS ====================

def log_threat(db: Session, ip: str, attack: str, severity: str, score: int):
    """Log a threat to the database"""
    threat = ThreatLog(
        ip_address=ip,
        attack_type=attack,
        severity=severity,
        risk_score=score
    )
    db.add(threat)
    db.commit()

    # Auto-block if high risk (unified threshold)
    if score >= ThreatAnalyzer.RISK_THRESHOLD:
        # Use actual attack type for the blocking reason
        block_ip(db, ip, f"{attack} - Security threat detected")


def block_ip(db: Session, ip: str, reason: str):
    """Block an IP address to prevent further attacks"""
    existing = db.query(BlockedIP).filter(BlockedIP.ip_address == ip).first()
    if not existing:
        blocked = BlockedIP(ip_address=ip, reason=reason)
        db.add(blocked)
        db.commit()


def is_ip_blocked(db: Session, ip: str) -> bool:
    """Check if an IP address is currently blocked"""
    return db.query(BlockedIP).filter(BlockedIP.ip_address == ip).first() is not None
