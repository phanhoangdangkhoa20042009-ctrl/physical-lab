$projectId = "physical-lab-hydro-2026"
$baseUrl = "https://physical-lab-phanhoangdangkhoa.web.app"
$outputDir = "d:\Dowload\Physical lab\firebase_backup"
$distDir = "d:\Dowload\Physical lab\dist"

Write-Host "=== FIREBASE RECOVERY - Physical Lab ===" -ForegroundColor Cyan

# Create output dirs
New-Item -ItemType Directory -Force -Path "$outputDir\hosting\assets" | Out-Null
New-Item -ItemType Directory -Force -Path "$outputDir\firestore" | Out-Null

# ---- PART 1: Copy local dist/ to backup ----
Write-Host "[1] Copying local dist/ to backup..." -ForegroundColor Yellow
if (Test-Path "$distDir\assets") {
    Copy-Item "$distDir\*" -Destination "$outputDir\hosting" -Recurse -Force
    $count = (Get-ChildItem "$distDir\assets" -File).Count
    Write-Host "    OK: $count files copied from local dist/" -ForegroundColor Green
} else {
    Write-Host "    SKIP: No local dist/ found" -ForegroundColor Gray
}

# ---- PART 2: Download live Firebase Hosting assets ----
Write-Host "[2] Downloading assets from live Firebase Hosting..." -ForegroundColor Yellow

$indexHtml = ""
try {
    $resp = Invoke-WebRequest -Uri "$baseUrl/index.html" -UseBasicParsing -TimeoutSec 15
    $indexHtml = $resp.Content
    $indexHtml | Out-File "$outputDir\hosting\index.html" -Encoding UTF8
    Write-Host "    OK: Downloaded index.html" -ForegroundColor Green
} catch {
    Write-Host "    ERR: Cannot reach $baseUrl - $($_.Exception.Message)" -ForegroundColor Red
}

if ($indexHtml -ne "") {
    # Extract JS/CSS filenames
    $matches = [regex]::Matches($indexHtml, '/assets/([^"'']+\.(js|css))')
    $refs = $matches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique

    Write-Host "    Found $($refs.Count) asset references in index.html" -ForegroundColor Gray

    $ok = 0
    $fail = 0
    foreach ($ref in $refs) {
        $url = "$baseUrl/assets/$ref"
        $dest = "$outputDir\hosting\assets\$ref"
        # Create subdir if needed
        $destDir = Split-Path $dest -Parent
        if (-not (Test-Path $destDir)) {
            New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        }
        try {
            Invoke-WebRequest -Uri $url -OutFile $dest -UseBasicParsing -TimeoutSec 30
            $ok++
        } catch {
            $fail++
            Write-Host "    FAIL: $ref" -ForegroundColor Red
        }
    }
    Write-Host "    OK: $ok downloaded, $fail failed" -ForegroundColor Green
}

# ---- PART 3: Export Firestore via REST API ----
Write-Host "[3] Checking Firestore via Firebase CLI..." -ForegroundColor Yellow

# Try firebase firestore commands available in v15
$fsResult = & firebase firestore:databases:list --project $projectId 2>&1
Write-Host "    Firestore databases: $fsResult" -ForegroundColor Gray

# Try to list collections using REST
Write-Host "    Note: Full Firestore export requires gcloud CLI or Firebase Console" -ForegroundColor Yellow
Write-Host "    URL: https://console.firebase.google.com/project/physical-lab-hydro-2026/firestore" -ForegroundColor Cyan

# ---- PART 4: List Firebase Storage ----
Write-Host "[4] Checking Firebase Storage..." -ForegroundColor Yellow
$storResult = & firebase storage:buckets:list --project $projectId 2>&1
Write-Host "    $storResult" -ForegroundColor Gray

# ---- SUMMARY ----
Write-Host "" 
Write-Host "=== RECOVERY COMPLETE ===" -ForegroundColor Cyan
Write-Host "Backup location: $outputDir" -ForegroundColor White
$totalFiles = (Get-ChildItem $outputDir -Recurse -File -ErrorAction SilentlyContinue).Count
Write-Host "Total files saved: $totalFiles" -ForegroundColor Green
Write-Host ""
Write-Host "IMPORTANT NOTE:" -ForegroundColor Yellow
Write-Host "  - Firebase Hosting only stores BUILT files (minified JS/CSS)" -ForegroundColor Yellow
Write-Host "  - TypeScript source .tsx/.ts are NOT recoverable from Firebase" -ForegroundColor Yellow
Write-Host "  - Your src/ folder still exists at D:\Dowload\Physical lab\src\" -ForegroundColor Green
Write-Host "  - For Firestore DB: go to Firebase Console > Export" -ForegroundColor Cyan
