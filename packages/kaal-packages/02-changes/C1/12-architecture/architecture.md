# Architecture

| Step | Input | Output |
| --- | --- | --- |
| Pick | Target source and its release-content declaration | Clean `dist/` containing the selected release files, plus a receipt of their paths and content integrity. |
| Pack | Successful Pick receipt and its `dist/` | Verified npm tarball and a record of package, version, selected-content integrity, tarball integrity and installed PACKAGES tarball integrity. |
| Ship | Verified Pack artifact, authorization, destination and protection evidence | Delivery result for those exact bytes. |
| Confirm | Pack record and destination | Observed version, artifact integrity and channel where applicable, with a confirmed or unconfirmed result. |

PACKAGES owns the four steps. The source package declares its contents. The consumer supplies destination and protection policy. Release Management supplies authorization. Identify the installed PACKAGES artifact by its tarball integrity.
