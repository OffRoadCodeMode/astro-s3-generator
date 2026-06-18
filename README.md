# Astro Static Site + AWS CDK Template

Reusable template for deploying an Astro static site to AWS S3 + CloudFront with optional ACM certificate import and optional GitHub Actions OIDC deploy role.

## Project layout

- `astro-app/` — Astro static site source.
- `infra/` — CDK stacks (certificate + static site hosting).
- `.github/workflows/deploy-static-site.yml` — CI workflow for content deployment.
- `.env.example` — local configuration template.

## Prerequisites

- Node.js `>=22.12.0`
- AWS account credentials configured locally
- CDK bootstrap completed for target account/regions

## Quick start

1. Clone this repository (or use it as a GitHub template).
2. Copy `.env.example` to `.env` and fill in values.
3. Install dependencies:

```bash
npm install
```

4. Build the site:

```bash
npm run build
```

5. Bootstrap CDK (first time only per account/region):

```bash
npm run -w infra cdk bootstrap aws://ACCOUNT_ID/us-east-1
npm run -w infra cdk bootstrap aws://ACCOUNT_ID/eu-west-2
```

6. Deploy:

- If you do not have an ACM certificate yet:

```bash
npm run infra:deploy
```

This first deploy creates the certificate stack and outputs `CertificateArn`.

- Add `CERTIFICATE_ARN` to `.env`, then deploy again:

```bash
npm run infra:deploy
```

This deploy creates the static site stack and uploads `astro-app/dist`.

## Configuration (`.env`)

Required:

- `SITE_DOMAIN` — apex domain (for example `example.com`)

Optional:

- `STACK_PREFIX` — default `StaticSite`
- `INFRA_REGION` — default `eu-west-2`
- `CERT_REGION` — default `us-east-1`
- `CERTIFICATE_ARN` — use existing certificate to skip certificate stack
- `GITHUB_REPOSITORY` — `owner/repo` for OIDC trust policy
- `GITHUB_DEPLOY_ROLE_NAME` — default `${STACK_PREFIX}GitHubDeployRole`

## Local development

```bash
npm run dev
```

## GitHub Actions deployment setup

Set these repository **Variables**:

- `AWS_REGION`
- `STACK_NAME` (for example `StaticSiteStack`)
- `AWS_ROLE_NAME` (must match role created by CDK)

Set this repository **Secret**:

- `AWS_ACCOUNT_ID`

The workflow assumes role via OIDC, builds Astro, syncs `astro-app/dist` to S3, then invalidates CloudFront.

## External DNS (and Route53 option)

This template keeps DNS external by default.

After deployment, point DNS records to the CloudFront distribution:

- Apex record: `example.com` → CloudFront distribution domain (`A/ALIAS` or provider-specific flattening)
- `www` record: `www.example.com` → same CloudFront distribution (`CNAME`)

If you use Route53, create `A (Alias)` records for apex and `www` in your hosted zone that target the CloudFront distribution.
