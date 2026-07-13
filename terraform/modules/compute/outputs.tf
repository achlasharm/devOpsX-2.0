output "runner_instance_id" {
  value = aws_instance.devops_runner.id
}

output "runner_public_ip" {
  value = aws_instance.devops_runner.public_ip
}
