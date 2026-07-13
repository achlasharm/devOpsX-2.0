module "dev_infra" {
  source           = "../../"
  environment      = "dev"
  project_name     = "devopsx"
  aws_region       = "us-east-1"
  vpc_cidr         = "10.1.0.0/16"
  public_subnets   = ["10.1.1.0/24", "10.1.2.0/24"]
  private_subnets  = ["10.1.10.0/24", "10.1.11.0/24"]
  vm_instance_type = "t3.medium"
}

output "dev_eks_endpoint" {
  value = module.dev_infra.eks_cluster_endpoint
}

output "dev_runner_public_ip" {
  value = module.dev_infra.runner_public_ip
}
