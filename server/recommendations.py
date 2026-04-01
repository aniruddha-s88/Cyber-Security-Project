"""
AI Security Recommendation Engine
Analyzes threat patterns and generates intelligent security recommendations
"""

from typing import List, Optional, Dict
from datetime import datetime, timedelta
from sqlalchemy.orm import Session
from models import ThreatLog, BlockedIP


class SecurityRecommender:
    """
    Analyzes detected attacks and generates AI-powered security recommendations
    """

    # Recommendation categories
    CATEGORIES = {
        "rate_limiting": "Rate Limiting & DoS Protection",
        "firewall_rule": "Firewall & Network Rules",
        "authentication": "Authentication & Access Control",
        "input_validation": "Input Validation & Sanitization"
    }

    @staticmethod
    def analyze_threats(db: Session) -> List[Dict]:
        """
        Analyze all detected threats and generate recommendations
        Returns: List of recommendation dictionaries
        """
        recommendations = []

        # Get all threats and blocked IPs
        threats = db.query(ThreatLog).all()
        blocked_ips = db.query(BlockedIP).all()

        if not threats:
            return []

        # Check for specific attack patterns
        brute_force_recs = SecurityRecommender._check_brute_force_pattern(threats)
        if brute_force_recs:
            recommendations.extend(brute_force_recs)

        sql_injection_recs = SecurityRecommender._check_sql_injection_pattern(threats)
        if sql_injection_recs:
            recommendations.extend(sql_injection_recs)

        xss_recs = SecurityRecommender._check_xss_pattern(threats)
        if xss_recs:
            recommendations.extend(xss_recs)

        dos_recs = SecurityRecommender._check_dos_pattern(threats)
        if dos_recs:
            recommendations.extend(dos_recs)

        high_risk_recs = SecurityRecommender._check_high_risk_ips(blocked_ips)
        if high_risk_recs:
            recommendations.extend(high_risk_recs)

        # Sort by priority
        recommendations.sort(key=lambda x: x["priority"])

        return recommendations

    @staticmethod
    def _check_brute_force_pattern(threats: List[ThreatLog]) -> Optional[List[Dict]]:
        """
        Detect brute force attack patterns
        Return recommendations if detected
        """
        brute_force_threats = [
            t for t in threats
            if "Brute Force" in t.attack_type
        ]

        if not brute_force_threats or len(brute_force_threats) < 2:
            return None

        recommendations = []

        # Recommendation 1: Rate Limiting
        recommendations.append({
            "id": "rec_bf_001",
            "type": "rate_limiting",
            "title": "Implement Rate Limiting on Login",
            "description": f"{len(brute_force_threats)} brute force attempts detected",
            "severity": "High",
            "attacks_detected": ["Brute Force Attack"],
            "implementation": "Limit login attempts to 3 per IP per 5 minutes. Use slowapi or ratelimit library.",
            "impact": "Prevents automated credential stuffing and account takeover attacks",
            "priority": 1
        })

        # Recommendation 2: Multi-Factor Authentication
        recommendations.append({
            "id": "rec_bf_002",
            "type": "authentication",
            "title": "Enable Multi-Factor Authentication (MFA)",
            "description": "Add additional layer of security after password authentication",
            "severity": "High",
            "attacks_detected": ["Brute Force Attack"],
            "implementation": "Implement TOTP (Time-based One-Time Password) or email-based 2FA",
            "impact": "Makes account compromise significantly harder even with correct password",
            "priority": 2
        })

        return recommendations

    @staticmethod
    def _check_sql_injection_pattern(threats: List[ThreatLog]) -> Optional[List[Dict]]:
        """
        Detect SQL injection attack patterns
        Return recommendations if detected
        """
        sql_threats = [
            t for t in threats
            if "SQL Injection" in t.attack_type
        ]

        if not sql_threats or len(sql_threats) < 1:
            return None

        recommendations = []

        # Recommendation 1: Input Validation
        recommendations.append({
            "id": "rec_sql_001",
            "type": "input_validation",
            "title": "Implement Input Validation & Parameterized Queries",
            "description": f"{len(sql_threats)} SQL injection attempts detected",
            "severity": "Critical",
            "attacks_detected": ["SQL Injection"],
            "implementation": "Use prepared statements/parameterized queries. SQLAlchemy ORM already handles this.",
            "impact": "Prevents SQL code injection - critical for database security",
            "priority": 1
        })

        # Recommendation 2: Web Application Firewall
        recommendations.append({
            "id": "rec_sql_002",
            "type": "firewall_rule",
            "title": "Deploy Web Application Firewall (WAF)",
            "description": "Add WAF rules to detect and block SQL injection patterns",
            "severity": "High",
            "attacks_detected": ["SQL Injection"],
            "implementation": "Use ModSecurity or cloud WAF (AWS WAF, Cloudflare) with OWASP rules",
            "impact": "Blocks malicious SQL patterns before reaching the application",
            "priority": 2
        })

        # Recommendation 3: Database User Permissions
        recommendations.append({
            "id": "rec_sql_003",
            "type": "firewall_rule",
            "title": "Implement Principle of Least Privilege (Database)",
            "description": "Restrict database user permissions to minimum required",
            "severity": "Medium",
            "attacks_detected": ["SQL Injection"],
            "implementation": "Database user should have SELECT/INSERT/UPDATE only on specific tables",
            "impact": "Limits damage if SQL injection occurs",
            "priority": 3
        })

        return recommendations

    @staticmethod
    def _check_xss_pattern(threats: List[ThreatLog]) -> Optional[List[Dict]]:
        """
        Detect XSS (Cross-Site Scripting) attack patterns
        Return recommendations if detected
        """
        xss_threats = [
            t for t in threats
            if "XSS" in t.attack_type
        ]

        if not xss_threats or len(xss_threats) < 1:
            return None

        recommendations = []

        # Recommendation 1: Content Security Policy
        recommendations.append({
            "id": "rec_xss_001",
            "type": "firewall_rule",
            "title": "Enable Content Security Policy (CSP) Headers",
            "description": f"{len(xss_threats)} XSS attacks detected",
            "severity": "High",
            "attacks_detected": ["XSS Attack"],
            "implementation": "Add CSP header: Content-Security-Policy: default-src 'self'; script-src 'self'",
            "impact": "Prevents inline script execution and external script injection",
            "priority": 1
        })

        # Recommendation 2: Output Encoding
        recommendations.append({
            "id": "rec_xss_002",
            "type": "input_validation",
            "title": "Implement Output Encoding on User Input",
            "description": "Encode all user-supplied data before rendering in HTML",
            "severity": "High",
            "attacks_detected": ["XSS Attack"],
            "implementation": "Use template engines with auto-escaping (Jinja2) or DOMPurify for frontend",
            "impact": "Prevents browser execution of injected JavaScript code",
            "priority": 2
        })

        # Recommendation 3: HTTP-Only Cookies
        recommendations.append({
            "id": "rec_xss_003",
            "type": "authentication",
            "title": "Set HTTP-Only Flag on Authentication Cookies",
            "description": "Prevent JavaScript access to authentication tokens",
            "severity": "Medium",
            "attacks_detected": ["XSS Attack"],
            "implementation": "Set httponly=True and secure=True on all cookies in FastAPI responses",
            "impact": "XSS attacks cannot steal authentication tokens via JavaScript",
            "priority": 3
        })

        return recommendations

    @staticmethod
    def _check_dos_pattern(threats: List[ThreatLog]) -> Optional[List[Dict]]:
        """
        Detect DoS (Denial of Service) attack patterns
        Return recommendations if detected
        """
        dos_threats = [
            t for t in threats
            if "DoS" in t.attack_type
        ]

        if not dos_threats or len(dos_threats) < 1:
            return None

        recommendations = []

        # Get high-risk DoS threats
        high_risk_dos = [t for t in dos_threats if t.risk_score >= 70]

        # Recommendation 1: Rate Limiting per IP
        recommendations.append({
            "id": "rec_dos_001",
            "type": "rate_limiting",
            "title": "Implement IP-Based Rate Limiting",
            "description": f"{len(high_risk_dos)} high-risk DoS attempts detected",
            "severity": "Critical" if high_risk_dos else "High",
            "attacks_detected": ["DoS Attack"],
            "implementation": "Configure API rate limits: 100 requests/minute per IP. Use slowapi middleware.",
            "impact": "Prevents service disruption from DoS attacks",
            "priority": 1 if high_risk_dos else 2
        })

        # Recommendation 2: DDoS Protection Service
        recommendations.append({
            "id": "rec_dos_002",
            "type": "firewall_rule",
            "title": "Use DDoS Mitigation Service",
            "description": "Deploy infrastructure-level DDoS protection",
            "severity": "High",
            "attacks_detected": ["DoS Attack"],
            "implementation": "Use Cloudflare, AWS Shield, or similar DDoS protection service",
            "impact": "Mitigates large-scale distributed DoS attacks",
            "priority": 2
        })

        # Recommendation 3: Connection Timeouts
        recommendations.append({
            "id": "rec_dos_003",
            "type": "rate_limiting",
            "title": "Configure Connection Timeout & Keepalive Settings",
            "description": "Prevent resource exhaustion from slow client connections",
            "severity": "Medium",
            "attacks_detected": ["DoS Attack"],
            "implementation": "Set connection timeout to 30s, keepalive to 60s in Uvicorn config",
            "impact": "Prevents slowloris attacks and resource exhaustion",
            "priority": 3
        })

        return recommendations

    @staticmethod
    def _check_high_risk_ips(blocked_ips: List[BlockedIP]) -> Optional[List[Dict]]:
        """
        Check if many IPs have been blocked recently
        Return recommendations if pattern detected
        """
        if not blocked_ips or len(blocked_ips) < 3:
            return None

        # Get recently blocked IPs (last 1 hour)
        recent_threshold = datetime.utcnow() - timedelta(hours=1)
        recent_blocks = [
            ip for ip in blocked_ips
            if hasattr(ip, 'blocked_at') and ip.blocked_at and ip.blocked_at > recent_threshold
        ]

        if len(recent_blocks) < 3:
            return None

        recommendations = []

        # Recommendation: IP Reputation Database
        recommendations.append({
            "id": "rec_ip_001",
            "type": "firewall_rule",
            "title": "Integrate IP Reputation Database",
            "description": f"{len(recent_blocks)} IPs blocked in last hour - potential coordinated attack",
            "severity": "High",
            "attacks_detected": ["Multiple Attack Types"],
            "implementation": "Use MaxMind GeoIP2, AbuseIPDB, or similar for malicious IP detection",
            "impact": "Proactively blocks known malicious IPs before attacks occur",
            "priority": 1
        })

        # Recommendation: Geographic Blocking
        if len(recent_blocks) >= 5:
            recommendations.append({
                "id": "rec_ip_002",
                "type": "firewall_rule",
                "title": "Consider Geographic IP Blocking",
                "description": "Multiple blocks from unusual geographic locations",
                "severity": "Medium",
                "attacks_detected": ["Coordinated Attack Pattern"],
                "implementation": "Block IPs from countries where you don't operate (optional)",
                "impact": "Reduces attack surface from geographically suspicious sources",
                "priority": 2
            })

        return recommendations

    @staticmethod
    def get_recommendation_by_id(db: Session, rec_id: str) -> Optional[Dict]:
        """
        Get details of a specific recommendation
        """
        all_recs = SecurityRecommender.analyze_threats(db)
        for rec in all_recs:
            if rec["id"] == rec_id:
                return rec
        return None
