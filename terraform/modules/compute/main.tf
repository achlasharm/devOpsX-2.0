# Get latest Ubuntu Linux AMI
data "aws_ami" "ubuntu" {
  most_recent = true

  filter {
    name   = "name"
    values = ["ubuntu/images/hvm-ssd/ubuntu-jammy-22.04-amd64-server-*"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }

  owners = ["099720109477"] # Canonical
}

resource "aws_instance" "devops_runner" {
  ami           = data.aws_ami.ubuntu.id
  instance_type = var.vm_instance_type
  subnet_id     = var.public_subnet_id
  
  vpc_security_group_ids = [var.vm_sg_id]

  # Provision VM storage
  root_block_device {
    volume_size           = 30
    volume_type           = "gp3"
    encrypted             = true
    delete_on_termination = true
  }

  # User data script to bootstrap Docker + Node.js setup
  user_data = <<-EOF
              #!/bin/bash
              apt-get update -y
              apt-get install -y docker.io git curl
              systemctl start docker
              systemctl enable docker
              usermod -aG docker ubuntu
              EOF

  tags = {
    Name        = "${var.project_name}-${var.environment}-runner"
    Environment = var.environment
  }
}
