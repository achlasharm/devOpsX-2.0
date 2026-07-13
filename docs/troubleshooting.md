# DevOpsX 2.0 Troubleshooting Guide

This guide helps solve common issues encountered during setup, CI/CD pipeline runs, or cluster operations.

---

## 1. Application/Database Connection Issues

### Symptom: Backend crashes with "Mongoose Connection Error"
*   **Cause**: NodeJS cannot resolve the Mongo service address or the credentials are wrong.
*   **Solution**:
    1.  Check if MongoDB is running and healthy:
        ```bash
        kubectl get pods -n devopsx -l app=mongodb
        ```
    2.  Check the MongoDB logs:
        ```bash
        kubectl logs deployment/mongo-deployment -n devopsx
        ```
    3.  Verify the connection URI inside the Backend Pod:
        ```bash
        kubectl exec -it deployment/devopsx-backend -n devopsx -- env | grep MONGO_URI
        ```
    4.  Verify the secrets correspond to the initialized database values:
        ```bash
        kubectl get secret devopsx-secrets -n devopsx -o yaml
        ```

---

## 2. Jenkins Pipeline Failures

### Symptom: Pipeline fails during "Deploy to Kubernetes" or "Verify" stages
*   **Cause**: The pipeline container does not have permission to communicate with the cluster, or the rollout timed out.
*   **Solution**:
    1.  Check the rollout status manually:
        ```bash
        kubectl rollout status deployment/devopsx-backend -n dev {or namespace}
        ```
    2.  If the rollout failed, verify if pods are stuck in `ImagePullBackOff` or `CrashLoopBackOff`:
        ```bash
        kubectl get pods -n dev
        ```
    3.  Describe a failing pod to check for events (e.g. insufficient resources or probe failures):
        ```bash
        kubectl describe pod <pod-id> -n dev
        ```
    4.  Make sure the Kubernetes credential configured in Jenkins has the correct cluster token and config content.

---

## 3. Monitoring & Logging Outages

### Symptom: Grafana dashboards show "No Data" or Loki query fails
*   **Cause**: Prometheus target scraping is failing or Promtail cannot reach Loki.
*   **Solution**:
    1.  Access the Prometheus UI (port 9090) and check the status of targets:
        ```bash
        # Port forward Prometheus local port to debug
        kubectl port-forward svc/prometheus-service 9090:9090 -n monitoring
        ```
        Navigate to `http://localhost:9090/targets` and verify status.
    2.  Check Promtail logs to verify it is reading and shipping logs:
        ```bash
        kubectl logs -n monitoring daemonset/promtail
        ```
    3.  Verify the Loki endpoint address matches what's configured in Promtail:
        ```yaml
        clients:
          - url: http://loki:3100/loki/api/v1/push
        ```
