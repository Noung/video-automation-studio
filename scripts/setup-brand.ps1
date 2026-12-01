$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root 'psu-brand'
$target = Join-Path $root 'public/brand-local'
if (-not (Test-Path -LiteralPath $source -PathType Container)) {
    throw 'Place the authorized PSU brand reference folder at psu-brand/ first.'
}
$logos = @(Get-ChildItem -LiteralPath $source -Recurse -File -Filter 'Logo-oar-th-white.png')
$archives = @(Get-ChildItem -LiteralPath $source -Recurse -File | Where-Object { $_.Name -match '^PSU_Stidti\s*_Webfont\.zip$' })
if ($logos.Count -ne 1 -or $archives.Count -ne 1) {
    throw 'Expected exactly one OAR white Thai logo and one PSU Stidti webfont archive.'
}
$temp = Join-Path ([System.IO.Path]::GetTempPath()) ('vas-brand-' + [guid]::NewGuid())
try {
    Expand-Archive -LiteralPath $archives[0].FullName -DestinationPath $temp
    $fonts = @('psu-stidti-regular.woff2', 'psu-stidti-bold.woff2')
    foreach ($font in $fonts) {
        if (-not (Test-Path -LiteralPath (Join-Path $temp $font) -PathType Leaf)) { throw "Missing webfont: $font" }
    }
    New-Item -ItemType Directory -Path $target -Force | Out-Null
    Copy-Item -LiteralPath $logos[0].FullName -Destination (Join-Path $target 'oar-white.png') -Force
    foreach ($font in $fonts) {
        Copy-Item -LiteralPath (Join-Path $temp $font) -Destination (Join-Path $target $font) -Force
    }
    Write-Output 'Local PSU/OAR brand assets prepared (not tracked by Git).'
} finally {
    if (Test-Path -LiteralPath $temp) { Remove-Item -LiteralPath $temp -Recurse -Force }
}
