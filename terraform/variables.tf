variable "aws_region" {
  type        = string
  description = "AWS region for the site bucket"
  default     = "us-east-1"
}
variable "project" {
  type        = string
  description = "Project name used in resource names and tags"
  default     = "notice-portal"
}
variable "environment" {
  type        = string
  description = "Deployment environment"
  default     = "prod"
}
