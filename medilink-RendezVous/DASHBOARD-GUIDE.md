# Guide Complet - Medilink Rendez-Vous

## Table des Matières
1. [Architecture Microservices](#architecture-microservices)
2. [Description des Composants](#description-des-composants)
3. [Guide d'Exécution](#guide-dexécution)

---

## 1. Architecture Microservices

### Vue d'Ensemble

MediLink est une application de gestion médicale basée sur une architecture **microservices** utilisant **Spring Boot** et **Spring Cloud**. L'architecture est conçue pour être scalable, maintenable et résiliente.

### Schéma de l'Architecture

```
                                    [Frontend React/Vite]
                                             |
                                       Port: 4173
                                             |
                                         [Gateway]
                                    Port: 8560 (Spring Cloud Gateway)
                                             |
        +----------------+----------------+----------------+
        |                |                |                |
   [Eureka Server]  [Config Server]  [PostgreSQL]   [Keycloak]
     Port: 8761         Port: 8888      Port: 5432      Port: 8180
        |                |                |
        +--------+-------+                |
                 |                        |
    +------------+------------+  +--------+----------+
    |            |            |  |                 |
[Rendez-Vous] [User]    [Notification]  [Lab Service]
  Port: 8030  Port: 8081   Port: 8050     Port: 8090
    |            |            |               |
    +------------+------------+--------------+---------------+
                            |
                     [Consultation]
                       Port: 8040
                            |
                     [Paiement]
                       Port: 8070
                            |
                     [Ordenance]
                       (pas de port exposé)
```

### Composants Infrastructure

| Service | Port | Technologie | Rôle |
|---------|------|-------------|------|
| **Eureka Server** | 8761 | Spring Boot | Service Discovery - Enregistrement et découverte des microservices |
| **Config Server** | 8888 | Spring Cloud Config | Gestion centralisée de la configuration |
| **Gateway** | 8560 | Spring Cloud Gateway | Point d'entrée unique - Routage des requêtes |
| **PostgreSQL** | 5432 | Base de données relationnelle | Stockage des données |
| **Keycloak** | 8180 | Identity Provider | Authentification et autorisation |
| **Frontend** | 4173 | React + Vite | Interface utilisateur |

### Composants Métier

| Microservice | Port | Description |
|--------------|------|-------------|
| **rendez-vous** | 8030 | Gestion des rendez-vous médicaux |
| **user** | 8081 | Gestion des utilisateurs et des patients |
| **consultation** | 8040 | Gestion des consultations médicales |
| **paiement** | 8070 | Gestion des paiements |
| **ordenance** | - | Gestion des ordonnances médicales |
| **notification** | 8050 | Envoi des notifications (emails) |
| **lab-node-service** | 8090 | Service Node.js pour les analyses de laboratoire |

---

## 2. Description des Composants

### 2.1 Gateway (API Gateway)
- **Technologie**: Spring Cloud Gateway
- **Rôle**: Point d'entrée unique pour tous les clients
- **Fonctionnalités**:
  - Routage des requêtes vers les microservices appropriés
  - Gestion CORS (Cross-Origin Resource Sharing)
  - Load balancing
  - Fallback statique en cas d'indisponibilité d'Eureka

**Routes configurées**:
- `/rendezvous/**` → Service Rendez-Vous (port 8030)
- `/notification/**` → Service Notification (port 8050)
- `/node-health/**`, `/notes/**` → Lab Node Service (port 8090)

### 2.2 Eureka Server (Service Discovery)
- **Technologie**: Netflix Eureka
- **Rôle**: Registre central de tous les microservices
- **URL**: `http://localhost:8761`
- **Fonctionnalités**:
  - Enregistrement automatique des microservices
  - Découverte dynamique des services
  - Load balancing côté client

### 2.3 Config Server
- **Technologie**: Spring Cloud Config
- **Rôle**: Gestion centralisée des configurations
- **URL**: `http://localhost:8888`
- **Configuration**: Les fichiers de configuration sont dans `microservices/config-server/src/main/resources/config/`

### 2.4 Service Rendez-Vous
- **Port**: 8030
- **Base de données**: H2 (fichier local)
- **API REST**: 
  - `GET /rendezvous` - Liste tous les rendez-vous
  - `POST /rendezvous` - Créer un nouveau rendez-vous
  - Paramètres: patientName, doctorName, date, time, status

### 2.5 Service User
- **Port**: 8081
- **Rôle**: Gestion des utilisateurs
- **Communication**: Utilise un client Feign pour communiquer avec le service Paiement

### 2.6 Service Consultation
- **Port**: 8040
- **Rôle**: Gestion des consultations médicales

### 2.7 Service Paiement
- **Port**: 8070
- **Rôle**: Gestion des paiements

### 2.8 Service Notification
- **Port**: 8050
- **Rôle**: Envoi des notifications par email
- **Communication asynchrone**: Reçoit les messages via la communication inter-services

### 2.9 Frontend
- **Technologie**: React + Vite
- **Port**: 4173
- **Fonctionnalités**:
  - Dashboard avec état des services
  - Gestion des rendez-vous
  - Gestion des consultations
  - Gestion des ordonnances

---

## 3. Guide d'Exécution

### Prérequis

Assurez-vous d'avoir installé:
- **Docker** et **Docker Compose**
- **Java** (JDK 17+)
- **Maven** (pour les microservices Java)
- **Node.js** et **npm** (pour le frontend)

### Méthode 1: Utiliser Docker Compose (Recommandée)

C'est la méthode la plus simple pour lancer tous les services.

```bash
# Aller dans le répertoire du projet
cd medilink-RendezVous

# Lancer tous les services avec Docker Compose
docker-compose up --build
```

Cette commande va:
1. Construire et lancer chaque microservice dans des conteneurs Docker
2. Configurer le réseau entre les services
3. Démarrer la base de données PostgreSQL
4. Démarrer Keycloak pour l'authentification
5. Lancer le frontend

**URLs d'accès**:
- Frontend: `http://localhost:4173`
- Eureka Dashboard: `http://localhost:8761`
- Keycloak: `http://localhost:8180` (admin/admin)
- Config Server: `http://localhost:8888`

### Méthode 2: Lancement Manuel (Pour le Développement)

Si vous souhaitez lancer les services séparément pour le développement:

#### Étape 1: Lancer l'Infrastructure

```
bash
# Lancer PostgreSQL
docker run -d --name medilink-postgres \
  -e POSTGRES_DB=medilink \
  -e POSTGRES_USER=medilink \
  -e POSTGRES_PASSWORD=medilink \
  -p 5432:5432 postgres:16

# Lancer Keycloak
docker run -d --name medilink-keycloak \
  -e KEYCLOAK_ADMIN=admin \
  -e KEYCLOAK_ADMIN_PASSWORD=admin \
  -p 8180:8180 \
  quay.io/keycloak/keycloak:25.0 start-dev
```

#### Étape 2: Lancer les Microservices Java

Pour chaque microservice, exécutez:

```
bash
# Pour chaque service (exemple: config-server)
cd microservices/config-server
./mvnw spring-boot:run

# Ensuite eureka-server
cd microservices/eureka-server
./mvnw spring-boot:run

# Ensuite gateway
cd microservices/gateway/getway
./mvnw spring-boot:run

# Et ainsi de suite...
```

#### Étape 3: Lancer le Frontend

```
bash
cd frontend
npm install
npm run dev
```

### Commandes Utiles

```
bash
# Voir les logs d'un conteneur
docker logs <nom_du_conteneur>

# Arrêter tous les conteneurs
docker-compose down

# Reconstruire un service spécifique
docker-compose up --build <nom_du_service>

# Voir l'état des services
docker-compose ps
```

### Vérification du Bon Fonctionnement

1. **Vérifier Eureka**: Ouvrez `http://localhost:8761` et vérifiez que tous les services sont enregistrés

2. **Vérifier le Frontend**: Ouvrez `http://localhost:4173` et utilisez l'application

3. **Tester les APIs**:
```
bash
# Test service rendez-vous
curl http://localhost:8560/rendezvous

# Test service consultation  
curl http://localhost:8560/consultations

# Test service ordonnance
curl http://localhost:8560/ordenances
```

### Dépannage

#### Problème: Service non enregistré auprès d'Eureka
- Vérifiez que Eureka est bien démarré
- Vérifiez la configuration `eureka.client.service-url.defaultZone`

#### Problème: CORS error sur le frontend
- Le Gateway est configuré avec CORS activé pour tous les origins

#### Problème: Base de données inaccessible
- Vérifiez que PostgreSQL est démarré
- Vérifiez les credentials dans la configuration

---

## Annexe: Variables d'Environnement

| Variable | Valeur par défaut | Description |
|----------|-------------------|-------------|
| `POSTGRES_DB` | medilink | Nom de la base de données |
| `POSTGRES_USER` | medilink | Utilisateur PostgreSQL |
| `POSTGRES_PASSWORD` | medilink | Mot de passe PostgreSQL |
| `KEYCLOAK_ADMIN` | admin | Administrateur Keycloak |
| `KEYCLOAK_ADMIN_PASSWORD` | admin | Mot de passe admin Keycloak |

---

*Document généré pour MediLink - Architecture Microservices*
