@echo off
cd /d "%~dp0"
where python >nul 2>nul
if errorlevel 1 (py -3 geo-serve.py 8765 --survey) else (python geo-serve.py 8765 --survey)
if errorlevel 1 pause
