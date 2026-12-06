@echo off
rem Double-click to put the release year on every movie folder and file in your Trivia Media folder
rem (Aladdin\aladdin_1.png becomes Aladdin (1992)\aladdin-1992_1.png). It shows what it will do and asks first.
cd /d "%~dp0"
set PY=python
where py >nul 2>nul && set PY=py
%PY% add_years.py %*
echo.
pause
