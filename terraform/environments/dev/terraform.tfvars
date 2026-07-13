aws_region       = "us-east-1"
environment      = "dev"
project_name     = "devopsx"
vpc_cidr         = "10.1.0.0/16"
public_subnets   = ["10.1.1.0/24", "10.1.2.0/24"]
private_subnets  = ["10.1.10.0/24", "10.1.11.0/24"]
vm_instance_type = "t3.medium"
