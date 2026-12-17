# Uruchom po npm run windows z głównego katalogu projektu.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.IO.Compression, System.IO.Compression.FileSystem
$root = (Get-Location).Path
$out = Join-Path $root 'wydania'
New-Item -ItemType Directory -Force -Path $out | Out-Null
function New-GameArchive {
    param([string] $FileName, [string[]] $Paths, [switch] $Web)
    $target = Join-Path $out $FileName
    $stream = [System.IO.File]::Open($target,'Create','Write','Read')
    $archive = [System.IO.Compression.ZipArchive]::new($stream,'Create',$false,[Text.Encoding]::UTF8)
    try {
        foreach ($item in $Paths) {
            $entry = Get-Item -LiteralPath $item -Force
            $files = if ($entry.PSIsContainer) { Get-ChildItem -LiteralPath $entry.FullName -Recurse -File -Force } else { $entry }
            foreach ($f in $files) {
                $rel = $f.FullName.Substring($root.Length+1).Replace('\','/')
                if ($Web -and $rel.StartsWith('dist/')) { $rel = $rel.Substring(5) }
                [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $f.FullName, $rel, 'Optimal') | Out-Null
            }
        }
    } finally { $archive.Dispose(); $stream.Dispose() }
    Get-Item -LiteralPath $target | Select-Object Name,Length
}
$docs = @('README.md','TESTY.txt','LICENCJE.txt','LICENSE','przyklady')
New-GameArchive 'Zloty-Szlak-Przegladarka.zip' ($docs+@('dist')) -Web
New-GameArchive 'Zloty-Szlak-Zrodla.zip' ($docs+@('src','assets','public','tools','tests','screenshots','dist','desktop.cjs','package.json','package-lock.json','index.html','vite.config.js','Graj.bat','.gitignore','.gitattributes'))
New-GameArchive 'Zloty-Szlak-Windows-x64.zip' ($docs+@('Windows','Graj.bat'))
$version = (Get-Content -LiteralPath 'package.json' -Raw | ConvertFrom-Json).version
$files = @('Zloty-Szlak-Przegladarka.zip','Zloty-Szlak-Zrodla.zip','Zloty-Szlak-Windows-x64.zip',"Zloty-Szlak-$version-Setup-Windows-x64.exe")
Get-ChildItem -LiteralPath $out -File | Where-Object { $_.Name -in $files } | Get-FileHash -Algorithm SHA256 |
    ForEach-Object { $_.Hash.ToLowerInvariant()+'  '+[System.IO.Path]::GetFileName($_.Path) } |
    Set-Content -LiteralPath (Join-Path $out 'SHA256.txt') -Encoding ascii
