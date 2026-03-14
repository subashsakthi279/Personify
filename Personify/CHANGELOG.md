# Changelog

All notable changes to **Personify** are documented here.

## [1.1.0] - 2025-06
### Added
- Tag system: posts can now be tagged and filtered by tag
- HorizontalPodAutoscaler for backend (scales 2–6 pods based on CPU)
- Rate limiting middleware (express-rate-limit) on all API routes
- Helmet.js security headers on the Express server
- Multi-AZ RDS MySQL with automated backups via Terraform
- Trivy container image scanning step in CI/CD pipeline

### Changed
- Upgraded Node.js base image from 18 to 20 (LTS)
- Replaced single-replica MySQL pod with persistent volume claim on `gp2` storage class

## [1.0.0] - 2025-03
### Added
- Initial release of Personify personal blogging platform
- React 18 frontend with dark glassmorphism UI
- Node.js 20 + Express REST API backend
- MySQL 8 database with connection pooling via `mysql2`
- Full CRUD for posts and comments
- Multi-stage Docker builds for frontend and backend
- docker-compose setup for local development
- GitHub Actions CI/CD pipeline (test → build → push → deploy)
- Kubernetes manifests: Namespace, ConfigMap, Secret, Deployments, Services, Ingress
- Terraform infrastructure: VPC, EKS (managed node groups), RDS MySQL
- AWS ALB Ingress Controller for EKS routing
- EC2 bare-metal deployment script (`deploy/setup.sh`)
- Rolling deployment strategy with zero-downtime updates
