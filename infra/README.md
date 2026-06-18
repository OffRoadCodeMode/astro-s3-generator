# Infra module

AWS CDK app for static site hosting resources used by this template.

## What it creates

- Certificate stack (when `CERTIFICATE_ARN` is not provided)
- Static site stack (when `CERTIFICATE_ARN` is provided):
  - private S3 bucket
  - CloudFront distribution (apex + `www`)
  - optional GitHub OIDC deploy role
  - initial asset deployment from `astro-app/dist`

## Commands

- `npm run build` — compile TypeScript
- `npm run synth` — synthesize CloudFormation
- `npm run diff` — compare local changes vs deployed stacks
- `npm run deploy` — deploy stacks

Run from repo root with workspace commands (`npm run infra:synth`, `npm run infra:deploy`) or directly inside `infra/`.
