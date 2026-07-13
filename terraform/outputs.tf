output "vpc_id" {
  description = "The ID of the VPC"
  value       = module.vpc.vpc_id
}

output "eks_cluster_name" {
  description = "The Name of the EKS cluster"
  value       = module.eks.cluster_name
}

output "eks_cluster_endpoint" {
  description = "The Endpoint of the EKS cluster"
  value       = module.eks.cluster_endpoint
}

output "runner_public_ip" {
  description = "The Public IP of the DevOps Runner VM"
  value       = module.compute.runner_public_ip
}

output "s3_bucket_name" {
  description = "The Name of the Artifacts S3 Bucket"
  value       = module.storage.bucket_name
}
