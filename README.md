# Community Notice Portal

CNW 2203 Cloud Computing project: a static web portal (announcements, resources, feedback) hosted on **AWS S3**, provisioned with **Terraform** and deployed by **GitHub Actions** using **OIDC** (no stored AWS keys).

## Architecture
Developer -> GitHub repo -> GitHub Actions (CI: tests + terraform fmt/validate; Deploy: OIDC -> IAM role -> terraform apply -> s3 sync -> smoke test) -> AWS (S3 website bucket, S3 remote state bucket, IAM OIDC provider/role).

## Repository layout
| Path | Purpose |
|---|---|
| `site/` | Web app (HTML/CSS/JS); `version.js` holds the build ID |
| `tests/` | Automated tests (Node built-in test runner) |
| `terraform/` | Site infrastructure (S3 bucket, website config, policy, outputs, tags) |
| `terraform/bootstrap/` | One-time setup: state bucket, GitHub OIDC provider, deploy role |
| `.github/workflows/ci.yml` | CI on pull requests / non-main branches |
| `.github/workflows/deploy.yml` | Test -> deploy on push to `main` |
| `scripts/smoke_test.sh` | Post-deploy check of URL and build ID |

## Reproduce it
Prerequisites: AWS account, AWS CLI configured locally, Terraform >= 1.10, Node 22, a GitHub repo.

1. **Bootstrap (once, locally)**
   ```bash
   cd terraform/bootstrap
   cp example.tfvars my.tfvars   # edit github_org and a unique state_bucket_name
   terraform fmt
   terraform init
   terraform validate
   terraform plan -var-file=my.tfvars
   terraform apply -var-file=my.tfvars
   ```
   Note the outputs `deploy_role_arn` and `state_bucket`.
2. **GitHub secrets** (Settings > Secrets and variables > Actions): `AWS_ROLE_ARN` = role ARN, `TF_STATE_BUCKET` = state bucket name.
3. **Format and push**
   ```bash
   terraform fmt -recursive      # from repo root, so CI's format check passes
   git add . && git commit -m "Initial commit" && git push origin main
   ```
4. Watch **Actions > Deploy**. The site URL is printed by the smoke-test step (`terraform output website_url`).

## Terraform commands (what each does)
- `fmt`: rewrites files to canonical style. `init`: downloads providers, configures the backend. `validate`: checks syntax and internal consistency. `plan`: previews changes. `apply`: makes the changes.

## Security notes
- OIDC: short-lived credentials; trust policy limited to `repo:<org>/<repo>:ref:refs/heads/main`.
- Deploy role limited to the site bucket and the state bucket.
- State is kept in a private, versioned, encrypted S3 bucket; `*.tfstate` and `*.tfvars` are git-ignored because state can contain sensitive values.

## Failure handling
Deploy job `needs: test`. If any test, `terraform fmt -check` or `validate` fails, the deploy job is skipped and the live site is unchanged.

## Acknowledgements
AI assistance (Claude) was used to help draft the code and documentation; all content was reviewed and tested by the author.
