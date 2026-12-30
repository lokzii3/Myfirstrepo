terraform {
  backend "s3" {
    bucket       = "tictactoe-tfstate-lab-2026"
    key          = "lab/terraform.tfstate"
    region       = "ap-south-1"
    encrypt      = true
    use_lockfile = true
  }
}