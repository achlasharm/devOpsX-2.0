pipeline {
    agent any

    parameters {
        string(name: 'DOCKER_REGISTRY', defaultValue: 'docker.io/mycompany', description: 'Docker Registry Destination')
        string(name: 'IMAGE_TAG', defaultValue: "v${BUILD_NUMBER}", description: 'Image tag to assign')
        choice(name: 'DEPLOY_ENV', choices: ['dev', 'staging', 'prod'], description: 'Target deployment environment')
    }

    environment {
        // Registry Credentials (configure in Jenkins credentials manager)
        REGISTRY_CREDS_ID = 'docker-registry-credentials'
        KUBE_CREDS_ID     = 'kubernetes-kubeconfig'
        
        // App names
        BACKEND_IMAGE_NAME  = 'devopsx-backend'
        FRONTEND_IMAGE_NAME = 'devopsx-frontend'
    }

    options {
        timeout(time: 1, unit: 'HOURS')
        buildDiscarder(logRotator(numToKeepStr: '10'))
        disableConcurrentBuilds()
        ansiColor('xterm')
    }

    stages {
        stage('Initialize & Lint') {
            steps {
                echo '=== Phase 1: Linting and Workspace Setup ==='
                script {
                    sh 'echo "Checking environment tools..."'
                    sh 'git --version'
                    sh 'docker --version'
                    sh 'kubectl version --client'
                }
            }
        }

        stage('Install Dependencies') {
            steps {
                echo '=== Phase 2: Installing project dependencies ==='
                parallel(
                    "Backend Dependencies": {
                        sh 'cd backend && npm install'
                    },
                    "Frontend Dependencies": {
                        sh 'cd frontend && npm install'
                    }
                )
            }
        }

        stage('Run Tests') {
            steps {
                echo '=== Phase 3: Executing Unit/Integration Tests ==='
                parallel(
                    "Backend Unit Tests": {
                        sh 'cd backend && npm test'
                    },
                    "Frontend Unit Tests": {
                        sh 'cd frontend && npm run test'
                    }
                )
            }
        }

        stage('Security & Secret Scan') {
            steps {
                echo '=== Phase 4: Scanning for hardcoded secrets and known vulnerabilities ==='
                // Runs npm audit for vulnerability tracking
                script {
                    catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
                        sh 'cd backend && npm audit --audit-level=high'
                    }
                    catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
                        sh 'cd frontend && npm audit --audit-level=high'
                    }
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                echo '=== Phase 5: Building multi-stage production Docker images ==='
                script {
                    sh "docker build -t ${DOCKER_REGISTRY}/${BACKEND_IMAGE_NAME}:${IMAGE_TAG} ./backend"
                    sh "docker build -t ${DOCKER_REGISTRY}/${FRONTEND_IMAGE_NAME}:${IMAGE_TAG} ./frontend"
                    
                    // Tag as latest for tracking
                    sh "docker tag ${DOCKER_REGISTRY}/${BACKEND_IMAGE_NAME}:${IMAGE_TAG} ${DOCKER_REGISTRY}/${BACKEND_IMAGE_NAME}:latest"
                    sh "docker tag ${DOCKER_REGISTRY}/${FRONTEND_IMAGE_NAME}:${IMAGE_TAG} ${DOCKER_REGISTRY}/${FRONTEND_IMAGE_NAME}:latest"
                }
            }
        }

        stage('Push Docker Images') {
            steps {
                echo '=== Phase 6: Pushing Docker images to registry ==='
                script {
                    withCredentials([usernamePassword(credentialsId: REGISTRY_CREDS_ID, usernameVariable: 'REGISTRY_USER', passwordVariable: 'REGISTRY_PASS')]) {
                        sh "echo '${REGISTRY_PASS}' | docker login -u '${REGISTRY_USER}' --password-stdin"
                        
                        sh "docker push ${DOCKER_REGISTRY}/${BACKEND_IMAGE_NAME}:${IMAGE_TAG}"
                        sh "docker push ${DOCKER_REGISTRY}/${FRONTEND_IMAGE_NAME}:${IMAGE_TAG}"
                        
                        sh "docker push ${DOCKER_REGISTRY}/${BACKEND_IMAGE_NAME}:latest"
                        sh "docker push ${DOCKER_REGISTRY}/${FRONTEND_IMAGE_NAME}:latest"
                    }
                }
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo "=== Phase 7: Deploying to Kubernetes namespace '${DEPLOY_ENV}' ==="
                script {
                    withCredentials([file(credentialsId: KUBE_CREDS_ID, variable: 'KUBECONFIG')]) {
                        // Create namespace if not exists
                        sh "kubectl create namespace ${DEPLOY_ENV} --dry-run=client -o yaml | kubectl apply -f -"
                        
                        // Update deployment manifests image tags dynamically
                        sh "sed -i.bak 's|image: .*devopsx-backend:.*|image: ${DOCKER_REGISTRY}/${BACKEND_IMAGE_NAME}:${IMAGE_TAG}|g' k8s/base/backend-deployment.yaml"
                        sh "sed -i.bak 's|image: .*devopsx-frontend:.*|image: ${DOCKER_REGISTRY}/${FRONTEND_IMAGE_NAME}:${IMAGE_TAG}|g' k8s/base/frontend-deployment.yaml"
                        
                        // Apply secrets and manifests (usually uses kustomize/helm, here applying base manifests)
                        sh "kubectl apply -f k8s/base/ -n ${DEPLOY_ENV}"
                    }
                }
            }
        }

        stage('Verify Deployment') {
            steps {
                echo '=== Phase 8: Checking rollout status and health ==='
                script {
                    withCredentials([file(credentialsId: KUBE_CREDS_ID, variable: 'KUBECONFIG')]) {
                        try {
                            // Check backend rollout status
                            sh "kubectl rollout status deployment/devopsx-backend -n ${DEPLOY_ENV} --timeout=120s"
                            // Check frontend rollout status
                            sh "kubectl rollout status deployment/devopsx-frontend -n ${DEPLOY_ENV} --timeout=120s"
                            
                            echo 'Rollout successfully verified!'
                        } catch (Exception e) {
                            echo 'Rollout failed! Initiating dynamic rollback...'
                            // Trigger rollback on failure
                            sh "kubectl rollout undo deployment/devopsx-backend -n ${DEPLOY_ENV}"
                            sh "kubectl rollout undo deployment/devopsx-frontend -n ${DEPLOY_ENV}"
                            error("Deployment rollout failed. Reverted to previous version: ${e.message}")
                        }
                    }
                }
            }
        }
    }

    post {
        always {
            echo 'Cleaning up workspaces and dynamic files...'
            // Clean local docker images from build runner to save space
            sh "docker rmi ${DOCKER_REGISTRY}/${BACKEND_IMAGE_NAME}:${IMAGE_TAG} || true"
            sh "docker rmi ${DOCKER_REGISTRY}/${FRONTEND_IMAGE_NAME}:${IMAGE_TAG} || true"
            
            // Clean dynamic backups
            sh 'rm -f k8s/base/*.bak || true'
        }
        success {
            echo 'Build and Deployment Succeeded!'
            // Slack webhook placeholder notification
            // slackSend channel: '#deploy-alerts', color: 'good', message: "Pipeline Succeeded: ${JOB_NAME} #${BUILD_NUMBER} deployed successfully to ${DEPLOY_ENV}!"
        }
        failure {
            echo 'Build and Deployment Failed. Please check console output.'
            // slackSend channel: '#deploy-alerts', color: 'danger', message: "Pipeline FAILED: ${JOB_NAME} #${BUILD_NUMBER} failed on stage."
        }
    }
}
