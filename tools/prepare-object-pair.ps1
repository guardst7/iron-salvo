param(
    [Parameter(Mandatory)][string]$Type,
    [switch]$ReverseTip
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$atlas = [Drawing.Bitmap]::new((Join-Path $root "art-source/$Type-damage-atlas.png"))
$original = [Drawing.Bitmap]::new((Join-Path $root "assets/$Type.png"))
$tipSource = Join-Path $root "art-source/$Type-tip-source.png"

try {
    for ($part = 0; $part -lt 2; $part++) {
        $source = $atlas
        $cell = [int][Math]::Floor($atlas.Width / 2)
        $start = $part * $cell
        if ($part -eq 0 -and (Test-Path -LiteralPath $tipSource)) {
            $source = [Drawing.Bitmap]::new($tipSource)
            $cell = $source.Width
        }
        $left = $source.Width
        $right = $top = $bottom = 0
        $top = $source.Height
        for ($y = 0; $y -lt $source.Height; $y += 2) {
            for ($x = $start; $x -lt $start + $cell; $x += 2) {
                if ($source.GetPixel($x, $y).A -lt 120) { continue }
                $left = [Math]::Min($left, $x)
                $right = [Math]::Max($right, $x)
                $top = [Math]::Min($top, $y)
                $bottom = [Math]::Max($bottom, $y)
            }
        }
        if ($right -le $left -or $bottom -le $top) { throw "No cutout found in cell $part of $Type." }
        $left = [Math]::Max($start, $left - 5)
        $right = [Math]::Min($start + $cell, $right + 6)
        $top = [Math]::Max(0, $top - 5)
        $bottom = [Math]::Min($source.Height, $bottom + 6)
        $region = [Drawing.Rectangle]::new($left, $top, $right - $left, $bottom - $top)
        $cutout = $source.Clone($region, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
        if ($source -ne $atlas) { $source.Dispose() }
        $sprite = [Drawing.Bitmap]::new($original.Width, $original.Height)
        $g = [Drawing.Graphics]::FromImage($sprite)
        try {
            if ($ReverseTip -and $part -eq 0) { $cutout.RotateFlip([Drawing.RotateFlipType]::Rotate180FlipNone) }
            $g.InterpolationMode = 'HighQualityBicubic'
            $margin = if ($part -eq 0) { .04 } else { .06 }
            $width = $sprite.Width - 2 * [int]($sprite.Width * $margin)
            $height = $sprite.Height - 2 * [int]($sprite.Height * $margin)
            if ($Type -eq 'farm-wagon') {
                $scale = (1 - 2 * $margin) * [Math]::Min($sprite.Width / $cutout.Width, $sprite.Height / $cutout.Height)
                $width = [int]($cutout.Width * $scale)
                $height = [int]($cutout.Height * $scale)
            }
            $g.DrawImage($cutout, [int](($sprite.Width - $width) / 2), [int](($sprite.Height - $height) / 2), $width, $height)
            $state = if ($part -eq 0) { 'tipped' } else { 'wreck' }
            $sprite.Save((Join-Path $root "assets/$Type-$state.png"), [Drawing.Imaging.ImageFormat]::Png)
        } finally {
            $g.Dispose()
            $sprite.Dispose()
            $cutout.Dispose()
        }
    }
} finally {
    $original.Dispose()
    $atlas.Dispose()
}
