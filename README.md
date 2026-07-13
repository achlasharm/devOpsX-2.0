# DevOpsX 2.0 - Enterprise DevOps Capstone Project

Welcome to **DevOpsX 2.0**, an enterprise-grade full-stack application integrated with modern, production-ready CI/CD pipelines, infrastructure as code (IaC), monitoring, and logging.

This project is a blueprint for cloud-native application delivery. It features a modern Task Management application (React + Node/Express + MongoDB) along with full automation suites for local development and cloud deployments.

## Directory Structure

This project is structured as follows:

*   **`frontend/`**: React-based Task Management Single Page Application.
*   **`backend/`**: Node.js/Express.js REST API with JWT Auth and RBAC.
*   **`k8s/`**: Production-ready Kubernetes manifests (Deployments, Services, Ingress, HPA, PV, PVC, Secrets).
*   **`terraform/`**: Infrastructure as Code using modular Terraform blueprints (VPC, Subnets, VM, K8s cluster, Storage).
*   **`jenkins/`**: Declarative Jenkins Pipeline (`Jenkinsfile`) and automation scripts.
*   **`docker/`**: Optimized multi-stage Dockerfiles and configuration files.
*   **`monitoring/`**: Configuration for Prometheus, Grafana, Loki, and Promtail.
*   **`docs/`**: Comprehensive architectural, setup, and troubleshooting documentation.
*   **`scripts/`**: Development, testing, and deployment helper shell scripts.
*   **`docker-compose.yml`**: Multi-container setup for local development.

---

## Technical Stack

*   **Frontend**: React (with CSS modules and dark mode)
*   **Backend**: Node.js, Express.js (REST API, JWT, RBAC)
*   **Database**: MongoDB
*   **CI/CD**: Jenkins Declarative Pipelines, Webhooks
*   **Containerization**: Docker & Docker Compose
*   **Orchestration**: Kubernetes
*   **Infrastructure**: Terraform
*   **Monitoring**: Prometheus & Grafana
*   **Logging**: Grafana Loki & Promtail
*   **Security**: JWT, ESLint, Secrets management, non-root containers, container health checks

---

## Workspace Settings Recommendation

Please make sure to open this directory (`/Users/achla/.gemini/antigravity/scratch/devopsx-2.0`) as your active workspace to follow the step-by-step implementation.
