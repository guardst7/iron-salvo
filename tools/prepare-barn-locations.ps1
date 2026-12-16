$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$sides = [Drawing.Bitmap]::new((Join-Path $root 'art-source/barn-impact-sides.png'))
$corners = [Drawing.Bitmap]::new((Join-Path $root 'art-source/barn-impact-corners.png'))

function Write-Impact($atlas, $name, $region, $patch) {
    $roof = [Drawing.Bitmap]::new(540, 253)
    $graphics = [Drawing.Graphics]::FromImage($roof)
    try {
        $graphics.InterpolationMode = 'HighQualityBicubic'
        $graphics.DrawImage($atlas, [Drawing.Rectangle]::new(3, 3, 534, 246),
            [Drawing.Rectangle]::new($region[0], $region[1], $region[2], $region[3]), 'Pixel')
        $sprite = $roof.Clone([Drawing.Rectangle]::new($patch[0], $patch[1], $patch[2], $patch[3]),
            [Drawing.Imaging.PixelFormat]::Format32bppArgb)
        try {
            $sprite.Save((Join-Path $root "assets/barn-impact-$name.png"), [Drawing.Imaging.ImageFormat]::Png)
        } finally {
            $sprite.Dispose()
        }
    } finally {
        $graphics.Dispose()
        $roof.Dispose()
    }
}

try {
    Write-Impact $sides 'north' @(35, 27, 844, 365) @(176, 0, 188, 82)
    Write-Impact $sides 'east' @(952, 27, 844, 365) @(446, 50, 94, 153)
    Write-Impact $sides 'south' @(35, 455, 844, 368) @(176, 171, 188, 82)
    Write-Impact $sides 'west' @(949, 455, 847, 368) @(0, 50, 94, 153)
    Write-Impact $corners 'northwest' @(25, 23, 863, 376) @(0, 0, 144, 110)
    Write-Impact $corners 'northeast' @(940, 23, 866, 376) @(396, 0, 144, 110)
    Write-Impact $corners 'southwest' @(25, 451, 863, 382) @(0, 143, 144, 110)
    Write-Impact $corners 'southeast' @(940, 451, 866, 382) @(396, 143, 144, 110)
} finally {
    $sides.Dispose()
    $corners.Dispose()
}
