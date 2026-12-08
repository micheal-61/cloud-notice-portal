output "bucket_name" {
  description = "Name of the S3 bucket hosting the site"
  value       = aws_s3_bucket.site.bucket
}
output "website_url" {
  description = "Public URL of the deployed site (S3 website endpoint, HTTP)"
  value       = "http://${aws_s3_bucket_website_configuration.site.website_endpoint}"
}
