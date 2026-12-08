terraform {
  required_version = ">= 1.10.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.0" }
  }
  # State is stored remotely in S3 (bucket supplied at init via -backend-config).
  backend "s3" {
    key          = "notice-portal/terraform.tfstate"
    use_lockfile = true
    encrypt      = true
  }
}
