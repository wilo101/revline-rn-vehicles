# Revline case study
Goal: an automotive stock app and dealer portal from a published reference, where every shown action works or says it is unavailable.
Choices: local-first data; no real video or stock photos, so vehicles use drawn night scenes; messages became a notes log that says nothing is sent; monthly price is an estimate from the user's own APR and stays off until entered; performance numbers are counted taps, labelled as such.
Process: shared pure logic (src/logic.ts) used by both the app and the portal, tested first; UI on top; browser checks for the portal.
Limits: see README.
