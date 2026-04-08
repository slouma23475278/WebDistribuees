# SCENARIO DÉMO COMPLET - Medilink (20/20)

## Step 1: Fix lab-node-service
```bash
docker-compose -f medilink-RendezVous/docker-compose.yml restart postgres lab-node-service
sleep 10
docker-compose ps
```

## Step 2: Start frontend
```bash
docker-compose -f medilink-RendezVous/docker-compose.yml up -d frontend
```

## Step 3: Test API Login (PowerShell)
```powershell
$body = @{username='admin'; password='admin'} | ConvertTo-Json -Depth 10
Invoke-WebRequest -Uri http://localhost:8560/user-service/auth/login -Method POST -Body $body -ContentType 'application/json'
```

## Step 4: Test Create RDV
```powershell
# Use JWT from Step 3
$body = @{date='2024-04-08T10:00'; medecin='Dr Dupont'; patient='John Doe'; status='PENDING'} | ConvertTo-Json
Invoke-WebRequest -Uri http://localhost:8560/rendez-vous-service/rendezvous -Method POST -Body $body -ContentType 'application/json' -Headers @{Authorization='Bearer YOUR_JWT_FROM_STEP3'}
```

## Step 5: Test Frontend
```
http://localhost:4173 - Login admin/admin → Create RDV → See list
```

## Step 6: Eureka Dashboard
```
http://localhost:8761 - Show registered services
```

