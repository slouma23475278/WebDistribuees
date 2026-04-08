# 🚀 COMPLETE COMMAND GUIDE
## Medilink Rendez-Vous - Start Everything

---

## 📋 PREREQUISITES

Before running, make sure you have:

| Tool | Version | Check Command |
|------|---------|---------------|
| Docker | Latest | `docker --version` |
| Docker Compose | Latest | `docker-compose --version` |
| Java | 17+ | `java -version` |
| Maven | 3.8+ | `mvn -version` |
| Node.js | 18+ | `node --version` |
| npm | 9+ | `npm --version` |

---

## 🎯 STEP 1: CLEAN EVERYTHING (Recommended for fresh start)

```
bash
# Navigate to project directory
cd medilink-RendezVous

# Stop all containers and remove volumes (fresh start)
docker-compose down -v

# Remove all unused Docker images (optional cleanup)
docker system prune -a

# Remove any orphaned volumes
docker volume prune
```

---

## 🎯 STEP 2: BUILD ALL SERVICES

```
bash
# Build all Docker images without cache (fresh build)
docker-compose build --no-cache

# OR build with cache (faster)
docker-compose build
```

---

## 🎯 STEP 3: START ALL SERVICES

```
bash
# Start all services in detached mode (background)
docker-compose up -d

# OR start with logs visible (for debugging)
docker-compose up
```

---

## 🎯 STEP 4: VERIFY SERVICES ARE RUNNING

```
bash
# Check all container status
docker-compose ps

# Expected output should show all services as "Up"
# Name                          Command               Status    Ports
# -----------------------------------------------------------------------
# medilink-rendezvous-postgres-1    docker-entrypoint.sh postgres   Up      5432/tcp
# medilink-rendezvous-keycloak-1    /opt/jboss/tools/docker- ...   Up      8180/tcp
# medilink-rendezvous-config-server-1  java -jar ...              Up      8888/tcp
# medilink-rendezvous-eureka-server-1  java -jar ...              Up      8761/tcp
# medilink-rendezvous-user-1           java -jar ...              Up      8080/tcp
# medilink-rendezvous-paiement-1       java -jar ...              Up      8070/tcp
# medilink-rendezvous-consultation-1   java -jar ...              Up      8060/tcp
# medilink-rendezvous-ordenance-1      java -jar ...              Up      8040/tcp
# medilink-rendezvous-notification-1    java -jar ...              Up      8050/tcp
# medilink-rendezvous-rendez-vous-1    java -jar ...              Up      8030/tcp
# medilink-rendezvous-gateway-1        java -jar ...              Up      8560/tcp
# medilink-rendezvous-lab-node-service-1  docker-entrypoint.sh node      Up      8090/tcp
# medilink-rendezvous-frontend-1         /docker-entrypoint.sh n ...   Up      4173/tcp
```

---

## 🎯 STEP 5: TEST ENDPOINTS

### Test with curl (in separate terminal):

```
bash
# Test Gateway health
curl http://localhost:8560/actuator/health

# Test User Service (via Gateway)
curl http://localhost:8560/api/users

# Test Rendez-Vous Service (via Gateway)
curl http://localhost:8560/api/rendezvous

# Test Paiement Service (via Gateway)
curl http://localhost:8560/api/paiements

# Test Consultation Service (via Gateway)
curl http://localhost:8560/api/consultations

# Test Ordenance Service (via Gateway)
curl http://localhost:8560/api/ordenances

# Test Lab Node Service (direct)
curl http://localhost:8090/notes

# Test Eureka Server
curl http://localhost:8761

# Test Keycloak (Web UI)
# Open: http://localhost:8180
# Username: admin
# Password: admin
```

---

## 🎯 STEP 6: ACCESS THE APPLICATION

Open your browser:

| Service | URL |
|---------|-----|
| **Frontend** | http://localhost:4173 |
| **Gateway** | http://localhost:8560 |
| **Eureka Dashboard** | http://localhost:8761 |
| **Keycloak Admin** | http://localhost:8180 (admin/admin) |
| **H2 Console (Rendez-Vous)** | http://localhost:8030/h2 |

---

## 🎯 STEP 7: LOGS & MONITORING

```
bash
# View all logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f gateway
docker-compose logs -f user
docker-compose logs -f rendez-vous

# View logs with timestamps
docker-compose logs -f -t

# View last 100 lines of specific service
docker-compose logs --tail=100 gateway
```

---

## 🎯 STEP 8: TEST COMPLETE SCENARIO

### Scenario 1: Login Flow
```
bash
# Login via API
curl -X POST http://localhost:8560/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"jean.dupont@example.com","password":"password"}'
```

### Scenario 2: Create Appointment
```
bash
# Create appointment via API
curl -X POST http://localhost:8560/api/rendezvous \
  -H "Content-Type: application/json" \
  -d '{
    "patientName": "Jean Dupont",
    "doctorName": "Dr. Marie Martin",
    "date": "2025-02-15",
    "time": "10:00",
    "reason": "Consultation générale",
    "status": "PENDING"
  }'
```

### Scenario 3: Get All Appointments
```
bash
curl http://localhost:8560/api/rendezvous
```

### Scenario 4: Accept/Reject Appointment
```
bash
# Accept appointment (replace 1 with actual ID)
curl -X PUT http://localhost:8560/api/rendezvous/1/accept

# Reject appointment
curl -X PUT http://localhost:8560/api/rendezvous/1/reject
```

### Scenario 5: Get User with Payments (Feign Test)
```
bash
curl http://localhost:8560/api/users/1/paiements
```

---

## 🎯 STEP 9: DATABASE COMMANDS

```
bash
# Access PostgreSQL container
docker exec -it medilink-rendezvous-postgres-1 psql -U medilink

# List all tables
docker exec -it medilink-rendezvous-postgres-1 psql -U medilink -c "\dt"

# Query data
docker exec -it medilink-rendezvous-postgres-1 psql -U medilink -c "SELECT * FROM notes;"

# Exit PostgreSQL
\q
```

---

## 🎯 STEP 10: STOP & RESTART

```
bash
# Stop all services (keep data)
docker-compose stop

# Start all services again
docker-compose start

# Stop and remove everything
docker-compose down

# Stop and remove volumes (complete reset)
docker-compose down -v
```

---

## 📌 COMPLETE ONE-LINER COMMAND SEQUENCE

If you want to run everything in sequence:

```
bash
# 1. Clean and rebuild
cd medilink-RendezVous && docker-compose down -v && docker-compose build --no-cache

# 2. Start all services
docker-compose up -d

# 3. Wait for services to start (about 60 seconds)
echo "Waiting for services to start..." && sleep 60

# 4. Check status
docker-compose ps

# 5. Test gateway
curl -s http://localhost:8560/actuator/health

# 6. Show access URLs
echo "
✅ Services Started Successfully!

📱 Frontend:     http://localhost:4173
🌐 Gateway:      http://localhost:8560
📊 Eureka:       http://localhost:8761
🔐 Keycloak:    http://localhost:8180 (admin/admin)
🗄️  PostgreSQL:  localhost:5432 (medilink/medilink)
"
```

---

## 🔧 ALTERNATIVE: RUN WITHOUT DOCKER (Development Mode)

If you want to run services locally without Docker:

```
bash
# Terminal 1: PostgreSQL
docker run -p 5432:5432 -e POSTGRES_DB=medilink -e POSTGRES_USER=medilink -e POSTGRES_PASSWORD=medilink postgres:16

# Terminal 2: Start each microservice
cd medilink-RendezVous/microservices/eureka-server
mvn spring-boot:run

# Terminal 3: Gateway
cd medilink-RendezVous/microservices/gateway/getway
mvn spring-boot:run

# Terminal 4-10: Other services (similar pattern)
# ... repeat for user, rendez-vous, paiement, etc.

# Terminal 11: Frontend
cd medilink-RendezVous/frontend
npm install
npm run dev
```

---

## 🆘 TROUBLESHOOTING

### Services not starting?
```
bash
# Check logs
docker-compose logs [service-name]

# Restart specific service
docker-compose restart [service-name]
```

### Port already in use?
```
bash
# Find process using port
netstat -ano | findstr "8080"  # Windows
lsof -i :8080                   # Mac/Linux

# Kill the process
taskkill /PID [PID] /F          # Windows
kill -9 [PID]                   # Mac/Linux
```

### Database connection issues?
```
bash
# Check PostgreSQL is running
docker-compose ps postgres

# Restart PostgreSQL
docker-compose restart postgres
```

### Out of disk space?
```
bash
# Clean Docker
docker system prune -a
docker volume prune
```

---

## ✅ FINAL CHECKLIST

Before presenting to your professor, verify:

- [ ] All 13 containers are running (`docker-compose ps`)
- [ ] Frontend accessible at http://localhost:4173
- [ ] Gateway responds at http://localhost:8560/actuator/health
- [ ] Can login with demo credentials
- [ ] Can create appointment
- [ ] Can view appointments in dashboard
- [ ] Feign communication works (User → Paiement)

---

## 📞 QUICK REFERENCE

| Action | Command |
|--------|---------|
| Start everything | `docker-compose up -d` |
| Stop everything | `docker-compose down` |
| View logs | `docker-compose logs -f` |
| Check status | `docker-compose ps` |
| Rebuild | `docker-compose build --no-cache` |
| Fresh start | `docker-compose down -v && docker-compose up -d` |

---

**You're all set! 🚀**
