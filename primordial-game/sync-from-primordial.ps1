# Copies the game code from ../primordial (where it is developed and tested) into this Devvit app.
# Run it from this folder after changing the game:  .\sync-from-primordial.ps1
$src = Join-Path $PSScriptRoot '..\primordial\src'
robocopy (Join-Path $src 'shared') (Join-Path $PSScriptRoot 'src\shared') /MIR /NFL /NDL /NJH /NJS | Out-Null
# Client: everything except the local entry points (main.tsx, splash.tsx) and the local dev bar; Devvit has its own entries.
robocopy (Join-Path $src 'client') (Join-Path $PSScriptRoot 'src\client') /E /XF main.tsx splash.tsx /NFL /NDL /NJH /NJS | Out-Null
Copy-Item (Join-Path $src 'server\handlers.ts') (Join-Path $PSScriptRoot 'src\server\handlers.ts') -Force
Copy-Item (Join-Path $src 'server\redisStore.ts') (Join-Path $PSScriptRoot 'src\server\redisStore.ts') -Force
Write-Host 'Synced game code from ../primordial'
