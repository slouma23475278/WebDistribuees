# 🐳 Guide Docker - Medilink

## Prérequis

1. **Docker Desktop** installé sur votre machine
2. **Au moins 4GB de RAM** disponibles pour Docker

---

## 🚀 Lancement Rapide

### ⚠️ Important: Chemin du fichier

Le fichier docker-compose.yml est dans le dossier **medilink-RendezVous** (sous-dossier de medilink-RendezVous-Last).

**Vous devez SPECIFIER le chemin du fichier avec l'option -f:**

#### Sur Windows (CMD ou PowerShell):

```
cmd
# Methode 1: Aller dans le dossier puis lancer
cd "c:\Users\USER\Downloads\medilink-RendezVous-Last\medilink-RendezVous"
docker-compose up --build

# Methode 2:Specifier le chemin directement (depuis n'importe ou)
docker-compose -f "c:\Users\USER\Downloads\medilink-RendezVous-Last\medilink-RendezVous\docker-compose.yml" up --build
```

#### Sur Linux/Mac:

```
bash
cd ~/Downloads/medilink-RendezVous-Last/medilink-RendezVous
docker-compose up --build
```

---

### Alternative: Copier le fichier

Si les commandes ci-dessus ne fonctionnent pas:

1. Copiez le dossier `medilink-RendezVous` vers un emplacement simple comme `C:\medilink`
2. Lancez:
```
cmd
cd C:\medilink
docker-compose up --build
```

---

## 🌐 URLs après lancement

| Service | URL |
|---------|-----|
| Frontend | http://localhost:4173 |
| Gateway | http://localhost:8560 |
| Eureka | http://localhost:8761 |
| Config Server | http://localhost:8888 |
| User Service | http://localhost:8080 |
| Rendez-vous | http://localhost:8030 |
| Notification | http://localhost:8050 |
| Keycloak | http://localhost:8180 |

---

## ✅ Vérification

### 1. Voir les containers en cours
```
cmd
docker ps
```

### 2. Voir les logs d'un service
```
cmd
docker-compose logs frontend
```

### 3. Tester les services

```
cmd
curl http://localhost:8560/rendezvous
curl http://localhost:8560/notification/ping
```

---

## 🔧 Dépannage

### Problème: Containers qui ne démarrent pas

```
cmd
docker-compose logs
docker-compose down
docker-compose build --no-cache
docker-compose up
```

### Problème: Pas assez de mémoire

Allouer plus de mémoire dans Docker Desktop Settings > Resources

---

## 📝 Scénario à tester

1. Ouvrir **http://localhost:4173**
2. Page de **Login** s'affiche
3. Entrer: `jean.dupont@example.com` / `password`
4. **Dashboard** s'affiche après connexion
5. Cliquer sur **Nouveau Rendez-vous**
6. Remplir le formulaire

---

## 🧹 Arrêter les services

```
cmd
docker-compose down
docker-compose down -v
