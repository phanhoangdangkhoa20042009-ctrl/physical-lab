
$scientists = @(
    @{id = 'newton'; url = "https://upload.wikimedia.org/wikipedia/commons/3/3b/Portrait_of_Sir_Isaac_Newton%2C_1689.jpg" },
    @{id = 'einstein'; url = "https://upload.wikimedia.org/wikipedia/commons/d/d3/Albert_Einstein_Head.jpg" },
    @{id = 'galileo'; url = "https://upload.wikimedia.org/wikipedia/commons/c/c2/Galileo.arp.300pix.jpg" },
    @{id = 'maxwell'; url = "https://upload.wikimedia.org/wikipedia/commons/5/57/James_Clerk_Maxwell.png" },
    @{id = 'faraday'; url = "https://upload.wikimedia.org/wikipedia/commons/8/88/M_Faraday_Th_Phillips_oil_1842.jpg" },
    @{id = 'planck'; url = "https://upload.wikimedia.org/wikipedia/commons/a/a7/Max_Planck_1933.jpg" },
    @{id = 'curie'; url = "https://upload.wikimedia.org/wikipedia/commons/7/7e/Marie_Curie_c1920.jpg" },
    @{id = 'bohr'; url = "https://upload.wikimedia.org/wikipedia/commons/6/6d/Niels_Bohr.jpg" },
    @{id = 'feynman'; url = "https://upload.wikimedia.org/wikipedia/commons/0/0a/Richard_Feynman_Nobel.jpg" },
    @{id = 'hawking'; url = "https://upload.wikimedia.org/wikipedia/commons/e/eb/Stephen_Hawking.StarChild.jpg" }
)

$destDir = "public/assets/scientists"
$placeholder = "public/assets/events/placeholder.png"

foreach ($s in $scientists) {
    $filename = "$($s.id).jpg"
    $filepath = Join-Path $destDir $filename
    
    Write-Host "Downloading $($s.id)..."
    try {
        Invoke-WebRequest -Uri $s.url -OutFile $filepath -UserAgent "PhysicalLabApp/1.0 (admin@physicallab.local)" -ErrorAction Stop
    }
    catch {
        Write-Host "Failed to download $($s.id). Error: $_"
        Copy-Item $placeholder $filepath -Force
    }
}
