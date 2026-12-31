---
name: git-conventions
description: Rules for branches, commits, pull requests and reviews in Must Export. Use before you create a branch, a commit or a PR (`git commit`, `gh pr create`) and when you go through review findings.
---

# Git conventions

## Branch

- A type of change and a short description: `feat/simkl`, `fix/episode-numbers`, `chore/deps`.
- Create a branch and a PR only when asked. "Commit" means a commit to the current branch.

## Commit message

- **Conventional Commits** in English: `feat`, `fix`, `chore`, `refactor`, `test`, `docs`. Add a scope when one part changes: `fix(trakt): Keep ratings of shows`.
- Start the description with a capital letter and a verb in the imperative. Keep it short and specific.
- Put names of files, packages, components and identifiers in backticks.
- Do not write a body: Squash & Merge takes the description of the PR.

## Pull request

- PRs are merged with Squash & Merge, so a title follows the rules for commits.
- The description is short and only about the changes in the code.
- Set labels and the assignee.
- Changes outside the task go to separate PRs.

## Review

Check every finding against the code. Do not fix a wrong one, explain why it is wrong.
