# 1. Provision Network (VPC, Subnets, Gateways)
module "vpc" {
  source          = "./modules/vpc"
  project_name    = var.project_name
  environment     = var.environment
  vpc_cidr        = var.vpc_cidr
  public_subnets  = var.public_subnets
  private_subnets = var.private_subnets
}

# 2. Provision Security Groups
module "security_groups" {
  source       = "./modules/security_groups"
  vpc_id       = module.vpc.vpc_id
  project_name = var.project_name
  environment  = var.environment
}

# 3. Provision Kubernetes Cluster (EKS)
module "eks" {
  source             = "./modules/eks"
  project_name       = var.project_name
  environment        = var.environment
  cluster_sg_id      = module.security_groups.cluster_sg_id
  private_subnet_ids = module.vpc.private_subnet_ids
}

# 4. Provision DevOps Virtual Machine (EC2 Runner)
module "compute" {
  source           = "./modules/compute"
  project_name     = var.project_name
  environment      = var.environment
  vm_instance_type = var.vm_instance_type
  public_subnet_id = module.vpc.public_subnet_ids[0]
  vm_sg_id         = module.security_groups.vm_sg_id
}

# 5. Provision S3 Artifacts Storage
module "storage" {
  source       = "./modules/storage"
  project_name = var.project_name
  environment  = var.environment
}
