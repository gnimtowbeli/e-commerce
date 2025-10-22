# ==========================================================
# Script PowerShell pour exécuter createTable.sql
# ==========================================================

Write-Host "🚀 Exécution du script createTable.sql..." -ForegroundColor Green
Write-Host ""

# Configuration de la connexion PostgreSQL
$env:PGUSER = "postgres"
$env:PGPASSWORD = "postgres"
$env:PGDATABASE = "assime"
$env:PGHOST = "localhost"
$env:PGPORT = "5432"

# Chemins possibles pour psql
$psqlPaths = @(
    "psql",  # Dans le PATH
    "C:\Program Files\PostgreSQL\11\bin\psql.exe",
    "C:\Program Files\PostgreSQL\16\bin\psql.exe",
    "C:\Program Files\PostgreSQL\12\bin\psql.exe",
    "C:\Program Files\PostgreSQL\13\bin\psql.exe",
    "C:\Program Files\PostgreSQL\14\bin\psql.exe",
    "C:\Program Files\PostgreSQL\15\bin\psql.exe"
)

$psqlFound = $false
$psqlPath = ""

# Rechercher psql
foreach ($path in $psqlPaths) {
    try {
        if ($path -eq "psql") {
            $result = Get-Command psql -ErrorAction SilentlyContinue
            if ($result) {
                $psqlPath = "psql"
                $psqlFound = $true
                Write-Host "✅ PostgreSQL trouvé dans le PATH" -ForegroundColor Green
                break
            }
        } else {
            if (Test-Path $path) {
                $psqlPath = $path
                $psqlFound = $true
                Write-Host "✅ PostgreSQL trouvé à: $path" -ForegroundColor Green
                break
            }
        }
    } catch {
        continue
    }
}

if (-not $psqlFound) {
    Write-Host "❌ PostgreSQL non trouvé. Vérifiez l'installation." -ForegroundColor Red
    Read-Host "Appuyez sur Entrée pour quitter"
    exit 1
}

# Exécuter le script
Write-Host "📝 Exécution du script SQL..." -ForegroundColor Yellow

try {
    $arguments = @(
        "-U", $env:PGUSER,
        "-h", $env:PGHOST,
        "-p", $env:PGPORT,
        "-d", $env:PGDATABASE,
        "-f", "createTable.sql"
    )
    
    if ($psqlPath -eq "psql") {
        & $psqlPath $arguments
    } else {
        & $psqlPath $arguments
    }
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host ""
        Write-Host "==========================================================" -ForegroundColor Green
        Write-Host "✅ Script exécuté avec succès !" -ForegroundColor Green
        Write-Host "==========================================================" -ForegroundColor Green
    } else {
        Write-Host ""
        Write-Host "==========================================================" -ForegroundColor Red
        Write-Host "❌ Erreur lors de l'exécution du script" -ForegroundColor Red
        Write-Host "==========================================================" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Erreur: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Read-Host "Appuyez sur Entrée pour quitter"

