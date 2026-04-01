import re
import os

# Get the current working directory
cwd = os.getcwd()
main_py_path = os.path.join(cwd, 'server', 'main.py')

print(f"Fixing: {main_py_path}")

# Read the file
with open(main_py_path, 'r') as f:
    content = f.read()

# Fix simulate_attack endpoint - add Request parameter and pass IP
old_simulate = '''# Simulate a random attack (for testing/demo)
@app.post("/simulate-attack")
def simulate_attack(db: Session = Depends(get_db)):
    """Simulate a random attack for testing purposes"""
    attack = AttackSimulator.simulate_random_attack()'''

new_simulate = '''# Simulate a random attack (for testing/demo)
@app.post("/simulate-attack")
def simulate_attack(request: Request, db: Session = Depends(get_db)):
    """Simulate a random attack for testing purposes"""
    ip = request.client.host
    attack = AttackSimulator.simulate_random_attack(ip)'''

content = content.replace(old_simulate, new_simulate)

# Fix detect_sql_injection endpoint - add Request and use real IP if not provided
old_sql = '''# Detect SQL Injection attack
@app.post("/detect/sql-injection")
def detect_sql_injection(user_input: str, ip_address: str = None, db: Session = Depends(get_db)):
    """Detect SQL Injection attacks in user input"""
    attack = AttackSimulator.detect_sql_injection(user_input, ip_address)'''

new_sql = '''# Detect SQL Injection attack
@app.post("/detect/sql-injection")
def detect_sql_injection(user_input: str, request: Request, ip_address: str = None, db: Session = Depends(get_db)):
    """Detect SQL Injection attacks in user input"""
    if not ip_address:
        ip_address = request.client.host
    attack = AttackSimulator.detect_sql_injection(user_input, ip_address)'''

content = content.replace(old_sql, new_sql)

# Fix detect_xss endpoint - add Request and use real IP if not provided
old_xss = '''# Detect XSS attack
@app.post("/detect/xss")
def detect_xss(user_input: str, ip_address: str = None, db: Session = Depends(get_db)):
    """Detect XSS attacks in user input"""
    attack = AttackSimulator.detect_xss(user_input, ip_address)'''

new_xss = '''# Detect XSS attack
@app.post("/detect/xss")
def detect_xss(user_input: str, request: Request, ip_address: str = None, db: Session = Depends(get_db)):
    """Detect XSS attacks in user input"""
    if not ip_address:
        ip_address = request.client.host
    attack = AttackSimulator.detect_xss(user_input, ip_address)'''

content = content.replace(old_xss, new_xss)

# Write the fixed file
with open(main_py_path, 'w') as f:
    f.write(content)

print("SUCCESS! Fixed all endpoints to use real client IP (127.0.0.1)")
