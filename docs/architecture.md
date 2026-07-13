# DevOpsX 2.0 System Architecture

This document describes the design and components of **DevOpsX 2.0**.

## Architectural Overview

DevOpsX 2.0 uses a cloud-native, microservices-based architecture designed for high availability, security, and scalability. It features a React-based single-page application (SPA), a Node.js Express REST API, a MongoDB storage layer, and a comprehensive operations suite.

```mermaid
graph TD
    Client["Web Browser (React UI)"]
    Ingress["Kubernetes Ingress (Nginx)"]
    FrontendSvc["Frontend Service (ClusterIP)"]
    FrontendPod["Frontend Pods (React / Nginx)"]
    BackendSvc["Backend Service (ClusterIP)"]
    BackendPod["Backend Pods (NodeJS / Express)"]
    MongoSvc["MongoDB Service (ClusterIP)"]
    MongoPod["MongoDB Pod (Stateful PV / PVC)"]
    
    Prometheus["Prometheus Server"]
    Grafana["Grafana UI"]
    Loki["Loki Log Server"]
    Promtail["Promtail Agent"]

    %% Flow routes
    Client -->|HTTP / HTTPS| Ingress
    Ingress -->|Route /| FrontendSvc
    FrontendSvc --> FrontendPod
    Ingress -->|Route /api| BackendSvc
    BackendSvc --> BackendPod
    BackendPod --> MongoSvc
    MongoSvc --> MongoPod

    %% Monitoring connections
    Prometheus -->|Scrape /metrics| BackendPod
    Prometheus -->|Scrape metrics| FrontendPod
    Promtail -->|Scrape log files| FrontendPod
    Promtail -->|Scrape log files| BackendPod
    Promtail -->|Push Logs| Loki
    Grafana -->|Query Metrics| Prometheus
    Grafana -->|Query Logs| Loki
```

## Core Components

1.  **Ingress Controller**: The entry point. Handles SSL termination and routes traffic dynamically:
    *   Requests with path `/api` are sent to the Node.js API Service.
    *   All other paths are routed to the Nginx static frontend web server.
2.  **React Frontend**: Built using modern React 18, utilizing HSL palettes, CSS variables for light/dark mode support, glassmorphism UI elements, and loading animations. Runs inside a container served by a non-root Nginx.
3.  **NodeJS Backend**: Express.js REST API providing task CRUD endpoints, JWT validation, and Role-Based Access Control (RBAC). It includes a `/health` endpoint to monitor DB state.
4.  **MongoDB**: Database layer, backed by PersistentVolumeClaims (PVC) and PersistentVolumes (PV) using the hostPath provisioner locally and EBS/EFS on AWS.
5.  **Monitoring Suite**:
    *   **Prometheus**: Scrapes container metrics and hosts alerting thresholds.
    *   **Grafana**: Visualizes metrics through charts (CPU, memory, requests, latency).
    *   **Loki / Promtail**: Aggregates pod log data for troubleshooting and audits.
