# Points or Perish web setup: downloads the full PC installer in parts from GitHub,
# joins them, checks the SHA-256 and leaves it at $env:TEMP\PointsOrPerish-PC-Setup.exe.
# With -Installed <version>: exit 2 if that version is current (or GitHub can't be reached),
# so the stub just starts the game; exit 3 if a newer installer is out.
param([string]$Installed = '')
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$base = 'https://raw.githubusercontent.com/donadavs/points-or-perish/main/download/'
if ($Installed) {
  try { $info = Invoke-RestMethod -UseBasicParsing -TimeoutSec 6 ($base + 'installer.json?t=' + [DateTime]::Now.Ticks) } catch { exit 2 }
  try { if ([version]$info.version -gt [version]$Installed) { exit 3 } } catch {}
  exit 2
}
$info = Invoke-RestMethod -UseBasicParsing ($base + 'installer.json?t=' + [DateTime]::Now.Ticks)
$out = Join-Path $env:TEMP 'PointsOrPerish-PC-Setup.exe'
if (Test-Path $out) { Remove-Item $out -Force }
$fs = [IO.File]::Create($out)
try {
  foreach ($p in $info.parts) {
    $tmp = Join-Path $env:TEMP $p
    Invoke-WebRequest -UseBasicParsing ($base + $p) -OutFile $tmp
    $in = [IO.File]::OpenRead($tmp); $in.CopyTo($fs); $in.Close()
    Remove-Item $tmp -Force
  }
} finally { $fs.Close() }
$h = (Get-FileHash $out -Algorithm SHA256).Hash.ToLower()
if ($h -ne $info.sha256.ToLower()) { Remove-Item $out -Force; throw 'checksum mismatch' }
exit 0
