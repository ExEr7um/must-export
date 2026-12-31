---
name: branch-review
description: Review of the current branch in a separate chat, then triage of findings and fixes. Use when asked to review the branch or the changes of a task.
disable-model-invocation: true
---

# Branch review

1. Start a reviewer with `delegate_task`, `role: "review"` and this task:

   > Check the changes in the current branch against `main`, including uncommitted ones. Do not edit anything.
   >
   > 1. Review the code. Do not use the code-review skill. Return findings: file and line, what is wrong and what it leads to.
   > 2. Find what can be simplified according to "Simplicity" in `CLAUDE.md`. Return what to remove or redo and what will be lost.

2. Wait for the result and check every finding against the code, as in "Review" of the git-conventions skill. Fix the right ones, but do not write code for a rare case with a small consequence.
3. Answer with a list: what was fixed, what was simplified, what was rejected and why.
