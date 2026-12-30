variable "aws_region" {
  description = "AWS region for infrastructure deployment"
  type        = string
  default     = "us-east-1"
}

variable "project_name" {
  description = "Name of the application project"
  type        = string
  default     = "tic-tac-toe"
}

variable "environment" {
  description = "Deployment environment"
  type        = string
  default     = "lab"
}