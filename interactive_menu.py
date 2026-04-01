#!/usr/bin/env python3
"""
CyberIDS Interactive Menu - Simulate Attacks and Check Database Status
Menu options to test attack simulation and local database logging
"""

import requests
import sys
import os
import sqlite3
import random

# Fix Unicode encoding on Windows
if sys.platform == 'win32':
    os.environ['PYTHONIOENCODING'] = 'utf-8'

BACKEND_URL = "http://127.0.0.1:8000"
DB_PATH = "./server/security.db"

ATTACKER_IP_POOL = []

def clear_screen():
    os.system('cls' if os.name == 'nt' else 'clear')

def print_banner():
    clear_screen()
    print("\n" + "=" * 70)
    print("  CyberIDS - Interactive Attack Simulation & Database Status")
    print("=" * 70)

def print_menu():
    print("\n" + "-" * 70)
    print("  MAIN MENU")
    print("-" * 70)
    print("""
  [1] SELECT & SIMULATE INDIVIDUAL ATTACKS
      - SQL Injection attack
      - XSS Attack
      - Brute Force attack
      - Choose which attack to simulate

  [2] DATABASE STATUS
      - Show all threats logged
      - Show all blocked IPs
      - Show user accounts

  [0] EXIT

  """)
    print("-" * 70)

def show_cyber_attack_alert(attack_type, ip_address):
    """Display alert when cyber attack is detected and IP is blocked"""
    print("\n" + "!" * 70)
    print("  ⚠️  CYBER ATTACK ALERT! ⚠️")
    print("!" * 70)
    print(f"\n  [ALERT] Cyber attack detected on the website!")
    print(f"  Attack Type: {attack_type}")
    print(f"  Source IP: {ip_address}")
    print(f"  Action: IP has been BLOCKED")
    print(f"  Status: The malicious IP is now in the blocklist")
    print("\n" + "!" * 70 + "\n")


def initialize_attacker_pool():
    """Initialize a reusable pool of simulated attacker IPs."""
    global ATTACKER_IP_POOL
    if ATTACKER_IP_POOL:
        return
    ATTACKER_IP_POOL = [generate_random_ip() for _ in range(5)]


def pick_attacker_ip():
    """Pick one attacker IP from the simulation pool."""
    initialize_attacker_pool()
    return random.choice(ATTACKER_IP_POOL)


def simulate_individual_attack(attack_type, endpoint, input_value):
    """Simulate a single attack"""
    attacker_ip = pick_attacker_ip()
    print(f"\n  Simulating {attack_type} from {attacker_ip}...", end=" ", flush=True)
    try:
        if endpoint == "/simulate-attack":
            # Pass attack type as a query parameter for Brute Force and DoS
            response = requests.post(
                f"{BACKEND_URL}{endpoint}",
                params={"attack_type": attack_type, "source_ip": attacker_ip}
            )
        else:
            response = requests.post(
                f"{BACKEND_URL}{endpoint}",
                params={"user_input": input_value, "ip_address": attacker_ip}
            )

        if response.status_code == 200:
            data = response.json()
            risk_score = data.get('threat', {}).get('risk_score', data.get('attack', {}).get('risk_score', 'N/A'))
            blocked = data.get('blocked', False)
            print(f"[OK]")
            print(f"      Risk Score: {risk_score}, Blocked: {blocked}")

            if blocked:
                show_cyber_attack_alert(attack_type, attacker_ip)

            return True
        else:
            print(f"[FAILED]")
            return False
    except Exception as e:
        print(f"[ERROR] {str(e)}")
        return False

def simulate_attacks():
    """Menu to select and simulate individual attacks"""
    print_banner()
    print("\n[INDIVIDUAL ATTACK SIMULATOR]")
    print("-" * 70)
    print("""
  [1] SQL Injection Attack
      - Detects SQL injection attempts
      - May trigger IP blocking

  [2] XSS (Cross-Site Scripting) Attack
      - Detects XSS vulnerabilities
      - May trigger IP blocking

  [3] Brute Force Attack
      - Simulates multiple login attempts
      - May trigger IP blocking

  [4] DoS (Denial of Service) Attack
      - Simulates excessive requests
      - May trigger IP blocking

  [0] Back to main menu

  """)
    print("-" * 70)

    choice = input("  Select attack to simulate: ").strip()

    attacks = {
        "1": {"type": "SQL Injection", "endpoint": "/detect/sql-injection", "input": "' OR '1'='1"},
        "2": {"type": "XSS Attack", "endpoint": "/detect/xss", "input": "<script>alert('xss')</script>"},
        "3": {"type": "Brute Force Attack", "endpoint": "/simulate-attack", "input": None},
        "4": {"type": "DoS Attack", "endpoint": "/simulate-attack", "input": None},
    }

    if choice == "0":
        return
    elif choice in attacks:
        attack = attacks[choice]
        simulate_individual_attack(attack['type'], attack['endpoint'], attack['input'])
        print("\n" + "-" * 70)
        if choice in attacks:
            print(f"  [*] {attack['type']} simulation complete")
            print("  [*] Attack used random source IP (not your laptop IP)")
            print("  [*] Open Admin panel to see real-time threat + block workflow")
        print("-" * 70)
        input("\n  Press ENTER to continue...")
    else:
        print("  [!] Invalid choice")
        input("  Press ENTER to continue...")


def generate_random_ip():
    """Return a random IPv4 address string."""
    return ".".join(str(random.randint(1, 254)) for _ in range(4))


def database_status():
    """Show database status"""
    print_banner()
    print("\n[DATABASE STATUS]")
    print("-" * 70)

    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()

        # Count threats
        cursor.execute("SELECT COUNT(*) FROM threat_logs")
        threat_count = cursor.fetchone()[0]

        # Count blocked IPs
        cursor.execute("SELECT COUNT(*) FROM blocked_ips")
        blocked_count = cursor.fetchone()[0]

        # Count users
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]

        print(f"\n  Statistics:")
        print(f"    Total Threats Logged: {threat_count}")
        print(f"    Total Blocked IPs: {blocked_count}")
        print(f"    Total Users: {user_count}")

        print(f"\n  Users:")
        cursor.execute("SELECT username, role FROM users")
        users = cursor.fetchall()
        for username, role in users:
            print(f"    - {username} ({role})")

        print(f"\n  Blocked IPs:")
        cursor.execute("SELECT ip_address, reason FROM blocked_ips LIMIT 10")
        blocked = cursor.fetchall()
        if blocked:
            for ip, reason in blocked:
                print(f"    - {ip}: {reason}")
        else:
            print("    (None)")

        conn.close()
    except Exception as e:
        print(f"  [ERROR] {str(e)}")

    print("\n" + "-" * 70)
    input("  Press ENTER to continue...")

def main():
    while True:
        print_banner()
        print_menu()
        choice = input("  Enter choice: ").strip()

        if choice == "1":
            simulate_attacks()
        elif choice == "2":
            database_status()
        elif choice == "0":
            print("\n  Goodbye!\n")
            break
        else:
            print("  [!] Invalid choice")
            input("  Press ENTER to continue...")

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n\n  [!] Exited by user\n")
        sys.exit(0)







