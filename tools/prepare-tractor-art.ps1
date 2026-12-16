$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$atlas = [Drawing.Bitmap]::new((Join-Path $root 'art-source/tractor-damage-atlas.png'))
$original = [Drawing.Bitmap]::new((Join-Path $root 'assets/red-tractor.png'))

try {
    foreach ($variant in @(
        @{ Name = 'tractor-tipped'; Crop = [Drawing.Rectangle]::new(184, 36, 536, 835); Turn = $true; Margin = 8 },
        @{ Name = 'tractor-wreck'; Crop = [Drawing.Rectangle]::new(1033, 36, 588, 821); Turn = $false; Margin = 14 }
    )) {
        $cutout = $atlas.Clone($variant.Crop, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
        $sprite = [Drawing.Bitmap]::new($original.Width, $original.Height)
        $graphics = [Drawing.Graphics]::FromImage($sprite)
        try {
            if ($variant.Turn) { $cutout.RotateFlip([Drawing.RotateFlipType]::Rotate180FlipNone) }
            $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $margin = $variant.Margin
            $graphics.DrawImage($cutout, $margin, $margin, $sprite.Width - 2 * $margin, $sprite.Height - 2 * $margin)
            $sprite.Save((Join-Path $root "assets/$($variant.Name).png"), [Drawing.Imaging.ImageFormat]::Png)
        } finally {
            $graphics.Dispose()
            $sprite.Dispose()
            $cutout.Dispose()
        }
    }
} finally {
    $original.Dispose()
    $atlas.Dispose()
}
