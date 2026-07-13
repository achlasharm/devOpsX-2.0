# DevOpsX 2.0 Deployment & Setup Guide

This guide details how to install, build, and run the **DevOpsX 2.0** application both locally and in production.

---

## 1. Local Development (Docker Compose)

The easiest way to run the application locally is using Docker Compose. This starts MongoDB, the NodeJS Backend, and the React Frontend simultaneously.

### Prerequisites
*   Docker Installed
*   Docker Compose V2 Installed

### Step-by-Step Execution
1.  Navigate to the root directory:
    ```bash
    cd devopsx-2.0
    ```
2.  Launch the containers:
    ```bash
    docker compose up --build -d
    ```
3.  Verify container health statuses:
    ```bash
    docker compose ps
    ```
4.  Access the applications:
    *   **Frontend Client**: [http://localhost:8080](http://localhost:8080)
    *   **Backend Server**: [http://localhost:5000](http://localhost:5000)
    *   **Backend Health Endpoint**: [http://localhost:5000/health](http://localhost:5000/health)

---

## 2. Infrastructure Provisioning (Terraform)

Before deploying to production (Kubernetes), you need to provision the required cloud infrastructure using Terraform.

### Prerequisites
*   Terraform installed (`>= 1.5.0`)
*   AWS CLI configured with proper IAM access

### Execution Steps
1.  Navigate to the dev environment directory:
    ```bash
    cd terraform/environments/dev
    ```
2.  Initialize the Terraform providers:
    ```bash
    terraform init
    ```
3.  Review the execution plan:
    ```bash
    terraform plan
    ```
4.  Apply changes to provision EKS, VPC, VM, and S3:
    ```bash
    terraform apply -auto-approve
    ```
5.  Retrieve the outputs (EKS cluster endpoint, VM public IP):
    ```bash
    terraform output
    ```

---

## 3. Production Deployment (Kubernetes)

Once EKS is running, connect your local CLI and apply the Kubernetes manifests.

### Prerequisites
*   `kubectl` installed
*   Kubeconfig updated with the cluster information:
    ```bash
    aws eks update-kubeconfig --region us-east-1 --name devopsx-dev-cluster
    ```

### Execution Steps
1.  Navigate to the Kubernetes folder:
    ```bash
    cd k8s/base
    ```
2.  Create the base namespace:
    ```bash
    kubectl apply -f namespace.yaml
    ```
3.  Deploy configuration assets (Secrets, ConfigMaps):
    ```bash
    kubectl apply -f secrets.yaml
    ```
    ```bash
    kubectl apply -f configmap.yaml
    ```
4.  Deploy Storage Layers:
    ```bash
    kubectl apply -f mongo-pv.yaml
    ```
    ```bash
    kubectl apply -f mongo-pvc.yaml
    ```
5.  Deploy Applications and Services:
    ```bash
    kubectl apply -f mongo-deployment.yaml -f mongo-service.yaml
    ```
    ```bash
    kubectl apply -f backend-deployment.yaml -f backend-service.yaml
    ```
    ```bash
    kubectl apply -f frontend-deployment.yaml -f frontend-service.yaml
    ```
6.  Apply Routing and Auto-scaling Rules:
    ```bash
    kubectl apply -f ingress.yaml
    ```
    ```bash
    kubectl apply -f hpa.yaml
    ```
7.  Check deployment status:
    ```bash
    kubectl get all -n devopsx
    ```
