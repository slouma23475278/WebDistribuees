#!/usr/bin/env bash
# Medilink Startup Script
# Usage: ./scripts/start-medilink.sh

set -euo pipefail

echo "🏥 Medilink Stack Starter"
echo "========================"

# Couleurs
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Vérifications前置条件
echo -e "\n${YELLOW}1. Vérification des prérequis...${NC}"

# Docker
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker non trouvé${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker trouvé${NC}"

# Java
if ! command -v java &> /dev/null; then
    echo -e "${RED}❌ Java non trouvé${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Java trouvé${NC}"

# Node
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js non trouvé${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js trouvé${NC}"

# NPM
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ NPM non trouvé${NC}"
    exit 1
fi
echo -e "${GREEN}✅ NPM trouvé${NC}"

# Étape 2: PostgreSQL
echo -e "\n${YELLOW}2. Démarrage de PostgreSQL...${NC}"
docker start medilink-postgres 2>/dev/null || docker run -d \
    --name medilink-postgres \
    -e POSTGRES_DB=medilink \
    -e POSTGRES_USER=medilink \
    -e POSTGRES_PASSWORD=medilink \
    -p 5432:5432 \
    postgres:16
echo -e "${GREEN}✅ PostgreSQL démarré${NC}"

# Étape 3: Node Service
echo -e "\n${YELLOW}3. Démarrage du Node Service...${NC}"
cd "$(dirname "$0")/../microservices/lab-node-service"
npm install 2>/dev/null || true
node index.js &
NODE_PID=$!
echo -e "${GREEN}✅ Node Service démarré (PID: $NODE_PID)${NC}"

# Étape 4: Config Server
echo -e "\n${YELLOW}4. Démarrage du Config Server...${NC}"
cd "$(dirname "$0")/../microservices/config-server"
mvn spring-boot:run -DskipTests &
CONFIG_PID=$!
echo -e "${GREEN}✅ Config Server démarré (PID: $CONFIG_PID)${NC}"

# Étape 5: Eureka
echo -e "\n${YELLOW}5. Démarrage d'Eureka...${NC}"
cd "$(dirname "$0")/../microservices/eureka-server"
mvn spring-boot:run -DskipTests &
EUREKA_PID=$!
echo -e "${GREEN}✅ Eureka démarré (PID: $EUREKA_PID)${NC}"

# Attendre Eureka
echo -e "\n${YELLOW}   En attente d'Eureka (30s)...${NC}"
sleep 30

# Étape 6: Services
echo -e "\n${YELLOW}6. Démarrage des microservices...${NC}"

cd "$(dirname "$0")/../microservices/notification"
mvn spring-boot:run -DskipTests &
NOTIF_PID=$!
echo "   - Notification (8050)"

cd "$(dirname "$0")/../microservices/rendez-vous"
mvn spring-boot:run -DskipTests &
RV_PID=$!
echo "   - Rendez-vous (8030)"

cd "$(dirname "$0")/../microservices/gateway/getway"
mvn spring-boot:run -DskipTests &
GATEWAY_PID=$!
echo "   - Gateway (8560)"

# Étape 7: Frontend
echo -e "\n${YELLOW}7. Démarrage du Frontend...${NC}"
cd "$(dirname "$0")/../frontend"
npm run dev &
FRONT_PID=$!
echo -e "${GREEN}✅ Frontend démarré (PID: $FRONT_PID)${NC}"

# Résumé
echo -e "\n${GREEN}🎉 Medilink Stack démarrée!${NC}"
echo "================================"
echo ""
echo "📍 URLs:"
echo "   - Frontend:    http://localhost:4173"
echo "   - Gateway:     http://localhost:8560"
echo "   - Eureka:      http://localhost:8761"
echo "   - Config:      http://localhost:8888"
echo "   - Node:        http://localhost:8090"
echo "   - PostgreSQL:  localhost:5432"
echo ""
echo "🧪 Tests:"
echo "   curl http://localhost:8560/rendezvous"
echo "   curl http://localhost:8090/node-health"
echo ""
echo "Appuyez sur Ctrl+C pour arrêter tous les services"

# Garder le script alive
wait
