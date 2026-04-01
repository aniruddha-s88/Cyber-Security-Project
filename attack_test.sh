#!/bin/bash
# CyberIDS Quick Attack Tester for Mac/Linux
# Usage: bash attack_test.sh

BACKEND="http://127.0.0.1:8000"  # Change to http://192.168.1.100:8000 for other laptop
ATTACKER_IP="127.0.0.1"           # Change to 192.168.1.50 for other laptop

echo "========================================="
echo "  CyberIDS Attack Simulator"
echo "========================================="
echo ""

# Function to print with color
print_test() {
    echo -e "\n\033[1;36m[TEST] $1\033[0m"
}

# SQL Injection Test
print_test "SQL Injection Attack"
curl -X POST "$BACKEND/detect/sql-injection?user_input=admin'%20OR%20'1'='1&ip_address=$ATTACKER_IP" 2>/dev/null | python -m json.tool

# XSS Test
print_test "XSS Attack"
curl -X POST "$BACKEND/detect/xss?user_input=%3Cscript%3Ealert('xss')%3C/script%3E&ip_address=$ATTACKER_IP" 2>/dev/null | python -m json.tool

# Random Attack
print_test "Random Attack (Type 1)"
curl -X POST "$BACKEND/simulate-attack" 2>/dev/null | python -m json.tool

print_test "Random Attack (Type 2)"
curl -X POST "$BACKEND/simulate-attack" 2>/dev/null | python -m json.tool

# DoS Simulation
print_test "DoS Attack (50 rapid requests)"
for i in {1..50}; do
    curl -X POST "$BACKEND/simulate-attack" 2>/dev/null &
done
wait

echo -e "\n\033[1;32m[SUCCESS] All attacks complete!\033[0m"
echo "Check admin dashboard at http://localhost:3000"
