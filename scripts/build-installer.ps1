param(
    [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $RepoRoot

try {
    # Read version from package.blood
    $pkg = Get-Content -LiteralPath (Join-Path $RepoRoot 'package.blood') -Raw
    if ($pkg -match 'version:\s*"([^"]+)"') {
        $AppVersion = $Matches[1]
    } else {
        throw 'Unable to read version from package.blood'
    }

    if (-not $SkipBuild) {
        $bloodRoot = Join-Path $env:LOCALAPPDATA 'Programs\Blood'
        $tc = Join-Path $bloodRoot 'toolchain'
        if (Test-Path (Join-Path $bloodRoot 'bin\blood.exe')) {
            $sdk = Join-Path $tc 'winsdk'
            $env:BLOOD_CC = Join-Path $tc 'llvm\bin\clang.exe'
            $env:PATH = "$bloodRoot\bin;$tc\llvm\bin;$env:PATH"
            $env:INCLUDE = "$sdk\crt\include;$sdk\sdk\include\ucrt;$sdk\sdk\include\um;$sdk\sdk\include\shared;$sdk\sdk\include\winrt"
            $env:LIB = "$sdk\crt\lib\x64;$sdk\sdk\lib\ucrt\x64;$sdk\sdk\lib\um\x64"
        }
        Write-Host "Building Redline $AppVersion..."
        cmd /c "blood build --opt 3 --lto full 2>&1"
        if ($LASTEXITCODE -ne 0) { throw "blood build failed with exit code $LASTEXITCODE" }
    }

    $exePath = Join-Path $RepoRoot 'redline.exe'
    if (!(Test-Path -LiteralPath $exePath)) {
        throw "Missing built binary: $exePath"
    }

    $isccCandidates = @(
        (Get-Command iscc -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source),
        'C:\Program Files (x86)\Inno Setup 6\ISCC.exe',
        'C:\Program Files\Inno Setup 6\ISCC.exe',
        (Join-Path $env:LOCALAPPDATA 'Programs\Inno Setup 6\ISCC.exe')
    ) | Where-Object { $_ -and (Test-Path -LiteralPath $_) }

    $iscc = $isccCandidates | Select-Object -First 1
    if (-not $iscc) {
        throw 'Inno Setup 6 (ISCC.exe) not found. Install Inno Setup 6 and retry.'
    }

    Write-Host "Compiling installer with $iscc..."
    & $iscc "/DAppVersion=$AppVersion" (Join-Path $RepoRoot 'installer\redline.iss')
    if ($LASTEXITCODE -ne 0) { throw "ISCC failed with exit code $LASTEXITCODE" }

    $installer = Join-Path $RepoRoot "dist\Redline-Setup-$AppVersion-x64.exe"
    if (!(Test-Path -LiteralPath $installer)) {
        throw "Expected installer not produced: $installer"
    }

    $info = Get-Item -LiteralPath $installer
    $hash = (Get-FileHash -LiteralPath $installer -Algorithm SHA256).Hash
    Write-Host ("Built installer: {0} ({1:N0} bytes)" -f $info.FullName, $info.Length)
    Write-Host ("SHA-256: {0}" -f $hash)
} finally {
    Pop-Location
}
