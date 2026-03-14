# Personify — Architecture

## Overview

Personify is a three-tier personal blogging platform deployed end-to-end on AWS.

```
┌─────────────────────────────────────────────────────────┐
│                      Internet                           │
└──────────────────────────┬──────────────────────────────┘
                           │
                    ┌──────▼──────┐
                    │  AWS ALB    │  (Ingress Controller)
                    └──────┬──────┘
                           │
          ┌────────────────┴────────────────┐
          │                                 │
   ┌──────▼──────┐                   ┌──────▼──────┐
   │  Frontend   │                   │   Backend   │
   │  (React +   │                   │  (Node.js + │
   │   Nginx)    │                   │   Express)  │
   │  2 replicas │                   │  2 replicas │
   └─────────────┘                   └──────┬──────┘
                                            │
                                     ┌──────▼──────┐
                                     │    MySQL    │
                                     │  (RDS 8.0   │
                                     │  Multi-AZ)  │
                                     └─────────────┘
```

## Infrastructure (AWS)

| Layer         | Service                    | Details                        |
|---------------|----------------------------|--------------------------------|
| Networking    | VPC                        | 3 AZs, public + private subnets|
| Compute       | EKS (managed node groups)  | t3.medium, 2–4 nodes           |
| Database      | RDS MySQL 8.0              | db.t3.micro, Multi-AZ, gp3     |
| Load Balancer | AWS ALB                    | Internet-facing, IP target mode|
| Storage       | S3                         | Terraform remote state         |

## CI/CD Pipeline (GitHub Actions)

```
Push to main
     │
     ▼
┌─────────┐     ┌──────────────┐     ┌───────────────┐     ┌──────────┐
│  Lint & │────▶│ Build & Push │────▶│ Trivy Security│────▶│ Deploy   │
│  Test   │     │ to DockerHub │     │     Scan      │     │ to EKS   │
└─────────┘     └──────────────┘     └───────────────┘     └──────────┘
```

## Kubernetes Workloads

| Resource                  | Replicas | CPU Request | Memory Request |
|---------------------------|----------|-------------|----------------|
| personify-frontend        | 2        | 50m         | 64Mi           |
| personify-backend         | 2–6 (HPA)| 100m        | 128Mi          |
| personify-mysql           | 1        | 250m        | 256Mi          |

## Local Development

Run the full stack locally with a single command:

```bash
docker compose up
```

| Service  | URL                    |
|----------|------------------------|
| Frontend | http://localhost:80    |
| Backend  | http://localhost:5000  |
| MySQL    | localhost:3306         |

## Database Schema

```
posts
  id          VARCHAR(36) PK
  title       VARCHAR(255)
  content     TEXT
  author      VARCHAR(100)
  emoji       VARCHAR(10)
  created_at  TIMESTAMP
  updated_at  TIMESTAMP

comments
  id          VARCHAR(36) PK
  post_id     VARCHAR(36) FK → posts.id
  author      VARCHAR(100)
  content     TEXT
  created_at  TIMESTAMP

tags
  id          INT AUTO_INCREMENT PK
  post_id     VARCHAR(36) FK → posts.id
  name        VARCHAR(50)
```

## API Reference

| Method | Endpoint                    | Description               |
|--------|-----------------------------|---------------------------|
| GET    | `/api/health`               | Health check              |
| GET    | `/api/posts`                | List all posts            |
| GET    | `/api/posts/:id`            | Get post + comments + tags|
| POST   | `/api/posts`                | Create a post             |
| PUT    | `/api/posts/:id`            | Update a post             |
| DELETE | `/api/posts/:id`            | Delete a post             |
| GET    | `/api/comments/post/:postId`| Get comments for a post   |
| POST   | `/api/comments`             | Add a comment             |
| DELETE | `/api/comments/:id`         | Delete a comment          |
| GET    | `/api/tags`                 | List all tags with counts |
| GET    | `/api/tags/:tag/posts`      | Get posts by tag          |
