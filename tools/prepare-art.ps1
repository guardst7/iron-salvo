param(
    [string]$Source = 'art-source'
)

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$sourcePath = Join-Path $root $Source
$assetPath = Join-Path $root 'assets'
New-Item -ItemType Directory -Path $assetPath -Force | Out-Null

function Read-Atlas($name) {
    [Drawing.Bitmap]::new((Join-Path $sourcePath "$name.png"))
}

function Write-Sprite($atlas, [string]$name, [int]$x, [int]$y, [int]$width, [int]$height, [int]$outputWidth = $width) {
    $rect = [Drawing.Rectangle]::new($x, $y, $width, $height)
    $sprite = $atlas.Clone($rect, [Drawing.Imaging.PixelFormat]::Format32bppArgb)
    try {
        if ($name -eq 'hull') {
            # Fill the generated alpha hole behind the turret with hull steel from
            # the same art. Keep the original ring, rivets and antialiased edge.
            $underlay = [Drawing.Bitmap]::new($width, $height)
            $paint = [Drawing.Graphics]::FromImage($underlay)
            $paint.SmoothingMode = 'AntiAlias'
            $mask = [Drawing.Drawing2D.GraphicsPath]::new()
            $mask.AddEllipse(157, 317, 278, 279)
            $paint.SetClip($mask)
            $patch = [Drawing.Rectangle]::new(335, 235, 127, 49)
            $paint.DrawImage($atlas, [Drawing.Rectangle]::new(152, 310, 287, 290), $patch, 'Pixel')
            $paint.ResetClip()
            $paint.DrawImageUnscaled($sprite, 0, 0)
            $paint.Dispose()
            $mask.Dispose()
            $sprite.Dispose()
            $sprite = $underlay
        }
        if ($outputWidth -ne $width) {
            $outputHeight = [int][math]::Round($height * $outputWidth / $width)
            $scaled = [Drawing.Bitmap]::new($outputWidth, $outputHeight)
            $draw = [Drawing.Graphics]::FromImage($scaled)
            try {
                $draw.InterpolationMode = 'HighQualityBicubic'
                $draw.DrawImage($sprite, 0, 0, $outputWidth, $outputHeight)
            } finally { $draw.Dispose() }
            $sprite.Dispose()
            $sprite = $scaled
        }
        $sprite.Save((Join-Path $assetPath "$name.png"), [Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $sprite.Dispose()
    }
}

$tank = Read-Atlas 'tank'
try {
    Write-Sprite $tank 'hull' 106 16 595 991
    Write-Sprite $tank 'turret' 991 46 385 879
} finally { $tank.Dispose() }

if (Test-Path (Join-Path $sourcePath 'terrain.png')) {
    $terrain = Read-Atlas 'terrain'
    try {
        $halfWidth = [int]($terrain.Width / 2)
        $halfHeight = [int]($terrain.Height / 2)
        $names = @('grass', 'dirt', 'water', 'bank')
        for ($i = 0; $i -lt $names.Count; $i++) {
            $x = ($i % 2) * $halfWidth + 22
            $y = [math]::Floor($i / 2) * $halfHeight + 22
            Write-Sprite $terrain $names[$i] $x $y ($halfWidth - 44) ($halfHeight - 44)
        }
    } finally { $terrain.Dispose() }
}

if (Test-Path (Join-Path $sourcePath 'props.png')) {
    $props = Read-Atlas 'props'
    try {
        # Sprite bounds are stored after inspecting the generated atlas.
        $regions = Get-Content -Raw (Join-Path $sourcePath 'props-regions.json') | ConvertFrom-Json
        foreach ($region in $regions) {
            Write-Sprite $props $region.name $region.x $region.y $region.width $region.height
        }
    } finally { $props.Dispose() }
}

if (Test-Path (Join-Path $sourcePath 'bridge-overhead.png')) {
    $bridge = Read-Atlas 'bridge-overhead'
    try { Write-Sprite $bridge 'bridge-overhead' 117 103 1864 531 972 }
    finally { $bridge.Dispose() }
}

if (Test-Path (Join-Path $sourcePath 'fence-overhead.png')) {
    $fence = Read-Atlas 'fence-overhead'
    try { Write-Sprite $fence 'fence-overhead' 149 278 1872 168 320 }
    finally { $fence.Dispose() }
}

# Replace the historical angled prop crops with the authored plan-view sprites.
$overheadCrops = @{
    'vehicle-shell-atlas' = @(
        @('vehicle-shell-hit', 339, 365, 267, 195, 112),
        @('vehicle-shell-debris', 1180, 329, 254, 233, 112)
    )
    'vehicle-car-shell-atlas' = @(
        @('vehicle-car-shell-hit', 110, 60, 1100, 1080, 192)
    )
    'vehicle-armor-hit-atlas' = @(
        @('vehicle-armor-shell-hit', 50, 35, 1220, 1120, 192)
    )
    'settlement-town' = @(
        @('store', 18, 167, 474, 315, 420),
        @('inn', 529, 138, 510, 343, 430),
        @('town-cottage', 27, 616, 455, 351, 390),
        @('workshop', 548, 610, 432, 367, 380),
        @('market-shed', 1044, 639, 469, 293, 330)
    )
    'settlement-farm' = @(
        @('slate-farmhouse', 42, 83, 454, 434, 375),
        @('cabin', 1060, 75, 447, 433, 320),
        @('privy', 135, 730, 140, 141, 128),
        @('granary', 1082, 581, 410, 389, 290)
    )
    'settlement-plan' = @(
        @('red-barn', 86, 0, 492, 626, 390),
        @('machine-shed', 664, 92, 578, 475, 420),
        @('hay-bales', 53, 648, 541, 539, 220),
        @('chapel', 668, 636, 553, 549, 430)
    )
    'settlement-equipment' = @(
        @('red-tractor', 94, 65, 337, 497, 260),
        @('green-tractor', 576, 56, 380, 504, 280),
        @('farm-wagon', 1128, 5, 312, 568, 250),
        @('water-trough', 540, 680, 454, 258, 220),
        @('supply-crates', 1054, 653, 469, 333, 250)
    )
    'overhead-buildings' = @(
        @('house', 17, 127, 714, 468, 480),
        @('barn', 762, 161, 844, 395, 540),
        @('shed', 1646, 177, 514, 365, 320)
    )
    'overhead-nature' = @(
        @('conifer', 127, 8, 536, 498, 384),
        @('rocks', 896, 67, 477, 390, 256),
        @('reeds', 112, 518, 534, 484, 256),
        @('tuft', 866, 520, 545, 486, 256)
    )
}

foreach ($entry in $overheadCrops.GetEnumerator()) {
    if (!(Test-Path (Join-Path $sourcePath "$($entry.Key).png"))) { continue }
    $atlas = Read-Atlas $entry.Key
    try {
        if ($entry.Value[0] -is [string]) {
            Write-Sprite $atlas $entry.Value[0] $entry.Value[1] $entry.Value[2] $entry.Value[3] $entry.Value[4] $entry.Value[5]
        } else {
            foreach ($crop in $entry.Value) { Write-Sprite $atlas @crop }
        }
    } finally { $atlas.Dispose() }
}

# Prepare detail variants before launch so local file URLs never need canvas pixel reads.
$detailPath = Join-Path $assetPath 'detail'
New-Item -ItemType Directory -Path $detailPath -Force | Out-Null
$detailSources = @(
    @('grass', 463, .85), @('dirt', 210, .65), @('bank', 176, .45),
    @('oak', 152, .9), @('gold-tree', 152, .9), @('conifer', 152, .9),
    @('shrub', 92, .8), @('rocks', 80, .7), @('tuft', 64, .75), @('reeds', 80, .8)
)
$format = [Drawing.Imaging.PixelFormat]::Format32bppArgb
foreach ($entry in $detailSources) {
    $name, $width, $strength = $entry
    $file = Join-Path $assetPath "$name.png"
    if (!(Test-Path -LiteralPath $file)) { continue }
    $original = [Drawing.Bitmap]::new($file)
    $height = [int][math]::Round($original.Height * $width / $original.Width)
    $scaled = [Drawing.Bitmap]::new($width, $height, $format)
    try {
        $paint = [Drawing.Graphics]::FromImage($scaled)
        $edge = [Drawing.Imaging.ImageAttributes]::new()
        try {
            $paint.CompositingMode = 'SourceCopy'
            $paint.InterpolationMode = 'HighQualityBicubic'
            $edge.SetWrapMode('TileFlipXY')
            $target = [Drawing.Rectangle]::new(0, 0, $width, $height)
            $paint.DrawImage($original, $target, 0, 0, $original.Width, $original.Height, 'Pixel', $edge)
        } finally {
            $edge.Dispose()
            $paint.Dispose()
        }
        $rect = [Drawing.Rectangle]::new(0, 0, $width, $height)
        $pixels = $scaled.LockBits($rect, 'ReadWrite', $format)
        try {
            $stride = $pixels.Stride
            $inputPixels = [byte[]]::new($stride * $height)
            [Runtime.InteropServices.Marshal]::Copy($pixels.Scan0, $inputPixels, 0, $inputPixels.Length)
            $outputPixels = [byte[]]$inputPixels.Clone()
            for ($y = 1; $y -lt $height - 1; $y++) {
                $end = $y * $stride + ($width - 1) * 4
                for ($i = $y * $stride + 4; $i -lt $end; $i += 4) {
                    # Avoid sharpening translucent pixels or sampling across an alpha edge.
                    if ($inputPixels[$i + 3] -lt 220 -or $inputPixels[$i - 1] -lt 220 -or
                        $inputPixels[$i + 7] -lt 220 -or $inputPixels[$i - $stride + 3] -lt 220 -or
                        $inputPixels[$i + $stride + 3] -lt 220) { continue }
                    for ($channel = 0; $channel -lt 3; $channel++) {
                        $p = $i + $channel
                        $mean = ($inputPixels[$p - 4] + $inputPixels[$p + 4] +
                            $inputPixels[$p - $stride] + $inputPixels[$p + $stride]) / 4
                        $detail = [math]::Max(-15.0, [math]::Min(15.0, ($inputPixels[$p] - $mean) * $strength))
                        $outputPixels[$p] = [byte][math]::Max(0.0, [math]::Min(255.0, $inputPixels[$p] + $detail))
                    }
                }
            }
            [Runtime.InteropServices.Marshal]::Copy($outputPixels, 0, $pixels.Scan0, $outputPixels.Length)
        } finally { $scaled.UnlockBits($pixels) }
        $scaled.Save((Join-Path $detailPath "$name.png"), [Drawing.Imaging.ImageFormat]::Png)
    } finally {
        $scaled.Dispose()
        $original.Dispose()
    }
}
