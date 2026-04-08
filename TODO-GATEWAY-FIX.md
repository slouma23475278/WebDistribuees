# TODO : Correction Gateway [EN COURS]

✅ **Plan approuvé** - Appliqué par BLACKBOXAI

## 1. [x] Ajouter OAuth2 dependency → pom.xml
## 2. [ ] Fix Eureka registration → application.properties  
## 3. [ ] Nettoyer props → config/gateway.properties
## 4. [ ] Sécuriser SecurityConfig.java
## 5. [ ] Supprimer duplicata GatewaySecurityConfig.java
## 6. [ ] Rebuild & test

**Commande après edits :**
```
cd medilink-RendezVous/microservices/gateway/getway
mvn clean package
cd ../../
docker-compose up -d --build gateway
curl http://localhost:8560/actuator/health
```

