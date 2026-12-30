variable "aws_region" {
  description = "Region for S3"
  type        = string
  default     = "us-east-1"
}

variable "state_bucket_name" {
  description = "Name of the S3 bucket for Terraform state"
  type        = string
}

variable "environment" {
  description = "Environment for the Terraform deployment"
  type        = string
  default     = "lab"
}