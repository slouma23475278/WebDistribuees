# 🏥 Guide de Simulation - Medilink

Ce guide explique étape par étape comment lancer et tester le projet Medilink.

---

## 📋 Prérequis

Assurez-vous d'avoir installé:
- **Java 17** (JDK)
- **Maven 3.9+**
- **Node.js 20+**
- **Docker Desktop**
- **npm**

---

## 🚀 Étape 1: Démarrer PostgreSQL (Docker)

```
bash
# Ouvrir Docker Desktop puis exécuter:
docker run -d --name medilink-postgres ^
  -e POSTGRES_DB=medilink ^
  -e POSTGRES_USER=medilink ^
  -e POSTGRES_PASSWORD=medilink ^
  -p 5432:5432 ^
  postgres:16
```

---

## 🚀 Étape 2: Démarrer le Node Service

```
bash
# Ouvrir un terminal dans le dossier:
cd medilink-RendezVous\microservices\lab-node-service

# Installer les dépendances:
npm install

# Démarrer le service:
node index.js
```

Le service écoute sur **http://localhost:8090**

---

## 🚀 Étape 3: Démarrer les Microservices Java

Vous avez besoin de 4 terminals différents (ou lancez-les en arrière-plan):

### Terminal 1 - Config Server (8888)
```
bash
cd medilink-RendezVous\microservices\config-server
mvn spring-boot:run
```

### Terminal 2 - Eureka Server (8761)
```
bash
cd medilink-RendezVous\microservices\eureka-server
mvn spring-boot:run
```
Attendez 30 secondes avant de continuer.

### Terminal 3 - Rendez-vous Service (8030)
```
bash
cd medilink-RendezVous\microservices\rendez-vous
mvn spring-boot:run
```

### Terminal 4 - Gateway (8560)
```
bash
cd medilink-RendezVous\microservices\gateway\getway
mvn spring-boot:run
```

---

## 🚀 Étape 4: Démarrer le Frontend

```
bash
# Nouveau terminal:
cd medilink-RendezVous\frontend
npm install
npm run dev
```

Le frontend démarre sur **http://localhost:4173**

---

## ✅ Tests de Validation

### Test 1: Vérifier Node Service
```
bash
curl http://localhost:8090/node-health
```
**Résultat attendu:** `{"status":"ok","dbTime":"..."}`

### Test 2: Vérifier Gateway → Rendez-vous
```
bash
curl http://localhost:8560/rendezvous
```
**Résultat attendu:** `[{"id":1,"date":"...","status":"PENDING"}]`

### Test 3: Vérifier Frontend
Ouvrez **http://localhost:4173** dans votre navigateur

---

## 🎯 Ce que vous verrez

1. **Dashboard Medilink** avec:
   - Cartes de statut des services (Gateway, Node, PostgreSQL)
   - Tableau des rendez-vous médicaux
   - Health JSON du Node service

2. **Interactions:**
   - Bouton "Actualiser" pour recharger les données
   - Bouton "Réessayer" en cas d'erreur
   - Auto-refresh toutes les 30 secondes

---

## 🐛 Dépannage

### Erreur "Failed to fetch"
→ Le frontend n'a pas été redémarré après les modifications

### Erreur Connection refused
→ Vérifier que tous les services sont démarrés:
```
bash
netstat -an | findstr "8090 8560 8761 8888 5432"
```

### Erreur PostgreSQL
→ Redémarrer le container:
```
bash
docker restart medilink-postgres
```

---

## 📊 Architecture de la Simulation

```
┌──────────────────────────────────────────────────────────┐
│                    Navigateur                            │
│              http://localhost:4173                       │
└──────────────────────┬───────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │                             │
        ▼                             ▼
┌───────────────┐             ┌───────────────┐
│ Proxy Vite   │             │ Direct Node   │
│ /api/gateway │             │ /api/node     │
└───────┬───────┘             └───────┬───────┘
        │                             │
        ▼                             ▼
┌───────────────┐             ┌───────────────┐
│ Gateway:8560  │             │ Node.js:8090   │
└───────┬───────┘             └───────┬───────┘
        │                             │
        ▼                             ▼
┌───────────────┐             ┌───────────────┐
│ Rendez-vous   │             │ PostgreSQL    │
│ Service:8030  │             │ Docker:5432   │
└───────────────┘             └───────────────┘
```

---

## ⏱️ Résumé des Ports

| Service | Port | URL |
|---------|------|-----|
| Frontend | 4173 | http://localhost:4173 |
| Gateway | 8560 | http://localhost:8560 |
| Node Service | 8090 | http://localhost:8090 |
| Rendez-vous | 8030 | http://localhost:8030 |
| Eureka | 8761 | http://localhost:8761 |
| Config Server | 8888 | http://localhost:8888 |
| PostgreSQL | 5432 | localhost:5432 |

---

## 🎬 Simulation Rapide

Si vous voulez tester rapidement sans tout démarrer:

```bash
# Test simple sans démarrer tous les services:
curl http://localhost:4173/api/gateway/rendezvous
curl http://localhost:4173/api/node/node-health
```

Cela fonctionne car le Node service et la Gateway sont déjà en cours d'exécution!
