@echo off
REM ==========================================================
REM  Script simple pour exécuter createTable.sql
REM ==========================================================

echo 🚀 Exécution du script createTable.sql...
echo.

REM === Configuration de la connexion PostgreSQL ===
set PGUSER=postgres
set PGPASSWORD=postgres
set PGDATABASE=assime
set PGHOST=localhost
set PGPORT=5432

REM === Vérification de l'existence de psql ===
where psql >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo ❌ PostgreSQL n'est pas dans le PATH
    echo Tentative avec le chemin complet...
    
    REM Essayer avec PostgreSQL 11
    "C:\Program Files\PostgreSQL\11\bin\psql.exe" -U %PGUSER% -h %PGHOST% -p %PGPORT% -d %PGDATABASE% -f "add_statut_to_formule.sql"
    if %ERRORLEVEL% neq 0 (
        echo ❌ Erreur avec PostgreSQL 11
        echo Tentative avec PostgreSQL 16...
        "C:\Program Files\PostgreSQL\16\bin\psql.exe" -U %PGUSER% -h %PGHOST% -p %PGPORT% -d %PGDATABASE% -f "add_statut_to_formule.sql"
        if %ERRORLEVEL% neq 0 (
            echo ❌ Erreur avec PostgreSQL 16
            echo Vérifiez que PostgreSQL est installé et que la base de données 'assime' existe
            pause
            exit /b 1
        )
    )
) else (
    echo ✅ PostgreSQL trouvé dans le PATH
    psql -U %PGUSER% -h %PGHOST% -p %PGPORT% -d %PGDATABASE% -f "add_statut_to_formule.sql"
)

if %ERRORLEVEL% equ 0 (
    echo.
    echo ==========================================================
    echo ✅ Script exécuté avec succès !
    echo ==========================================================
) else (
    echo.
    echo ==========================================================
    echo ❌ Erreur lors de l'exécution du script
    echo ==========================================================
)

echo.
pause

