[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, ParameterSetName = 'Paths')]
    [ValidateNotNullOrEmpty()]
    [string[]] $Path,

    [Parameter(Mandatory = $true, ParameterSetName = 'All')]
    [switch] $All,

    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string] $Message,

    [string] $Remote = 'origin'
)

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path

function Invoke-RepoGit {
    param([Parameter(Mandatory = $true)][string[]] $Arguments)
    & git -C $repoRoot @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "git $($Arguments -join ' ') failed with exit code $LASTEXITCODE."
    }
}

$root = (& git -C $repoRoot rev-parse --show-toplevel).Trim()
if ($LASTEXITCODE -ne 0 -or -not $root) { throw 'The script is not inside a Git repository.' }

& git -C $repoRoot diff --cached --quiet
if ($LASTEXITCODE -eq 1) { throw 'The Git index already has staged changes. Commit or unstage them before using this CLI.' }
if ($LASTEXITCODE -ne 0) { throw 'Could not inspect the Git index.' }

$branch = (& git -C $repoRoot branch --show-current).Trim()
if ($LASTEXITCODE -ne 0 -or -not $branch) { throw 'A named current branch is required; detached HEAD is not supported.' }

& git -C $repoRoot remote get-url $Remote *> $null
if ($LASTEXITCODE -ne 0) { throw "Git remote '$Remote' is not configured." }

if ($All) {
    Invoke-RepoGit @('add', '--all')
} else {
    Invoke-RepoGit (@('add', '--') + $Path)
}

& git -C $repoRoot diff --cached --quiet
if ($LASTEXITCODE -eq 0) { throw 'No changes were staged; nothing to commit.' }
if ($LASTEXITCODE -ne 1) { throw 'Could not inspect staged changes.' }

Invoke-RepoGit @('commit', '-m', $Message)
Invoke-RepoGit @('push', '--set-upstream', $Remote, $branch)
