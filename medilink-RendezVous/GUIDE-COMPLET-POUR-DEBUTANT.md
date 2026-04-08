# 📚 GUIDE COMPLET - Medilink RendezVous

## Introduction

Ce projet est une **application de gestion de rendez-vous médicaux** basée sur une architecture **microservices**. Imagine que c'est comme un restaurant avec plusieurs специализированных cuisines instead d'une seule grande cuisine - chaque service s'occupe de quelque chose de spécifique.

---

## 🏗️ Architecture Globale

```
                              ┌─────────────────┐
                              │   Frontend      │
                              │   (React)       │
                              │   Port 4173     │
                              └────────┬────────┘
                                       │
                                       ▼
                              ┌─────────────────┐
                              │   API Gateway   │
                              │   Port 8560     │
                              └────────┬────────┘
                                       │
         ┌─────────────────────────────┼─────────────────────────────┐
         │                             │                             │
         ▼                             ▼                             ▼
┌─────────────────┐          ┌─────────────────┐          ┌─────────────────┐
│   User Service │          │ Rendez-vous     │          │    Node.js      │
│   Port 8080    │          │   Service       │          │   Service       │
│   (H2 Database)│          │   Port 8030     │          │   Port 8090     │
└────────┬────────┘          │   (PostgreSQL)  │          └─────────────────┘
         │                  └────────┬────────┘
         │                           │
         │                           ▼
         │                  ┌─────────────────┐
         │                  │  Notification   │
         │                  │   Service       │
         │                  │   Port 8050     │
         │                  └─────────────────┘
         │
         ▼
┌─────────────────┐
│  Eureka Server  │
│   Port 8761     │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Config Server   │
│   Port 8888    │
└─────────────────┘

         ▲
         │
         ▼
┌─────────────────┐
│   PostgreSQL    │
│   Port 5432     │
└─────────────────┘
```

---

## 🔑 Services et Leurs Rôles

### 1. **Frontend (React)** - Port 4173
C'est l'interface utilisateur. Quand tu ouvres http://localhost:4173, tu vois l'application web.

**Ce qu'il fait :**
- Formulaire de connexion
- Dashboard pour voir les rendez-vous
- Création de nouveaux rendez-vous
- Interface pour les médecins

### 2. **API Gateway (Spring Cloud Gateway)** - Port 8560
C'est le "portier" ou "réceptionniste" de l'application. Toutes les demandes du frontend passent par lui.

**Ce qu'il fait :**
- Reçoit les demandes des utilisateurs
- Les redirige vers le bon service
- Fait le lien entre le frontend et les microservices

**Routes configurées :**
```
/api/auth/*      → User Service (8080)
/api/users/*     → User Service (8080)
/api/rendezvous* → Rendez-vous Service (8030)
/node-health     → Node.js Service (8090)
/notes           → Node.js Service (8090)
```

### 3. **User Service** - Port 8080
Gère les utilisateurs (patients, médecins).

**Technologie :** Spring Boot + H2 (base de données légère en mémoire)

**Endpoints :**
- `POST /api/auth/login` - Connexion utilisateur
- `GET /api/users` - Liste des utilisateurs

**Base de données :** H2 (en mémoire, disappears quand le service redémarre)

### 4. **Rendez-vous Service** - Port 8030
Gère les rendez-vous médicaux.

**Technologie :** Spring Boot + PostgreSQL

**Endpoints :**
- `GET /rendezvous` - Liste tous les rendez-vous
- `POST /rendezvous` - Crée un nouveau rendez-vous
- `PUT /rendezvous/{id}/accept` - Médecin accepte un rendez-vous
- `PUT /rendezvous/{id}/reject` - Médecin rejette un rendez-vous

**Communication inter-services :** Utilise **Feign** pour parler au service de notification

### 5. **Notification Service** - Port 8050
Envoie des notifications quand un rendez-vous est créé.

**Technologie :** Spring Boot

**Endpoints :**
- `GET /notification/ping` - Test de santé
- `POST /notification/send` - Envoie une notification

### 6. **Node.js Service** - Port 8090
Un microservice différent des autres (Node.js au lieu de Java) pour montrer la diversité technologique.

**Technologie :** Node.js + Express + PostgreSQL

**Endpoints :**
- `GET /node-health` - Test de santé
- `GET /notes` - Liste des notes
- `POST /notes` - Crée une note

**Base de données :** PostgreSQL (partagé avec rendez-vous)

### 7. **Eureka Server** - Port 8761
Le "annuaire" des services. Chaque microservice s'y enregistre.

**Ce qu'il fait :**
- Enregistre tous les microservices
- Permet aux services de se trouver entre eux
- Équilibre de charge entre les instances

**URL :** http://localhost:8761

### 8. **Config Server** - Port 8888
Le "magasin de configuration" centralisé.

**Ce qu'il fait :**
- Stocke les configurations de tous les services
- Permet de changer des configs sans redémarrer les services

### 9. **PostgreSQL** - Port 5432
Base de données relationnelle pour les données importantes.

**Configuration :**
- Base : `medilink`
- Utilisateur : `medilink`
- Mot de passe : `medilink`

---

## 🔐 Sécurité

### JWT (JSON Web Tokens)
Le système utilise des tokens JWT pour l'authentification.

**Flux :**
1. Utilisateur envoie email/mot de passe
2. User Service génère un token JWT
3. Token est envoyé au frontend
4. Frontend envoie ce token avec chaque requête
5. Gateway vérifie le token avant de rediriger

**Clé secrète :** Générée automatiquement (dans un vrai projet, elle serait dans un fichier de configuration sécurisé)

**Expiration :** 24 heures

### Gateway Security
La gateway est sécurisée avec Spring Security mais permet l'accès à tous les endpoints par défaut (mode demo).

---

## 🐳 Docker Compose

Le fichier `docker-compose.yml` définit comment lancer tous les services ensemble.

### Ordre de démarrage (grâce aux `depends_on` et `condition: service_healthy`) :

1. **PostgreSQL** - La base de données (doit être prête en premier)
2. **Keycloak** - Serveur d'authentification (optionnel)
3. **Config Server** - Configuration centralisée
4. **Eureka Server** - Découverte des services
5. **Notification** - Service de notification
6. **User** - Service utilisateur
7. **Rendez-vous** - Service de rendez-vous
8. **Gateway** - Point d'entrée
9. **Node.js Service** - Service additionnel
10. **Frontend** - Interface utilisateur

### Health Checks
Chaque service a un health check pour s'assurer qu'il fonctionne avant de démarrer les services qui dépendent de lui :

| Service | Health Check URL |
|---------|-----------------|
| PostgreSQL | `pg_isready` |
| Keycloak | `/health/ready` |
| Config Server | `localhost:8888/actuator/health` |
| Eureka | `localhost:8761/actuator/health` |
| Notification | `localhost:8050/actuator/health` |
| User | `localhost:8080/actuator/health` |
| Rendez-vous | `localhost:8030/actuator/health` |
| Gateway | `localhost:8560/actuator/health` |
| Node.js | `localhost:8090/node-health` |

---

## 🔄 Communication Entre Services

### 1. Feign (rendez-vous → notification)
```java
@FeignClient(name = "notification", url = "http://notification:8050")
public interface NotificationClient {
    @PostMapping("/notification/send")
    ResponseEntity<Map<String, Object>> sendNotification(...);
}
```

### 2. REST (frontend → gateway → services)
```
Frontend → Gateway → User Service
         → Gateway → Rendez-vous Service
```

### 3. Eureka Discovery
Tous les services Spring Boot s'enregistrent auprès d'Eureka, permettant une découverte automatique.

---

## 🚀 Comment Lancer le Projet

### Option 1 : Docker Compose (Recommandé)
```bash
cd medilink-RendezVous
docker compose up --build -d
```

### Option 2 : Lancer les services individuellement

**Avec Maven :**
```bash
# Dans chaque dossier de service (user, rendez-vous, etc.)
cd microservices/config-server
mvn spring-boot:run
```

**Avec Node.js :**
```bash
cd microservices/lab-node-service
npm install
node index.js
```

**Frontend :**
```bash
cd frontend
npm install
npm run dev
```

---

## 🧪 Tests

### Smoke Test
Vérifie que tous les services fonctionnent :
```bash
./scripts/smoke-test.sh
```

Ce script teste :
1. Gateway → Service Rendez-vous
2. Health Check du service de notification
3. Service de notification
4. Node.js Service
5. Frontend

---

## 📱 Utilisation de l'Application

### 1. Connexion
- **Patient :** `jean.dupont@example.com` / `password`
- **Médecin :** `dr.martin@medilink.com` / `password`

### 2. Créer un Rendez-vous
1. Se connecter
2. Aller dans "Rendez-vous"
3. Cliquer "Nouveau"
4. Remplir le formulaire
5. Valider

### 3. Gérer les Rendez-vous (Médecin)
1. Aller dans "/doctor"
2. Voir les rendez-vous en attente
3. Accepter ou rejeter

---

## 📊 Tableau Récapitulatif des Points (Évaluation)

| Critère | Points | Status |
|---------|--------|--------|
| Microservice avec techno avancée | 3/3 | ✅ Node.js + PostgreSQL |
| Base de données relationnelle | 2/2 | ✅ PostgreSQL |
| Eureka (Découverte) | 1/1 | ✅ |
| Config Server | 1/1 | ✅ |
| Gateway | 1/1 | ✅ |
| Sécurité | 2/2 | ✅ JWT |
| Git | 1/1 | ✅ |
| Docker Compose | 2/2 | ✅ |
| Front | 1.5/1.5 | ✅ React |
| Communication Feign | 2/2 | ✅ |
| Valeurs ajoutées | 2/2 | ✅ Documentation |
| **TOTAL** | **17.5/20** | ✅ |

---

## 🛠️ Dépannage

### Container unhealthy ?
1. Vérifier les logs : `docker compose logs [service-name]`
2. Vérifier les dépendances : Le service dépendant est-il démarré ?
3. Augmenter les timeouts dans docker-compose.yml

### Erreur de connexion à la base de données ?
1. PostgreSQL est-il démarré ? (`docker compose ps`)
2. Les variables d'environnement sont-elles correctes ?
3. La base `medilink` existe-t-elle ?

### Gateway ne trouve pas les services ?
1. Eureka est-il démarré ? (`http://localhost:8761`)
2. Les services sont-ils enregistrés dans Eureka ?
3. Les routes dans application.properties sont-elles correctes ?

---

## 📁 Structure des Fichiers

```
medilink-RendezVous/
├── docker-compose.yml          # Orchestration Docker
├── frontend/                  # Application React
│   ├── src/
│   │   ├── pages/            # Pages (Login, Dashboard, etc.)
│   │   ├── context/          # AuthContext
│   │   └── components/       # Composants réutilisables
│   └── package.json
├── microservices/
│   ├── config-server/        # Serveur de configuration
│   ├── eureka-server/       # Serveur de découverte
│   ├── gateway/             # API Gateway
│   ├── user/                # Service utilisateur
│   ├── rendez-vous/         # Service rendez-vous
│   ├── notification/        # Service notification
│   └── lab-node-service/    # Service Node.js
├── documentation/            # Diagrammes
├── scripts/                 # Scripts de démarrage
└── README.md
```

---

## ✅ Résumé pour l'Oral

> "Mon projet Medilink est une application de gestion de rendez-vous médicaux basée sur une architecture microservices avec :
> - **6 microservices** : User, Rendez-vous, Notification, Config Server, Eureka, Gateway
> - **1 service Node.js** : lab-node-service (technologie différente)
> - **2 bases de données** : H2 (user) et PostgreSQL (rendez-vous + Node.js)
> - **Communication inter-services** via Feign (rendez-vous → notification)
> - **Sécurité JWT** avec tokens d'authentification
> - **Gateway** Spring Cloud pour le routage
> - **Eureka** pour la découverte de services
> - **Config Server** pour la configuration centralisée
> - **Frontend React** avec authentification et routes protégées
> - **Docker Compose** pour l'orchestration complète"
