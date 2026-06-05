# Generates PNG icons for the Chrome extension (16, 48, 128 px)
Add-Type -AssemblyName System.Drawing

$iconDir = Join-Path $PSScriptRoot "icons"
if (-not (Test-Path $iconDir)) { New-Item -ItemType Directory -Path $iconDir | Out-Null }

function New-ExtensionIcon {
    param([int]$Size, [string]$OutputPath)

    $bmp = New-Object System.Drawing.Bitmap $Size, $Size
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $g.Clear([System.Drawing.Color]::FromArgb(13, 17, 23))

    # Green rounded phone body
    $green = [System.Drawing.Color]::FromArgb(63, 185, 80)
    $darkGreen = [System.Drawing.Color]::FromArgb(35, 134, 54)
    $brush = New-Object System.Drawing.Drawing2D.LinearGradientBrush (
        [System.Drawing.Rectangle]::new([int]($Size * 0.2), [int]($Size * 0.1), [int]($Size * 0.6), [int]($Size * 0.8)),
        $darkGreen, $green, 45
    )

    $radius = [int]($Size * 0.12)
    $rect = [System.Drawing.Rectangle]::new([int]($Size * 0.22), [int]($Size * 0.12), [int]($Size * 0.56), [int]($Size * 0.76))
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc($rect.X, $rect.Y, $radius * 2, $radius * 2, 180, 90)
    $path.AddArc($rect.Right - $radius * 2, $rect.Y, $radius * 2, $radius * 2, 270, 90)
    $path.AddArc($rect.Right - $radius * 2, $rect.Bottom - $radius * 2, $radius * 2, $radius * 2, 0, 90)
    $path.AddArc($rect.X, $rect.Bottom - $radius * 2, $radius * 2, $radius * 2, 90, 90)
    $path.CloseFigure()
    $g.FillPath($brush, $path)

    # Screen highlight
    $screenBrush = [System.Drawing.Brushes]::FromArgb(30, 255, 255, 255)
    $screenRect = [System.Drawing.Rectangle]::new([int]($Size * 0.3), [int]($Size * 0.22), [int]($Size * 0.4), [int]($Size * 0.42))
    $g.FillRectangle($screenBrush, $screenRect)

    # Play triangle (gaming symbol)
    $playSize = [int]($Size * 0.18)
    $cx = [int]($Size * 0.5)
    $cy = [int]($Size * 0.43)
    $playBrush = [System.Drawing.Brushes]::White
    $points = @(
        [System.Drawing.Point]::new($cx - [int]($playSize * 0.35), $cy - [int]($playSize * 0.5)),
        [System.Drawing.Point]::new($cx - [int]($playSize * 0.35), $cy + [int]($playSize * 0.5)),
        [System.Drawing.Point]::new($cx + [int]($playSize * 0.55), $cy)
    )
    $g.FillPolygon($playBrush, $points)

    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bmp.Dispose()
    $brush.Dispose()
    $path.Dispose()
}

New-ExtensionIcon -Size 16  -OutputPath (Join-Path $iconDir "icon16.png")
New-ExtensionIcon -Size 48  -OutputPath (Join-Path $iconDir "icon48.png")
New-ExtensionIcon -Size 128 -OutputPath (Join-Path $iconDir "icon128.png")

Write-Host "Icons generated in $iconDir"
