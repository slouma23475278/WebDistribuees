# 📚 GUIDE DE PRÉSENTATION - Medilink Microservices
## Validation: Applications Web Distribuées

---

## 🏗️ ARCHITECTURE INTERNE DU PROJET

### Vue d'ensemble

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                                │
│                    http://localhost:4173                                │
│                                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐               │
│  │  Dashboard  │  │   Ajouter    │  │   Tables     │               │
│  │  (Statut)   │  │  Rendez-vous  │  │  Consult/    │               │
│  │              │  │  Consultation │  │  Ordonnances │               │
│  └──────────────┘  └──────────────┘  └──────────────┘               │
└────────────────────────────┬────────────────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │  API GATEWAY    │
                    │  localhost:8560 │
                    │                 │
                    │  - /rendezvous  │
                    │  - /consultations│
                    │  - /ordenances  │
                    └────────┬────────┘
                             │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
┌───────▼───────┐    ┌───────▼───────┐    ┌───────▼───────┐
│    EUREKA     │    │ CONFIG SERVER │    │  KEYCLOAK     │
│  localhost    │    │  localhost    │    │  localhost    │
│    8761      │    │    8888       │    │    8180       │
│ (Discovery)  │    │  (Config)    │    │ (Security)   │
└──────────────┘    └──────────────┘    └──────────────┘
        │
        │  ┌─────────────────────────────────────────────┐
        │  │            MICROSERVICES                    │
        │  │                                              │
        ├──►│ 1. Rendez-vous (Spring Boot) - Port 8030   │
        │  │    - H2 Database (fichier local)           │
        │  │    - CRUD complet                           │
        │  │                                              │
        ├──►│ 2. Consultation (Spring Boot) - Port 8040  │
        │  │    - H2 Database                            │
        │  │    - CRUD + lien avec Patient               │
        │  │                                              │
        └──►│ 3. Ordenance (Spring Boot) - Port 8060    │
             │    - H2 Database                          │
             │    - CRUD + lien avec Consultation         │
             └────────────────────────────────────────────┘
```

---

## 📋 COMMENT PRÉSENTER CHACUNE DES PARTIES

### 1. MICROSERVICE (Spring Boot) - 1.5 pts

**Ce que vous devez dire:**
> "J'ai créé un microservice Spring Boot appelé 'rendez-vous' qui gère les rendez-vous médicaux. Il utilise:
> - Spring Boot 3.4.2 avec Java 17
> - Spring Data JPA pour la persistence
> - H2 Database (base de données en mémoire)
> - API REST avec Spring Web"

**Code clé à montrer:**
```
java
// RendezVousController.java
@RestController
@RequestMapping("/rendezvous")
public class RendezVousController {
    @GetMapping public List<RendezVous> getAll()
    @PostMapping public RendezVous create(@RequestBody RendezVous rv)
    @DeleteMapping("/{id}") public void delete(Long id)
}
```

---

### 2. COMPRÉHENSION DU CODE - 3 pts

**Ce que vous devez dire:**
Expliquez le flux de données:
1. Le frontend envoie une requête HTTP
2. La Gateway reçoit la requête et la route vers le bon microservice
3. Le Controller reçoit la requête
4. Le Service traite la logique métier
5. Le Repository accède à la base de données
6. La réponse revient au frontend

**Structure du code:**
```
rendez-vous/
├── src/main/java/com/example/rendez_vous/
│   ├── RendezVousApplication.java    (Main)
│   ├── controller/                   (API REST)
│   ├── service/                      (Logique métier)
│   ├── repository/                   (Base de données)
│   └── entity/                       (Modèles de données)
```

---

### 3. MICRO-SERVICE AVEC TECHNOLOGIE AVANCÉE + BD - 3 pts

**Ce que vous devez dire:**
> "J'ai créé un deuxième microservice avec une technologie différente:
> - **Node.js** avec Express pour le service 'lab-node-service'
> - **PostgreSQL** comme base de données relationnelle
> - Ce service gère les notes/laboratory results des patients"

**Code clé à montrer:**
```
javascript
// index.js (Node.js + PostgreSQL)
const { Pool } = require('pg');
const pool = new Pool({
  host: 'postgres',
  database: 'medilink'
});

app.get('/notes', async (req, res) => {
  const result = await pool.query('SELECT * FROM notes');
  res.json(result.rows);
});
```

**Points importants:**
- ✅ Changement de technologie (Java → Node.js)
- ✅ Base de données différente (H2 → PostgreSQL)
- ✅ Communication via API REST

---

### 4. SERVEUR DE DÉCOUVERTE (Eureka) - 1 pt

**Ce que vous devez dire:**
> "Eureka est le serveur de découverte. Chaque microservice s'enregistre automatiquement au démarrage. Cela permet:
> - La communication entre services sans adresses IP hardcodées
> - L'équilibrage de charge automatique
> - Le monitoring des services actifs"

**Configuration (dans chaque microservice):**
```
properties
# application.properties
eureka.client.service-url.defaultZone=http://localhost:8761/eureka
eureka.client.register-with-eureka=true
spring.application.name=rendez-vous
```

**URL à montrer:** http://localhost:8761

---

### 5. CONFIG SERVER - 1 pt

**Ce que vous devez dire:**
> "Le Config Server centralise la configuration de tous les microservices. Au lieu d'avoir des fichiers de config dispersés, tout est stocké au même endroit et servi dynamiquement."

**Configuration:**
```
properties
# config-server/src/main/resources/application.properties
spring.application.name=config-server
server.port=8888
spring.cloud.config.server.native.search-locations=classpath:/config
```

**Fichiers de config centralisée:**
```
config/
├── rendez-vous.properties  (config du service rendez-vous)
└── gateway.properties      (config de la gateway)
```

**URL à montrer:** http://localhost:8888/actuator/health

---

### 6. GATEWAY - 1 pt

**Ce que vous devez dire:**
> "La Gateway est le point d'entrée unique. Elle:
> - Route les requêtes vers les bons microservices
> - Gère le CORS (Cross-Origin)
> - Peut appliquer la sécurité (Keycloak)"

**Configuration:**
```
java
// GetwayApplication.java
@Bean
public RouteLocator customRouteLocator(RouteLocatorBuilder builder) {
    return builder.routes()
        .route("rendezvous", r -> r.path("/rendezvous/**")
            .uri("lb://RENDEZ-VOUS"))
        .route("consultations", r -> r.path("/consultations/**")
            .uri("lb://CONSULTATION"))
        .build();
}
```

**URL à montrer:** http://localhost:8560

---

### 7. SÉCURITÉ (Keycloak) - 2 pts

**Ce que vous devez dire:**
> "La sécurité est gérée par Keycloak avec JWT. La Gateway vérifie le token JWT pour chaque requête. Les rôles (PATIENT, DOCTOR, ADMIN) permettent de protéger les endpoints."

**Configuration:**
```
properties
# gateway/application.properties
security.keycloak.enabled=true
spring.security.oauth2.resourceserver.jwt.issuer-uri=http://localhost:8180/realms/medilink
```

**Important:** Si Keycloak n'est pas activé, expliquez:
> "La structure de sécurité est en place (JWT, OAuth2, configuration Keycloak) mais désactivée pour faciliter les tests en développement."

---

### 8. GIT ET DOCUMENTATION - 1 pt

**Ce que vous devez dire:**
> "Le projet est versionné avec Git. Chaque fonctionnalité est commitée séparément avec des messages descriptifs."

**Commandes à connaître:**
```
bash
git init
git add .
git commit -m "feat: ajout du microservice rendez-vous"
git log --oneline
```

---

### 9. DOCKER COMPOSE - 2 pts

**Ce que vous devez dire:**
> "Docker Compose permet de lancer tous les services en une seule commande. Chaque service est isolée dans son conteneur mais peut communiquer avec les autres."

**Commandes:**
```
bash
docker-compose up --build
# ou
docker compose up -d
```

**Services dans docker-compose.yml:**
- postgres (base de données)
- keycloak (sécurité)
- config-server
- eureka-server
- rendez-vous, consultation, ordenance
- gateway
- lab-node-service
- frontend

---

### 10. PARTIE FRONTEND - 1.5 pts

**Ce que vous devez dire:**
> "Le frontend est une application React qui consomme l'API Gateway. Elle affiche:
> - Un dashboard avec le statut des services
> - Des formulaires pour ajouter des rendez-vous et consultations
> - Des tableaux pour lister les données"

**URL à montrer:** http://localhost:4173

**Technologies:**
- React 18
- Vite (build tool)
- Fetch API pour les appels HTTP

---

### 11. COMMUNICATION ENTRE MS (Feign) - 2 pts

**Ce que vous devez dire:**
> "J'ai implémenté 2 scénarios de communication:

**SCÉNARIO 1: Rendez-vous → Notification**
> Quand un rendez-vous est créé, le service rendez-vous notifie le service notification via Feign.

```
java
// RendezVous vers Notification
@FeignClient(name = "notification")
public interface NotificationClient {
    @GetMapping("/notification/ping")
    String ping();
}
```

**SCÉNARIO 2: User → Paiement**
> Le service utilisateur récupère l'historique des paiements via Feign.

```
java
// User vers Paiement
@FeignClient(name = "paiement")
public interface PaiementClient {
    @GetMapping("/paiements/user/{userId}")
    List<Paiement> getPaiementsByUser(@PathVariable Long userId);
}
```

---

### 12. VALEURS AJOUTÉES - 2 pts

**Points à mentionner:**
- ✅ Communication asynchrone prête (concept RabbitMQdocumenté)
- ✅ Configuration centralisée avec Config Server
- ✅ Health checks (actuator endpoints)
- ✅ Documentation API
- ✅ Architecture microservice complète

---

## 🎯 SCÉNARIOS DE DÉMONSTRATION

### Démonstration 1: Créer un rendez-vous
1. Ouvrir http://localhost:4173
2. Cliquer sur "Ajouter Rendez-vous"
3. Remplir le formulaire
4. Valider
5. Voir dans la liste

### Démonstration 2: Vérifier Eureka
1. Ouvrir http://localhost:8761
2. Montrer les services enregistrés

### Démonstration 3: Communication Feign
1. Créer un rendez-vous
2. Vérifier que notification est appelé

---

## ✅ CHECKLIST AVANT LA PRÉSENTATION

| Élément | Prêt? |
|---------|-------|
| Gateway répond sur 8560 | ☐ |
| Eureka sur 8761 | ☐ |
| Config Server sur 8888 | ☐ |
| Frontend sur 4173 | ☐ |
| Node service sur 8090 | ☐ |
| Keycloak sur 8180 | ☐ |
| Code Spring Boot compilé | ☐ |
| Slides de présentation | ☐ |

---

## 💬 RÉPONSES AUX QUESTIONS PROBABLES

**Q: Pourquoi avez-vous choisi cette architecture?**
R: "L'architecture microservices permet:
- Scalabilité: chaque service peut être augmenté indépendamment
- Résilience: si un service tombe, les autres continuent
- Maintenabilité: équipes autonomes sur chaque service
- Technologie flexible: chaque service peut utiliser la techno adaptée"

**Q: Comment les services communiquent-ils?**
R: "Via Feign Client qui utilise des appels HTTP REST. Un service appelle l'autre comme si c'était une méthode locale."

**Q: Que se passe-t-il si un service tombe?**
R: "Eureka détecte la chute. La Gateway routing vers ce service sera indisponible mais les autres services continuent de fonctionner."

**Q: Comment gérez-vous la sécurité?**
R: "Keycloak gère l'authentification avec JWT. Chaque requête passant par la Gateway est vérifiée pour un token valide."

---

## 📝 NOTEZ CES URLs IMPORTANTES

| Service | URL |
|---------|-----|
| Frontend | http://localhost:4173 |
| Gateway | http://localhost:8560 |
| Eureka | http://localhost:8761 |
| Config Server | http://localhost:8888 |
| Keycloak | http://localhost:8180 |
| Node Service | http://localhost:8090 |
