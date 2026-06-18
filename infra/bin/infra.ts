#!/usr/bin/env node
import * as fs from 'fs';
import * as path from 'path';
import * as cdk from 'aws-cdk-lib';
import { CertificateStack } from '../lib/certificate-stack';
import { StaticSiteStack } from '../lib/infra-stack';

const DEFAULT_CERT_REGION = 'us-east-1';
const DEFAULT_INFRA_REGION = 'eu-west-2';
const DEFAULT_STACK_PREFIX = 'StaticSite';

const stripWrappingQuotes = (value: string): string => {
  if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith('\'') && value.endsWith('\''))) {
    return value.slice(1, -1);
  }

  return value;
};

const loadDotEnvFile = (envFilePath: string): void => {
  if (!fs.existsSync(envFilePath)) {
    return;
  }

  const fileContent = fs.readFileSync(envFilePath, 'utf8');
  for (const rawLine of fileContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) {
      continue;
    }

    const separatorIndex = line.indexOf('=');
    if (separatorIndex <= 0) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const rawValue = line.slice(separatorIndex + 1).trim();
    const value = stripWrappingQuotes(rawValue);

    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
};

const requireEnvVar = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

const toSafeStackPrefix = (value: string): string => value.replace(/[^A-Za-z0-9-]/g, '');

loadDotEnvFile(path.resolve(__dirname, '../../.env'));

const app = new cdk.App();
const domainName = requireEnvVar('SITE_DOMAIN');
const stackPrefix = toSafeStackPrefix(process.env.STACK_PREFIX ?? DEFAULT_STACK_PREFIX);

if (!stackPrefix) {
  throw new Error('STACK_PREFIX must include at least one alphanumeric character.');
}

const certificateRegion = process.env.CERT_REGION ?? DEFAULT_CERT_REGION;
const infraRegion = process.env.INFRA_REGION ?? DEFAULT_INFRA_REGION;
const githubRepository = process.env.GITHUB_REPOSITORY;
const githubDeployRoleName = process.env.GITHUB_DEPLOY_ROLE_NAME ?? `${stackPrefix}GitHubDeployRole`;
const certificateArn =
  app.node.tryGetContext('certificateArn') ?? process.env.CERTIFICATE_ARN;
const certificateStackName = `${stackPrefix}CertificateStack`;
const staticSiteStackName = `${stackPrefix}Stack`;

const certificateEnv = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: certificateRegion,
};

const infraEnv = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: infraRegion,
};

if (certificateArn) {
  new StaticSiteStack(app, staticSiteStackName, {
    env: infraEnv,
    domainName,
    certificateArn,
    siteAssetPath: '../../astro-app/dist',
    githubRepository,
    githubDeployRoleName,
  });
} else {
  new CertificateStack(app, certificateStackName, {
    env: certificateEnv,
    domainName,
  });
}
