# Iron Salvo — Installation and Release Management

Status: requirements and candidate release process; no distribution is authorized by this document.

## Required application behavior

Iron Salvo is intended to be an installable PWA playable on laptop and phone, with offline single-player gameplay, portrait and landscape support, and one shared game engine. Blackwater Bay is the reference for installation and offline behavior. Review its actual application packaging before selecting an approach.

## Candidate release process

Blackwater Bay's documented model includes preparing offline content online, verified release files, service-worker caching, applying a fully downloaded update at safe points and GitHub Pages deployment. These are patterns to evaluate and reuse as appropriate, not a finalized Iron Salvo update policy. No hosting provider, remote repository, license, distribution URL or release schedule is committed.

When packaging is authorized, consider a manifest, original application icons, local assets, an explicit offline readiness state, versioned offline inventory, safe update behavior, and reproducible build/test commands. Do not depend on remote assets or services for required offline single-player functionality. Browser/OS install support varies; document actual supported workflows and tested limits.

## Release verification

Verify the actual built artifact rather than a development-only page. Test installation/preparation, offline launch and gameplay, orientation changes, and update behavior if in scope. Preserve evidence with build/version identifiers. Do not claim physical iOS/Android or desktop installation without appropriate tests.

Do not publish, push remotely, create a public repository, select a license or incur service charges without owner authorization. Local build and distribution decisions remain governed by the current task. No release version or version number has been assigned yet.
