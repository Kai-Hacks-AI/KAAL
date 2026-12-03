# C293 act (4L)

## Liked

The PLAN named the whole Change in one sentence and the proof lived where the judgement lives: the DO is 50 inserted lines, and a read-back in the same pass showed each file's header equal to its record entry. The declarations now sit beside the files they describe, so a Hosting test file can be added without an Engineering hand-over.

## Learned

A record that must equal a directory exactly is brittle for two owners: no order of two PRs was green (C285's DO versus the entry). The first-line rule and the one-line grammar are easy to verify by script. A header line is inert to the old check, so the move could land before Engineering's DO.

## Lacked

A way to know, when a Hosting Change adds a test file, that its header is required before the file exists: the two files hosting/C285 adds still need theirs, and nothing reminds a DO author until the new Engineering check goes red.

## Longed For

The Hosting test scaffold (or a template) that writes the header line with a new test file, so the declaration is never an afterthought.
