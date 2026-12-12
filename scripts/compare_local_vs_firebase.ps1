# Compare local dist/ vs live Firebase Hosting
$baseUrl = "https://physical-lab-phanhoangdangkhoa.web.app"
$distDir = "d:\Dowload\Physical lab\dist"
$reportFile = "d:\Dowload\Physical lab\firebase_backup\comparison_report.txt"

$results = @()
$results += "=" * 60
$results += "COMPARISON: Local dist/ vs Firebase Hosting (live)"
$results += "Deploy date: 2026-05-20 | Compare date: $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
$results += "=" * 60
$results += ""

# Get local files
$localFiles = Get-ChildItem "$distDir\assets" -File | Sort-Object Name
$results += "[LOCAL dist/assets] $($localFiles.Count) files"
$results += ""

# Download index.html from live to get asset list
Write-Host "Downloading live index.html..." -ForegroundColor Yellow
try {
    $liveIndex = (Invoke-WebRequest -Uri "$baseUrl/index.html" -UseBasicParsing -TimeoutSec 15).Content
    $liveIndex | Out-File "$env:TEMP\live_index.html" -Encoding UTF8

    # Extract asset filenames from live index
    $liveAssetMatches = [regex]::Matches($liveIndex, '/assets/([^"'']+)')
    $liveAssets = $liveAssetMatches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique | Sort-Object

    # Also get local index
    $localIndex = Get-Content "$distDir\index.html" -Raw
    $localAssetMatches = [regex]::Matches($localIndex, '/assets/([^"'']+)')
    $localAssets = $localAssetMatches | ForEach-Object { $_.Groups[1].Value } | Select-Object -Unique | Sort-Object

    $results += "[LIVE Firebase] $($liveAssets.Count) assets referenced in index.html"
    $results += "[LOCAL dist/]   $($localAssets.Count) assets referenced in index.html"
    $results += ""

    # Compare index.html content
    if ($liveIndex -eq $localIndex) {
        $results += "[INDEX.HTML] IDENTICAL - no changes"
    } else {
        $results += "[INDEX.HTML] DIFFERENT - local has been modified since last deploy"
        # Find differences
        $liveLines = $liveIndex -split "`n"
        $localLines = $localIndex -split "`n"
        if ($liveLines.Count -ne $localLines.Count) {
            $results += "  Lines: Live=$($liveLines.Count), Local=$($localLines.Count)"
        }
    }
    $results += ""

    # --- Compare asset files ---
    $results += "-" * 60
    $results += "ASSET FILE COMPARISON"
    $results += "-" * 60

    # Files in LIVE but not in LOCAL
    $onlyLive = $liveAssets | Where-Object { $localAssets -notcontains $_ }
    if ($onlyLive.Count -gt 0) {
        $results += ""
        $results += "[ONLY ON LIVE - not in local dist/] $($onlyLive.Count) files:"
        foreach ($f in $onlyLive) { $results += "  LIVE-ONLY: $f" }
    } else {
        $results += "[OK] All live assets also exist in local"
    }

    # Files in LOCAL but not in LIVE
    $onlyLocal = $localAssets | Where-Object { $liveAssets -notcontains $_ }
    if ($onlyLocal.Count -gt 0) {
        $results += ""
        $results += "[ONLY LOCAL - not deployed] $($onlyLocal.Count) files:"
        foreach ($f in $onlyLocal) { $results += "  LOCAL-ONLY: $f" }
    } else {
        $results += "[OK] All local assets also exist on live"
    }

    # Files in both - check size difference
    $results += ""
    $results += "-" * 60
    $results += "SIZE COMPARISON (files in both local and live)"
    $results += "-" * 60

    $commonAssets = $liveAssets | Where-Object { $localAssets -contains $_ } | Where-Object { $_ -like "*.js" -or $_ -like "*.css" }
    $sizeOk = 0
    $sizeDiff = 0
    $sizeDetails = @()

    foreach ($asset in $commonAssets) {
        $localPath = "$distDir\assets\$asset"
        if (Test-Path $localPath) {
            $localSize = (Get-Item $localPath).Length

            # Download from live to check size
            try {
                $liveResp = Invoke-WebRequest -Uri "$baseUrl/assets/$asset" -UseBasicParsing -TimeoutSec 20
                $liveSize = $liveResp.RawContentLength
                if ($liveSize -le 0) { $liveSize = $liveResp.Content.Length }

                $diff = [Math]::Abs($localSize - $liveSize)
                $pct = if ($liveSize -gt 0) { [Math]::Round($diff / $liveSize * 100, 1) } else { 0 }

                if ($diff -gt 100) {
                    $sizeDiff++
                    $sizeDetails += "  CHANGED: $asset (live=${liveSize}B, local=${localSize}B, diff=${diff}B = ${pct}%)"
                } else {
                    $sizeOk++
                }
            } catch {
                $sizeDetails += "  SKIP (download error): $asset"
            }
        }
    }

    $results += "Identical: $sizeOk files"
    $results += "Changed:   $sizeDiff files"
    if ($sizeDetails.Count -gt 0) {
        $results += ""
        foreach ($d in $sizeDetails) { $results += $d }
    }

} catch {
    $results += "ERROR: Cannot reach live site: $_"
}

# Save report
$results | Out-File $reportFile -Encoding UTF8
$results | ForEach-Object { Write-Host $_ }
Write-Host ""
Write-Host "Report saved: $reportFile" -ForegroundColor Cyan
