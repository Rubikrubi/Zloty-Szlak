@echo off
cd /d "%~dp0"
if exist "Windows\ZlotySzlak.exe" (
  start "" "Windows\ZlotySzlak.exe"
) else if exist "dist\index.html" (
  start "" "dist\index.html"
) else (
  start "" "https://rubikrubi.github.io/Zloty-Szlak/"
)
