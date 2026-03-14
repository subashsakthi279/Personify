# ✦ Personify — Personal Blogging Platform

> A modern three-tier personal blogging platform built with React, Node.js, and MySQL — deployed end-to-end on AWS using Docker, Kubernetes (EKS), Terraform, and GitHub Actions CI/CD.

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-20-339933?style=flat-square&logo=node.js)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)
![Kubernetes](https://img.shields.io/badge/Kubernetes-EKS-326CE5?style=flat-square&logo=kubernetes&logoColor=white)
![Terraform](https://img.shields.io/badge/Terraform-1.6+-7B42BC?style=flat-square&logo=terraform&logoColor=white)
![CI/CD](https://img.shields.io/badge/CI%2FCD-GitHub_Actions-2088FF?style=flat-square&logo=github-actions&logoColor=white)

---

## ✨ Features

- 📝 Create, edit, and delete blog posts with emoji vibes
- 💬 Comment on posts
- 🏷️ Tag posts and browse by tag
- 🔍 Search posts by title or author
- 🎨 Dark glassmorphism UI built in React
- 🔒 Helmet.js security headers + rate limiting on all API routes
- 🏥 Health check endpoint for container orchestration
- 🐳 Fully containerised with multi-stage Docker builds
- ☸️ Production-ready Kubernetes manifests with HPA autoscaling
- 🌩️ One-command AWS infrastructure provisioning via Terraform
- 🔁 Automated CI/CD: test → build → security scan → deploy

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      Internet                           │
└──────────────────────────┬──────────────────────────────┘
                           │
                    ┌──────▼──────┐
                    │  AWS ALB    │
                    └──────┬──────┘
                           │
          ┌────────────────┴────────────────┐
          │                                 │
   ┌──────▼──────┐                   ┌──────▼──────┐
   │  Frontend   │                   │   Backend   │
   │  React+Nginx│                   │  Node+Express│
   │  2 replicas │                   │  2-6 replicas│
   └─────────────┘                   └──────┬──────┘
                                            │
                                     ┌──────▼──────┐
                                     │  RDS MySQL  │
                                     │   Multi-AZ  │
                                     └─────────────┘
```

See [docs/architecture.md](docs/architecture.md) for the full breakdown including DB schema, API reference, and Kubernetes resource table.

---

## 📁 Project Structure

```
Personify/
├── .github/
│   └── workflows/
│       └── ci-cd.yml          # GitHub Actions pipeline
├── backend/                   # Node.js Express API
│   ├── src/
│   │   ├── config/db.js       # MySQL2 connection pool + schema init
│   │   ├── routes/
│   │   │   ├── posts.js
│   │   │   ├── comments.js
│   │   │   └── tags.js
│   │   └── index.js           # Express server entry point
│   ├── Dockerfile
│   └── package.json
├── frontend/                  # React (Vite) frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/global.css
│   │   └── App.jsx
│   ├── nginx.conf             # Nginx for static serving + API proxy
│   ├── Dockerfile
│   └── package.json
├── k8s/                       # Kubernetes manifests
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── secret.yaml
│   ├── mysql-deployment.yaml
│   ├── backend-deployment.yaml
│   ├── frontend-deployment.yaml
│   └── ingress.yaml
├── terraform/                 # AWS infrastructure as code
│   ├── main.tf                # VPC, EKS, RDS
│   ├── variables.tf
│   ├── outputs.tf
│   └── terraform.tfvars.example
├── deploy/                    # EC2 bare-metal deployment
│   ├── setup.sh
│   └── personify-nginx.conf
├── docs/
│   └── architecture.md
├── docker-compose.yml
├── .env.example
├── CHANGELOG.md
└── README.md
```

---

## 🚀 Quick Start — Local Development (Docker)

**Prerequisites:** Docker & Docker Compose installed.

```bash
git clone https://github.com/subashsakthi279/Personify.git
cd Personify
docker compose up
```

Open **http://localhost** in your browser. That's it.

| Service  | URL                   |
|----------|-----------------------|
| Frontend | http://localhost      |
| API      | http://localhost:5000 |
| MySQL    | localhost:3306        |

---

## 🧑‍💻 Local Development (Without Docker)

**Prerequisites:** Node.js 20+, MySQL 8+

### Backend

```bash
cd backend
npm install
cp ../.env.example .env   # fill in your DB credentials
npm run dev               # starts on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev               # starts on http://localhost:3000
```

---

## ☁️ Deploy on AWS EC2 (Bare Metal)

1. Launch an **Ubuntu 22.04** EC2 instance with ports 22 and 80 open.
2. Transfer the project and SSH in:

```bash
scp -r -i your-key.pem ./Personify ubuntu@<EC2_IP>:~/Personify
ssh -i your-key.pem ubuntu@<EC2_IP>
```

3. Run the setup script:

```bash
cd ~/Personify
chmod +x deploy/setup.sh
./deploy/setup.sh
```

The script installs Node.js 20, MySQL 8, Nginx, and PM2 — then builds and starts everything automatically.

---

## ☸️ Deploy to Kubernetes (EKS)

### 1. Provision infrastructure with Terraform

```bash
cd terraform
cp terraform.tfvars.example terraform.tfvars
# Edit terraform.tfvars with your values
terraform init
terraform plan
terraform apply
```

### 2. Configure kubectl

```bash
aws eks update-kubeconfig --name personify-eks --region us-east-1
```

### 3. Apply manifests

```bash
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/secret.yaml
kubectl apply -f k8s/mysql-deployment.yaml
kubectl apply -f k8s/backend-deployment.yaml
kubectl apply -f k8s/frontend-deployment.yaml
kubectl apply -f k8s/ingress.yaml
```

### 4. Get the app URL

```bash
kubectl get ingress -n personify
```

---

## 🔁 CI/CD Pipeline (GitHub Actions)

The pipeline triggers on every push to `main` and runs four jobs in sequence:

```
Push to main
     │
     ▼
┌──────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────┐
│ Lint &   │───▶│ Build & Push │───▶│ Trivy Image  │───▶│ Deploy   │
│ Test     │    │ to DockerHub │    │ Security Scan│    │ to EKS   │
└──────────┘    └──────────────┘    └──────────────┘    └──────────┘
```

**Required GitHub Secrets:**

| Secret                  | Description                          |
|-------------------------|--------------------------------------|
| `DOCKERHUB_USERNAME`    | Your DockerHub username              |
| `DOCKERHUB_TOKEN`       | DockerHub access token               |
| `AWS_ACCESS_KEY_ID`     | AWS IAM key with EKS permissions     |
| `AWS_SECRET_ACCESS_KEY` | AWS IAM secret                       |
| `AWS_REGION`            | e.g. `us-east-1`                     |
| `EKS_CLUSTER_NAME`      | e.g. `personify-eks`                 |

---

## 📡 API Endpoints

| Method | Endpoint                     | Description                |
|--------|------------------------------|----------------------------|
| GET    | `/api/health`                | Health check               |
| GET    | `/api/posts`                 | List all posts             |
| GET    | `/api/posts/:id`             | Get post + comments + tags |
| POST   | `/api/posts`                 | Create a post              |
| PUT    | `/api/posts/:id`             | Update a post              |
| DELETE | `/api/posts/:id`             | Delete a post              |
| GET    | `/api/comments/post/:postId` | Get comments for a post    |
| POST   | `/api/comments`              | Add a comment              |
| DELETE | `/api/comments/:id`          | Delete a comment           |
| GET    | `/api/tags`                  | List all tags with counts  |
| GET    | `/api/tags/:tag/posts`       | Get posts by tag           |

---

## 🌿 Branch Strategy

| Branch   | Purpose                                                       |
|----------|---------------------------------------------------------------|
| `main`   | Stable source code + EC2 bare-metal deployment               |
| `devops` | Full DevOps — Docker, Kubernetes (EKS), Terraform, CI/CD     |

---

## 🛠️ Tech Stack

| Layer          | Technology                        |
|----------------|-----------------------------------|
| Frontend       | React 18, Vite, React Router 6    |
| Backend        | Node.js 20, Express 4             |
| Database       | MySQL 8.0 (mysql2 driver)         |
| Containerisation| Docker, Docker Compose           |
| Orchestration  | Kubernetes (AWS EKS)              |
| Infrastructure | Terraform (VPC, EKS, RDS)        |
| CI/CD          | GitHub Actions                    |
| Web Server     | Nginx                             |
| Process Manager| PM2 (EC2 deployment)              |
| Security       | Helmet.js, express-rate-limit, Trivy |

---

Built with 💜 by [Subash Sakthi](https://github.com/subashsakthi279)
