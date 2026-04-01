@echo off
REM CyberIDS Quick Attack Tester for Windows
REM Usage: attack_test.bat

setlocal enabledelayedexpansion

set BACKEND=http://127.0.0.1:8000
set ATTACKER_IP=127.0.0.1

echo.
echo =========================================
echo   CyberIDS Attack Simulator (Windows)
echo =========================================
echo.

REM SQL Injection Test
echo [TEST] SQL Injection Attack
curl -X POST "%BACKEND%/detect/sql-injection?user_input=admin'%%20OR%%20'1'='1&ip_address=%ATTACKER_IP%"
echo.
echo.

REM XSS Test
echo [TEST] XSS Attack
curl -X POST "%BACKEND%/detect/xss?user_input=%%3Cscript%%3Ealert('xss')%%3C/script%%3E&ip_address=%ATTACKER_IP%"
echo.
echo.

REM Random Attack Tests
echo [TEST] Random Attack 1
curl -X POST "%BACKEND%/simulate-attack"
echo.
echo.

echo [TEST] Random Attack 2
curl -X POST "%BACKEND%/simulate-attack"
echo.
echo.

REM DoS Simulation (Run 50 requests in parallel)
echo [TEST] DoS Attack - Sending 50 rapid requests...
for /L %%i in (1,1,50) do (
    start /B curl -X POST "%BACKEND%/simulate-attack"
)

timeout /t 3 /nobreak

echo.
echo [SUCCESS] All attacks complete!
echo Check admin dashboard at http://localhost:3000
echo.
pause
