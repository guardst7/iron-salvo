# Git publish CLI

`tools/git-publish.ps1` stages, commits, and pushes from this repository.

Stage selected paths:

```powershell
.\tools\git-publish.ps1 -Path 'js/game.js','TASK.md' -Message 'Describe the change'
```

Explicitly stage all working-tree changes:

```powershell
.\tools\git-publish.ps1 -All -Message 'Describe the change'
```

Use `-Remote upstream` to push to a different configured remote. The script refuses to run when the index already has staged changes, when there is no current branch, or when the remote is missing. It never force-pushes. If the push fails after the commit succeeds, the commit remains local and can be pushed later.

The script only acts when invoked; creating it does not stage, commit, or push anything.
