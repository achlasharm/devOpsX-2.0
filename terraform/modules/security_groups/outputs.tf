output "vm_sg_id" {
  value = aws_security_group.vm_sg.id
}

output "cluster_sg_id" {
  value = aws_security_group.k8s_cluster_sg.id
}
