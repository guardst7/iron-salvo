$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$barn = [Drawing.Bitmap]::new((Join-Path $root 'art-source/barn-damage-atlas.png'))
$effects = [Drawing.Bitmap]::new((Join-Path $root 'art-source/barn-fire-atlas.png'))

function Write-Crop($atlas, $name, $source, $width, $height, $destination) {
    $canvas = [Drawing.Bitmap]::new($width, $height)
    $g = [Drawing.Graphics]::FromImage($canvas)
    try {
        $g.InterpolationMode = 'HighQualityBicubic'
        for ($i = 0; $i -lt $source.Count; $i++) {
            $g.DrawImage($atlas, $destination[$i], $source[$i], 'Pixel')
        }
        $canvas.Save((Join-Path $root "assets/$name.png"), [Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $g.Dispose()
        $canvas.Dispose()
    }
}

function New-CropRectangle($x, $y, $w, $h) {
    [Drawing.Rectangle]::new($x, $y, $w, $h)
}

try {
    $full = @(New-CropRectangle 0 0 540 253)
    Write-Crop $barn 'barn-bumped' @(New-CropRectangle 43 56 804 354) 540 253 $full
    Write-Crop $barn 'barn-shot' @(New-CropRectangle 931 56 805 354) 540 253 $full
    # Low rubble at the west end keeps the lane clear of the neighboring tractor.
    Write-Crop $barn 'barn-breached' @((New-CropRectangle 932 514 230 328), (New-CropRectangle 1230 610 171 192), (New-CropRectangle 620 495 227 358)) 540 253 @((New-CropRectangle 0 27 90 199), (New-CropRectangle 154 73 170 158), (New-CropRectangle 430 0 110 253))
    Write-Crop $barn 'barn-ruined' @(New-CropRectangle 932 510 801 335) 540 253 $full
    Write-Crop $effects 'barn-flame' @(New-CropRectangle 186 173 480 522) 112 124 @(New-CropRectangle 0 0 112 124)
    Write-Crop $effects 'barn-smoke' @(New-CropRectangle 960 129 735 640) 144 126 @(New-CropRectangle 0 0 144 126)
} finally {
    $barn.Dispose()
    $effects.Dispose()
}
