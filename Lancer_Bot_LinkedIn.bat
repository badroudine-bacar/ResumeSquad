@echo off
rem ====================================================================
rem ResumeSquad - Radar & Preparation Dossiers Europe (Hors France)
rem Mode 0 Envoi Auto : Toutes offres de stage valides -> CV + Lettre + Discord + Supabase
rem ====================================================================
chcp 65001 >nul
cd /d "%~dp0"

:menu
echo ====================================================================
echo    ResumeSquad - Stages Europe [Mode Preparation - 0 Envoi Auto]
echo    Couverture : Multi-Hubs (Suisse, UK, NL, DE, BE, LU, IE, SE, ES + UE) [France Exclue]
echo    Sources    : LinkedIn Multi-Hubs (7j sans doublon) + Greenhouse + Lever + Ashby API
echo    Sortie     : Toutes offres PASS -> CV + Lettre PDF + Contact RH + Discord + Supabase
echo ====================================================================

rem 1. Verification de Python (support python et py launcher)
set "PY_CMD=python"
python --version >nul 2>&1
if errorlevel 1 (
    py --version >nul 2>&1
    if not errorlevel 1 (
        set "PY_CMD=py"
    ) else (
        echo.
        echo [ERREUR] Python n'est pas detecte dans votre PATH sur ce PC !
        echo Veuillez installer Python 3.10+ depuis python.org en cochant "Add Python to PATH".
        echo.
        pause
        exit /b 1
    )
)

rem 2. Verification automatique des dependances (pour nouveaux PC)
%PY_CMD% -c "import playwright, reportlab, google.genai" >nul 2>&1
if errorlevel 1 (
    echo.
    echo [*] Configuration initiale detectee sur cette machine...
    %PY_CMD% -m pip install -r backend\requirements.txt
    %PY_CMD% -m playwright install chromium
    echo [OK] Environnement configure avec succes !
    echo.
)

rem 3. Verification du fichier .env
if not exist "backend\.env" if not exist ".env" if exist "backend\.env.example" (
    copy "backend\.env.example" "backend\.env" >nul
    echo [INFO] Fichier backend\.env initialise depuis le template.
)

rem 4. Verification de la session LinkedIn
set HAS_SESSION=1
if not exist "backend\data\cookies.json" if not exist "backend\data\linkedin_user_profile\Default" set HAS_SESSION=0
if "%HAS_SESSION%"=="0" (
    echo [INFO] Aucune session LinkedIn detectee. Utilisez [3] pour vous connecter une premiere fois.
    echo.
)

echo.
echo  [1] SCAN COMPLET 7 JOURS MULTI-HUBS [Recommande : Suisse/UK/NL/DE/BE/LU/SE/IE/ES + Greenhouse/Lever/Ashby]
echo  [2] SCAN RATTRAPAGE TOTAL [Toutes offres actives sans limite de date + Greenhouse/Lever/Ashby]
echo  [3] Connexion / Verification Session LinkedIn [Fenetre ouverte]
echo  [4] Lancer le Dashboard Web ResumeSquad [http://localhost:3000]
echo  [0] Quitter
echo.
set "choice="
set /p choice="Votre choix (0-4) : "

if "%choice%"=="1" (
    echo.
    echo ====================================================================
    echo  [ETAPE 1/2] Scan Multi-Hubs 7 Jours LinkedIn [Suisse + UK + UE Hors-France]
    echo  Zero doublon via Supabase/cache -> CV + Lettre + Contact RH + Discord [0 envoi auto]
    echo ====================================================================
    %PY_CMD% backend\run_linkedin_easy_apply.py --once --all-jobs --exhaustive --prepare-only --location "Europe" --keywords "all" --time-filter week --max-apps 250 --exclude-france --allow-high-competition
    echo.
    echo ====================================================================
    echo  [ETAPE 2/2] Scan Startups & Licornes IA Europe [Greenhouse + Lever + Ashby API]
    echo ====================================================================
    %PY_CMD% backend\run_ats_boards.py --prepare-only --max-apps 150
    echo.
    echo [OK] Scan Complet 7 Jours termine ! Dossiers prets dans backend\output\, Discord et Supabase.
    pause
    goto menu
)
if "%choice%"=="2" (
    echo.
    echo ====================================================================
    echo  [ETAPE 1/2] Scan Rattrapage Total LinkedIn [Toutes offres actives, Multi-Hubs]
    echo ====================================================================
    %PY_CMD% backend\run_linkedin_easy_apply.py --once --all-jobs --exhaustive --prepare-only --location "Europe" --keywords "all" --time-filter all --max-apps 350 --exclude-france --allow-high-competition
    echo.
    echo ====================================================================
    echo  [ETAPE 2/2] Scan Startups & Licornes IA Europe [Greenhouse + Lever + Ashby API]
    echo ====================================================================
    %PY_CMD% backend\run_ats_boards.py --prepare-only --max-apps 150
    echo.
    echo [OK] Scan Rattrapage Total termine !
    pause
    goto menu
)
if "%choice%"=="3" (
    echo.
    echo [*] Ouverture du navigateur Chromium pour connexion LinkedIn...
    %PY_CMD% backend\run_linkedin_easy_apply.py --login
    echo.
    pause
    goto menu
)
if "%choice%"=="4" (
    echo.
    echo [*] Demarrage du serveur web local Next.js...
    pushd "%~dp0frontend"
    call npm run dev
    popd
    echo.
    pause
    goto menu
)
if "%choice%"=="0" (
    exit /b 0
)

echo.
echo [!] Choix "%choice%" non reconnu. Veuillez choisir 0, 1, 2, 3 ou 4.
echo.
pause
goto menu
