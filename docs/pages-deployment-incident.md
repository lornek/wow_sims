# GitHub Pages artifact lookup incident — November 26, 2026

Failed run: https://github.com/lornek/wow_sims/actions/runs/45913915649
Source: `ff9d080de7d676d222b900436a9cee1fd098b499`.

The clean source build and all 248 tests passed locally. The failed run's summary lists the uploaded `github-pages-45913915649-1` artifact (87 MB), but `actions/deploy-pages@v4` failed with `No artifacts named "github-pages-45913915649-1" were found for this workflow run`.

The workflow already checked artifact visibility using the REST API. That did not protect the next step: deploy-pages v4 discovers artifacts through a separate Actions Results/Twirp `ListArtifacts` service. The evidence demonstrates inconsistent artifact discovery; it does not establish the underlying GitHub service fault or timing cause. Node 20 deprecation was a separate warning, not the reported failure.

## Prevention

The workflow now takes `artifact_id` directly from the upload-pages-artifact output, verifies its name, run ID, and expiry through REST, and submits that exact ID to the Pages deployment API with the workflow OIDC token. It polls the resulting deployment until `succeed` and fails on terminal deployment errors or timeout. Tokens are masked and never intentionally logged. It creates a deployment once, avoiding blind retries that could start duplicate deployments after an ambiguous response.

Keep per-run/per-attempt artifact names and the existing main-only environment/concurrency restrictions. Do not treat a successful push, upload, or local build as proof of publication. Confirm the workflow's final status and source SHA.

Tests cover exact-ID selection, rejection of another run's artifact, and propagation of hosting failures. The deployment script's injected wait/client allow those paths to be checked without publishing.

## Verification

Confirmed successful live deployment: https://github.com/lornek/wow_sims/actions/runs/45914224816 (25 seconds).

Published source SHA: `f95d0c6` (the exact-ID deployment fix). GitHub reports the deployment URL as https://lornek.github.io/wow_sims/. Direct retrieval of the Pages hostname was blocked by this workspace network policy, so this confirmation is based on the successful GitHub deployment status, not a fetched live version.json.

Full suite after the fix: 251 passing tests.

## November 28 follow-up: terminal hosting failure

Run https://github.com/lornek/wow_sims/actions/runs/46172223076 (`b85a840`) passed artifact upload/discovery, created a Pages deployment, then returned the terminal status `deployment_failed`. This is distinct from the November 26 artifact lookup error. The run summary exposes no more specific hosting reason; an underlying GitHub outage or artifact fault is not proven. All 259 tests pass from a clean archive of that commit; the new icon is a valid 64×64 PNG, and the uploaded artifact is 87 MB.

The deployment helper now logs the deployment ID, terminal status, and any Pages error details, and retries only a confirmed `deployment_failed` terminal response. Retries reuse the same verified artifact and commit, with a ten-second delay and a maximum of three deployment attempts. Permission/content/cancellation errors fail immediately. A creation request that errors ambiguously, a lost deployment, or a polling timeout is not blindly recreated, because it could still be running. Failure after all attempts remains a red workflow.

Tests cover successful recovery after a terminal failure, exhaustion at three attempts, and no retry after an ambiguous creation error. This reduces disruption from generic hosting failures; it does not assert that every future failure will be transient. Live verification is recorded in the completion note below.

Completion: https://github.com/lornek/wow_sims/actions/runs/46172456039 successfully deployed source `8a4c5f0` in 29 seconds. The fix's full suite has 262 passing tests. This validates the workflow and current source; it does not reveal the earlier hosting failure's internal cause. The documentation-only completion commit uses `[skip ci]` so recording this successful result does not create another deployment.
