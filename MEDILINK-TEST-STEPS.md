# STEPS EXACTS : Tests Microservices Spring Boot + Node.js (Lab Node)

## 🚀 PRÉ-REQUIS (Exécuter d'abord)
```cmd
cd medilink-RendezVous
docker-compose up -d
REM Attendre 180s (Keycloak lent)
docker ps  # 10 containers UP ?
```

## 1️⃣ SPRING BOOT : User Service (Java + JPA + Eureka + JWT)

| # | COMMANDE EXACTE | RÉSULTAT ATTENDU |
|---|:---------------|:----------------|
| 1 | `curl -s http://localhost:8560/user/actuator/health` | `{\"status\":\"UP\"}` |
| 2 | `curl -s http://localhost:8560/user/api/users` | `[]` ou `[{...}]` |
| 3 | `curl -X POST http://localhost:8560/user/api/users -H \"Content-Type: application/json\" -d \"{\\\"email\\\":\\\"test1@test.com\\\",\\\"nom\\\":\\\"DUPONT\\\",\\\"prenom\\\":\\\"Jean\\\",\\\"password\\\":\\\"test123\\\",\\\"role\\\":\\\"PATIENT\\\"}\"` | `201` + user JSON |
| 4 | `curl http://localhost:8560/user/api/users` | Liste avec `id:1` |
| 5 | Ouvrir `http://localhost:8761` | `user-service:8080` UP |

## 2️⃣ NODE.JS : Lab Node Service (Express + PostgreSQL)

| # | COMMANDE EXACTE | RÉSULTAT ATTENDU |
|---|:---------------|:----------------|
| 1 | `curl -s http://localhost:8090/node-health` | `{\"status\":\"healthy\"}` |
| 2 | `curl -s http://localhost:8090/api/labs` | `[]` ou `[{...}]` |
| 3 | `curl -X POST http://localhost:8090/api/labs -H \"Content-Type: application/json\" -d \"{\\\"name\\\":\\\"Lab Central\\\",\\\"address\\\":\\\"123 Rue\\\",\\\"phone\\\":\\\"0123456789\\\"}\"` | `201` + lab JSON |
| 4 | `curl http://localhost:8090/api/labs` | Liste avec `id:1` |
| 5 | `docker exec -it medilink-postgres-1 psql -U medilink -d medilink -c \"\\dt\"` | `labs` table visible |

## 3️⃣ SCÉNARIO INTÉGRÉ : RDV + Notification (Feign)

```cmd
REM Créer user + lab d'abord (étapes 1.3 + 2.3^)

REM Test complet RDV:
curl -X POST http://localhost:8560/rendez-vous/api/rendezvous ^
-H \"Content-Type: application/json\" ^
-d \"{\\\"patientId\\\":1,\\\"medecinId\\\":1,\\\"date\\\":\\\"2024-12-15T10:00\\\",\\\"motif\\\":\\\"Test\\\"}\"

REM Vérif logs:
docker logs medilink-rendez-vous-1 | findstr Notification
```

## 4️⃣ ONE-CLICK TEST
```
test-medilink-complete.bat
```

## ✅ CRITÈRES VALIDÉS
- [ ] Spring Boot CRUD + Eureka
- [ ] Node.js + DB PostgreSQL  
- [ ] Gateway routing 8560→8080/8090
- [ ] Feign inter-services
- [ ] Keycloak JWT (admin/admin)

**Copiez-collez chaque commande terminal par terminal !**
