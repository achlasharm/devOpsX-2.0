# Jenkins CI/CD Setup Guide

This folder contains references and scripts for Jenkins integration. The active declarative pipeline config is located at the root of the project: [Jenkinsfile](file:///Users/achla/.gemini/antigravity/scratch/devopsx-2.0/Jenkinsfile).

## Jenkins Configuration Requirements

To run this pipeline successfully, perform the following setup steps in your Jenkins master instance:

1.  **Plugins Needed**:
    *   `Pipeline` (Core Suite)
    *   `Docker Pipeline`
    *   `AnsiColor` (For readable colored shell outputs)
    *   `Credentials Binding`

2.  **Credentials Configured**:
    *   **Registry Credentials** (`docker-registry-credentials`): Create a username/password credential containing your Docker Hub / Registry credentials.
    *   **Kubernetes Configuration** (`kubernetes-kubeconfig`): Create a "Secret file" credential containing the content of your cluster's `.kube/config` file to allow the pipeline runner to deploy resources.

3.  **Pipeline Parameters**:
    *   `DOCKER_REGISTRY`: The destination repository prefix (default: `docker.io/mycompany`).
    *   `DEPLOY_ENV`: Selection between `dev`, `staging`, or `prod` namespaces.
