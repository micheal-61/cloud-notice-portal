# One-time bootstrap, applied locally by the developer.
# Creates: (1) remote state bucket, (2) GitHub OIDC provider, (3) least-privilege deploy role.
# These cannot be created by the pipeline itself (the pipeline needs them to run).
terraform {
  required_version = ">= 1.10.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
}

provider "aws" {
  region = var.aws_region
  default_tags { tags = local.tags }
}

variable "aws_region" {
  type    = string
  default = "us-east-1"
}
variable "project" {
  type    = string
  default = "notice-portal"
}
variable "github_org" {
  type        = string
  description = "GitHub username or organisation that owns the repo"
}
variable "github_repo" {
  type        = string
  description = "Repository name"
  default     = "cloud-notice-portal"
}
variable "state_bucket_name" {
  type        = string
  description = "Globally unique name for the Terraform state bucket"
}

data "aws_caller_identity" "current" {}

locals {
  tags = { Project = var.project, ManagedBy = "terraform", Layer = "bootstrap" }
}

# ---- Remote state bucket (private, versioned, encrypted) ----
resource "aws_s3_bucket" "state" {
  bucket = var.state_bucket_name
}
resource "aws_s3_bucket_versioning" "state" {
  bucket = aws_s3_bucket.state.id
  versioning_configuration { status = "Enabled" }
}
resource "aws_s3_bucket_server_side_encryption_configuration" "state" {
  bucket = aws_s3_bucket.state.id
  rule {
    apply_server_side_encryption_by_default {
      sse_algorithm = "AES256"
    }
  }
}
resource "aws_s3_bucket_public_access_block" "state" {
  bucket                  = aws_s3_bucket.state.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ---- GitHub OIDC identity provider (already exists in this account; referenced, not created) ----
data "aws_iam_openid_connect_provider" "github" {
  url = "https://token.actions.githubusercontent.com"
}

# ---- Role GitHub Actions assumes (only from main branch of this repo) ----
data "aws_iam_policy_document" "trust" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]
    principals {
      type        = "Federated"
      identifiers = [data.aws_iam_openid_connect_provider.github.arn]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }
    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values = [
        "repo:${var.github_org}/${var.github_repo}:ref:refs/heads/main",
        "repo:${var.github_org}@249581317/${var.github_repo}@1488474676:ref:refs/heads/main",
      ]
    }
  }
}

resource "aws_iam_role" "deploy" {
  name               = "${var.project}-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.trust.json
}

# Permissions limited to the site bucket(s) and the state bucket only.
data "aws_iam_policy_document" "deploy" {
  statement {
    sid     = "SiteBucket"
    actions = ["s3:*"]
    resources = [
      "arn:aws:s3:::${var.project}-site-${data.aws_caller_identity.current.account_id}",
      "arn:aws:s3:::${var.project}-site-${data.aws_caller_identity.current.account_id}/*",
    ]
  }
  statement {
    sid       = "StateBucket"
    actions   = ["s3:ListBucket", "s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = [aws_s3_bucket.state.arn, "${aws_s3_bucket.state.arn}/*"]
  }
}
resource "aws_iam_role_policy" "deploy" {
  name   = "deploy-least-privilege"
  role   = aws_iam_role.deploy.id
  policy = data.aws_iam_policy_document.deploy.json
}

output "state_bucket" { value = aws_s3_bucket.state.bucket }
output "deploy_role_arn" { value = aws_iam_role.deploy.arn }
