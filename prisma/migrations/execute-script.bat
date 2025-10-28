@echo off
REM ==========================================================
REM  Script pour exécuter tous les fichiers .sql du dossier ./sql
REM ==========================================================

setlocal enabledelayedexpansion

REM === Configuration de la connexion PostgreSQL ===
set PGUSER=postgres
set PGPASSWORD=postgres
set PGDATABASE=assime
set PGHOST=localhost
set PGPORT=5432

echo 🚀 Démarrage de l'exécution des scripts SQL...
echo.

REM === Boucle sur chaque fichier .sql ===
for %%F in ("*.sql") do (
    echo  Exécution de : %%~nxF
        "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U %PGUSER% -h %PGHOST% -p %PGPORT% -d %PGDATABASE% -f "%%F"
    
    if !ERRORLEVEL! neq 0 (
        echo  Erreur lors de l'exécution decd %%~nxF
        echo Arrêt du script.
        exit /b !ERRORLEVEL!
    ) else (
        echo  %%~nxF exécuté avec succès !
        echo.
    )
)

echo ==========================================================
echo  Tous les fichiers SQL ont été exécutés avec succès !
echo ==========================================================

pause
