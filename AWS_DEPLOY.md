# AWS EC2 Deployment & Update Commands

### Quick Deploy Script (run anytime from your PC)

Make sure your changes are committed, then run:

```bash
./deploy-aws.sh
```

[deploy-aws.sh](deploy-aws.sh) automatically checks for uncommitted changes, pushes `main` to GitHub if ahead, pulls on EC2 (`15.252.18.255`), rebuilds Docker Compose, prunes old build cache/images, prints container & disk status, and verifies HTTP `200` on the live site.

---

### Manual Step-by-Step Commands

> Run Step 0 on your local PC first if you have unpushed commits.

### 0. Push local commits to GitHub (run on your PC)

```bash
git push origin main
```

---

### 1. Log into the EC2 server (run on your PC)

```bash
ssh -i zeal2.pem ubuntu@15.252.18.255
```

### 2. Go to the app folder (run on EC2)

```bash
cd /var/www/zealhealing
```

### 3. Discard any temporary Dockerfile edits on EC2 so `git pull` won't conflict

```bash
git checkout -- backend/Dockerfile frontend/Dockerfile
```

### 4. Pull the latest code from GitHub

```bash
git pull origin main
```

### 5. Rebuild and restart the Docker containers

```bash
sudo docker compose up -d --build
```

### 6. Clean up old Docker build cache and unused image layers (saves disk space)

```bash
sudo docker builder prune -af
sudo docker image prune -f
```

### 7. Verify all containers are running and healthy

```bash
sudo docker compose ps
```

---

### Optional: Single-command deploy from your PC

```bash
ssh -i zeal2.pem ubuntu@15.252.18.255 'cd /var/www/zealhealing && git checkout -- backend/Dockerfile frontend/Dockerfile && git pull origin main && sudo docker compose up -d --build && sudo docker builder prune -af && sudo docker image prune -f && sudo docker compose ps'
```

