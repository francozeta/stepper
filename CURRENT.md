# Current state

## Stepper V2 release review

[PR #50](https://github.com/francozeta/stepper/pull/50) on `release/v2` consolidates the earlier #47–#49 reviews. The feature freeze admits defect fixes and verification. The public registry lists one primitive, `stepper`. The previously published demo and onboarding URLs remain available for migration through V2. Checkout, onboarding and agent examples live in the documentation and demos.

[Release checklist and compatibility](docs/v2-release-candidate.md) · [Review audit](docs/v2-review.md) · [Upgrade guide](content/docs/installation.mdx#upgrade-from-the-previous-registry)

The [design contract](DESIGN.md) owns the visual and interaction baseline. The [competitive study](benchmarks/browser/competitive-validation.md) and [modernization history](docs/stepper-next.md) retain the previous research. The mobile cold-start observations are fixture results and require independent evidence before a public claim. The cursor export helper was added after the temporary VM stopped and was unexecuted on that VM.

Owner visual approval, physical-device and assistive-technology validation, and authorization to release are separate gates.
