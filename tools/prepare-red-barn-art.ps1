$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$atlas = [Drawing.Bitmap]::new((Join-Path $root 'art-source/red-barn-damage-atlas.png'))
# The generated atlas has a faint semitransparent neutral cloud outside the
# cutouts. Remap alpha so its tiles place cleanly over the existing ground.
for ($y = 0; $y -lt $atlas.Height; $y++) {
    for ($x = 0; $x -lt $atlas.Width; $x++) {
        $pixel = $atlas.GetPixel($x, $y)
        if ($pixel.A -eq 0 -or $pixel.A -eq 255) { continue }
        $alpha = [int]([Math]::Max(0, $pixel.A - 155) * 255 / 100)
        $atlas.SetPixel($x, $y, [Drawing.Color]::FromArgb($alpha, $pixel.R, $pixel.G, $pixel.B))
    }
}

function Write-Pieces($name, $width, $height, $sources, $destinations) {
    $sprite = [Drawing.Bitmap]::new($width, $height)
    $g = [Drawing.Graphics]::FromImage($sprite)
    try {
        $g.InterpolationMode = 'HighQualityBicubic'
        for ($i = 0; $i -lt $sources.Count; $i++) {
            $g.DrawImage($atlas, $destinations[$i], $sources[$i], 'Pixel')
        }
        $sprite.Save((Join-Path $root "assets/$name.png"), [Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $g.Dispose()
        $sprite.Dispose()
    }
}

function Rect($x, $y, $w, $h) { [Drawing.Rectangle]::new($x, $y, $w, $h) }
try {
    Write-Pieces 'red-barn-impact' 200 192 @(Rect 75 130 380 365) @(Rect 0 0 200 192)
    Write-Pieces 'red-barn-shell-impact' 200 192 @(Rect 647 123 385 375) @(Rect 0 0 200 192)
    Write-Pieces 'red-barn-breached' 390 496 @((Rect 65 625 276 740), (Rect 341 625 162 740)) @((Rect 0 3 303 490), (Rect 303 3 83 490))
    Write-Pieces 'red-barn-ruined' 390 496 @(Rect 610 625 435 742) @(Rect 0 3 390 490)
} finally {
    $atlas.Dispose()
}
