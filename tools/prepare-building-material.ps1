param([Parameter(Mandatory)][string]$Material, [int]$SplitX, [int]$SplitY, [int]$MaxEdge = 360)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$atlas = [Drawing.Bitmap]::new((Join-Path $root "art-source/$Material-damage-atlas.png"))
if (!$SplitX) { $SplitX = [int][Math]::Floor($atlas.Width / 2) }
if (!$SplitY) { $SplitY = [int][Math]::Floor($atlas.Height / 2) }
$states = @('impact', 'shell', 'rubble-light', 'rubble-heavy')

try {
    for ($cell = 0; $cell -lt 4; $cell++) {
        $left = if ($cell % 2) { $SplitX } else { 0 }
        $top = if ($cell -lt 2) { 0 } else { $SplitY }
        $right = if ($cell % 2) { $atlas.Width } else { $SplitX }
        $bottom = if ($cell -lt 2) { $SplitY } else { $atlas.Height }
        $minX = $right
        $minY = $bottom
        $maxX = $left
        $maxY = $top
        for ($y = $top; $y -lt $bottom; $y += 3) {
            for ($x = $left; $x -lt $right; $x += 3) {
                if ($atlas.GetPixel($x, $y).A -lt 180) { continue }
                $minX = [Math]::Min($minX, $x)
                $maxX = [Math]::Max($maxX, $x)
                $minY = [Math]::Min($minY, $y)
                $maxY = [Math]::Max($maxY, $y)
            }
        }
        if ($minX -ge $maxX -or $minY -ge $maxY) { throw "Missing $($states[$cell]) cutout for $Material." }
        $x = [Math]::Max($left, $minX - 6)
        $y = [Math]::Max($top, $minY - 6)
        $source = [Drawing.Rectangle]::new($x, $y, [Math]::Min($right, $maxX + 7) - $x, [Math]::Min($bottom, $maxY + 7) - $y)
        $scale = [Math]::Min(1.0, $MaxEdge / [Math]::Max($source.Width, $source.Height))
        $sprite = [Drawing.Bitmap]::new([int]($source.Width * $scale), [int]($source.Height * $scale))
        $g = [Drawing.Graphics]::FromImage($sprite)
        try {
            $g.InterpolationMode = 'HighQualityBicubic'
            $g.DrawImage($atlas, [Drawing.Rectangle]::new(0, 0, $sprite.Width, $sprite.Height), $source, 'Pixel')
            $sprite.Save((Join-Path $root "assets/$Material-$($states[$cell]).png"), [Drawing.Imaging.ImageFormat]::Png)
        } finally {
            $g.Dispose()
            $sprite.Dispose()
        }
    }
} finally {
    $atlas.Dispose()
}
