# Data and migrations

Apply timestamped migrations in order on an empty project. The live project has no CLI migration history table. Compare DDL before baselining. Do not replay on production.

Auth users own profiles and pets. Active pets must belong to the profile. Archiving clears the selection. Care events belong to pets and cascade on pet deletion. Null completion means pending. Exact pet, kind, title and due time duplicates are rejected. This does not provide full medication reconciliation.
