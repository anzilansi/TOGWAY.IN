Add-Type -AssemblyName System.Drawing

$width = 3840
$height = 2160

$bmp = New-Object System.Drawing.Bitmap $width, $height
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit

# 1. Background Wall: Bright, Clear, Well-Lit Studio Boutique Interior
$rect = New-Object System.Drawing.Rectangle 0, 0, $width, $height
$brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush $rect, ([System.Drawing.Color]::FromArgb(250, 249, 246)), ([System.Drawing.Color]::FromArgb(230, 225, 215)), 45.0
$g.FillRectangle($brush, $rect)
$brush.Dispose()

# Floor Horizon (Modern architectural studio depth)
$floorRect = New-Object System.Drawing.Rectangle 0, 1680, $width, 480
$floorBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush $floorRect, ([System.Drawing.Color]::FromArgb(215, 208, 196)), ([System.Drawing.Color]::FromArgb(180, 172, 158)), 90.0
$g.FillRectangle($floorBrush, $floorRect)
$floorBrush.Dispose()

$penLine = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(75, 160, 150, 140)), 3
$g.DrawLine($penLine, 0, 1680, $width, 1680)
$penLine.Dispose()

# Overhead Studio Spotlight on Upper Boutique Wall
$path = New-Object System.Drawing.Drawing2D.GraphicsPath
$path.AddEllipse(400, -200, 3040, 1800)
$pbg = New-Object System.Drawing.Drawing2D.PathGradientBrush $path
$pbg.CenterColor = [System.Drawing.Color]::FromArgb(210, 255, 255, 255)
$pbg.SurroundColors = @([System.Drawing.Color]::FromArgb(0, 245, 240, 230))
$g.FillEllipse($pbg, 400, -200, 3040, 1800)
$pbg.Dispose()
$path.Dispose()

# 2. Background Logo: Scaled-Down, Well-Proportioned, Unobstructed, Solid Crisp Black (#000000)
# Exactly matching signboard typography and lettering
$solidBlack = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(255, 0, 0, 0)) # #000000
$shadowBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(35, 0, 0, 0))
$tagBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(160, 71, 85, 105))

$sf = New-Object System.Drawing.StringFormat
$sf.Alignment = [System.Drawing.StringAlignment]::Center

# Scaled-down, well-proportioned fonts
$shieldFont = [System.Drawing.Font]::new("Times New Roman", [float]96, [System.Drawing.FontStyle]::Bold)
$serifFont = [System.Drawing.Font]::new("Times New Roman", [float]82, [System.Drawing.FontStyle]::Bold)
$sansFont = [System.Drawing.Font]::new("Arial", [float]24, [System.Drawing.FontStyle]::Regular)
$smallFont = [System.Drawing.Font]::new("Arial", [float]16, [System.Drawing.FontStyle]::Bold)

# Geometric Shield Symbol (Scaled-down, upper wall at y=150)
$g.DrawString("T", $shieldFont, $shadowBrush, [float]1922, [float]152, $sf)
$g.DrawString("T", $shieldFont, $solidBlack, [float]1920, [float]150, $sf)

# Brand Name: "TOG WAY" (Solid Crisp Black #000000, exact bold serif)
$g.DrawString("T O G   W A Y", $serifFont, $shadowBrush, [float]1922, [float]272, $sf)
$g.DrawString("T O G   W A Y", $serifFont, $solidBlack, [float]1920, [float]270, $sf)

# Subtitle: "UNISEX CLOTHING STORE" (Solid Crisp Black #000000, exact uppercase tracking)
$g.DrawString("U N I S E X   C L O T H I N G   S T O R E", $sansFont, $shadowBrush, [float]1921, [float]391, $sf)
$g.DrawString("U N I S E X   C L O T H I N G   S T O R E", $sansFont, $solidBlack, [float]1920, [float]390, $sf)

# Boutique Wall Accent Line (Well above products, at y=465)
$g.DrawString("PREMIUM UNISEX COLLECTION • 8K COMMERCIAL DISPLAY", $smallFont, $tagBrush, [float]1920, [float]465, $sf)

# 3. Helper Function to Draw Bordered Clothing Products with Soft Shadow
function Draw-BorderedProduct($imgPath, $x, $y, $w, $h, $label, $sublabel, $isHero) {
    if (Test-Path $imgPath) {
        $img = [System.Drawing.Image]::FromFile($imgPath)
        
        # Multi-layer Realistic Soft Drop Shadow
        for ($s = 28; $s -ge 4; $s -= 4) {
            $shadowAlpha = [int](70 / ($s / 3.5))
            $sBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb($shadowAlpha, 15, 23, 42))
            $g.FillRectangle($sBrush, ($x - $s + 4), ($y - $s + 22), ($w + $s * 2), ($h + $s * 2))
            $sBrush.Dispose()
        }

        # Draw clothing image
        $destRect = New-Object System.Drawing.Rectangle $x, $y, $w, $h
        $g.DrawImage($img, $destRect)
        $img.Dispose()

        # Bottom Gradient Overlay for typography contrast
        $gradRect = New-Object System.Drawing.Rectangle $x, ($y + $h - 260), $w, 260
        $gradBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush $gradRect, ([System.Drawing.Color]::FromArgb(0, 0, 0, 0)), ([System.Drawing.Color]::FromArgb(215, 15, 23, 42)), 90.0
        $g.FillRectangle($gradBrush, $gradRect)
        $gradBrush.Dispose()

        # Product Label
        $pTitleFont = [System.Drawing.Font]::new("Arial", [float]28, [System.Drawing.FontStyle]::Bold)
        $pSubFont = [System.Drawing.Font]::new("Arial", [float]18, [System.Drawing.FontStyle]::Regular)
        $whiteBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::White)
        $goldBrush = New-Object System.Drawing.SolidBrush ([System.Drawing.Color]::FromArgb(253, 230, 138))
        
        $g.DrawString($label, $pTitleFont, $whiteBrush, [float]($x + 35), [float]($y + $h - 120))
        $g.DrawString($sublabel, $pSubFont, $goldBrush, [float]($x + 35), [float]($y + $h - 70))

        # CRISP, WELL-DEFINED OUTER BORDER
        # 1. Outer Dark Separation Hairline (ensures clean edge against bright wall)
        $outerBorderPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(90, 15, 23, 42)), 3
        $g.DrawRectangle($outerBorderPen, ($x - 3), ($y - 3), ($w + 6), ($h + 6))
        $outerBorderPen.Dispose()

        # 2. Pure Crisp White Border (8px / 10px - separates cleanly without hiding background)
        [float]$bThick = if ($isHero) { 10.0 } else { 8.0 }
        $whiteBorderPen = [System.Drawing.Pen]::new([System.Drawing.Color]::White, $bThick)
        $g.DrawRectangle($whiteBorderPen, $x, $y, $w, $h)
        $whiteBorderPen.Dispose()

        # 3. Inner Gold Accent Hairline
        $innerPen = New-Object System.Drawing.Pen ([System.Drawing.Color]::FromArgb(180, 212, 175, 55)), 2
        $inset = [int]($bThick / 2 + 1)
        $g.DrawRectangle($innerPen, ($x + $inset), ($y + $inset), ($w - $inset * 2), ($h - $inset * 2))
        $innerPen.Dispose()
    }
}

# 4. Render Foreground Products Starting at y=880 (Hero at y=830)
# Leaving 365px of completely clear space under the background logo!

# Left: Tailored Casual Shirt
Draw-BorderedProduct "images\minimal_shirt.jpg" 420 880 860 1180 "TAILORED CASUAL SHIRT" "100% COMBED COTTON" $false

# Center: Heavyweight Unisex Hoodie (Hero)
Draw-BorderedProduct "images\streetwear_hoodie.jpg" 1440 830 960 1240 "HEAVYWEIGHT UNISEX HOODIE" "380 GSM FLEECE • ARCHITECTURAL DRAPE" $true

# Right: Relaxed Pleated Trousers
Draw-BorderedProduct "images\relaxed_trousers.jpg" 2560 880 860 1180 "RELAXED PLEATED TROUSERS" "STRUCTURED TAILORED DRAPE" $false

# 5. Save at Ultra-High Quality JPEG (Quality 96)
$encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$encoderParams = New-Object System.Drawing.Imaging.EncoderParameters 1
$encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality, [long]96)

$targetFiles = @(
    "images\togway_commercial_banner.jpg",
    "frontend\public\images\togway_commercial_banner.jpg",
    "public\images\togway_commercial_banner.jpg",
    "assets\togway_commercial_banner.jpg"
)

foreach ($f in $targetFiles) {
    $dir = Split-Path $f
    if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force }
    $bmp.Save($f, $encoder, $encoderParams)
    Write-Output "Saved: $f"
}

$g.Dispose()
$bmp.Dispose()
Write-Output "Updated commercial display rendering complete!"
