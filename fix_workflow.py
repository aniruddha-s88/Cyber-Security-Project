# Read the file
with open('workflow_attack_analytics.py', 'r') as f:
    content = f.read()

# Remove explicit ip_address parameter since endpoints now auto-capture it
old_line = '''                    params={"user_input": attack['input'], "ip_address": TARGET_IP}'''
new_line = '''                    params={"user_input": attack['input']}'''

content = content.replace(old_line, new_line)

# Write back
with open('workflow_attack_analytics.py', 'w') as f:
    f.write(content)

print("Updated workflow script - endpoints now auto-capture real IP")
