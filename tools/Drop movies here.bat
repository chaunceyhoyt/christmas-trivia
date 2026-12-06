@echo off
rem Drag movie files or movie folders onto this file. It makes 3 versions of each picture, sound and clip.
rem pushd (not cd) so this also works when the game folder is on a network drive (\\server\share).
pushd "%~dp0"
set PY=python
where py >nul 2>nul && set PY=py
%PY% --version >nul 2>nul || (
  echo.
  echo Python isn't installed on this computer ^(or Windows can't find it^).
  echo Install it: open Command Prompt and run   winget install Python.Python.3.12
  echo or get it from python.org and tick "Add python.exe to PATH" on the first screen.
  echo If it says "Microsoft Store": Settings, Apps, Advanced app settings, App execution aliases,
  echo and turn off python.exe and python3.exe.
  echo Then close this window and try again.
  echo.
  pause
  exit /b 1
)
%PY% drop_movie.py %*
echo.
pause
