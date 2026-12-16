$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$source = [Drawing.Bitmap]::new((Join-Path $root 'art-source/hay-bale-rolling.png'))
$crop = $source.Clone([Drawing.Rectangle]::new(80, 181, 1095, 895),
    [Drawing.Imaging.PixelFormat]::Format32bppArgb)
$crop.RotateFlip([Drawing.RotateFlipType]::Rotate90FlipNone)
$sprite = [Drawing.Bitmap]::new(128, 128)
$paint = [Drawing.Graphics]::FromImage($sprite)
try {
    $paint.InterpolationMode = 'HighQualityBicubic'
    $paint.DrawImage($crop, 14, 3, 100, 122)
    $sprite.Save((Join-Path $root 'assets/hay-bale-rolling.png'), [Drawing.Imaging.ImageFormat]::Png)
} finally {
    $paint.Dispose()
    $sprite.Dispose()
    $crop.Dispose()
    $source.Dispose()
}
