# GEO Analyzer — Outil d'Analyse Generative Engine Optimization

Outil d'analyse de la **GEO-readiness** d'un site web : évalue comment ChatGPT, Gemini et Perplexity perçoivent votre contenu et génère des recommandations actionnables.

## Fonctionnalités

- **Scores par LLM** : ChatGPT, Gemini et Perplexity évalués individuellement (0–100)
- **5 axes GEO** : Citations · Autorité · Fraîcheur · Données Structurées · E-E-A-T
- **Radar Chart & Bar Chart** : visualisations interactives via Chart.js
- **Recommandations IA** : générées par Claude (Anthropic) avec fallback règles métier
- **Détection de mots-clés** : extraction NLP (mots + bigrammes)
- **Export PDF** : rapport complet en un clic
- **100 % Responsive** : mobile, tablette, desktop

---

## Architecture

```
mon-outil-seo/
├── frontend/          # React 18 + Vite + Tailwind CSS + Chart.js
├── backend/           # Node.js 20 + Express (API REST)
├── python/            # Moteur d'analyse (BeautifulSoup + NLTK + Anthropic)
├── database/          # Schéma PostgreSQL
├── docker-compose.yml # Démarrage en une commande
└── .env.example       # Variables d'environnement à copier
```

---

## Prérequis

| Outil | Version minimale |
|---|---|
| Node.js | 18+ |
| Python | 3.9+ |
| PostgreSQL | 14+ |
| npm | 8+ |
| pip | 22+ |

> **Alternative** : Docker + Docker Compose — aucun prérequis à installer manuellement.

---

## Option A — Démarrage avec Docker (recommandé)

### 1. Cloner le projet

```bash
git clone https://github.com/omaymaessehab-alt/mon-outil-seo.git
cd mon-outil-seo
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Ouvrez `.env` et renseignez votre clé Anthropic (optionnelle — un fallback règles métier est utilisé sans elle) :

```env
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxx
```

### 3. Démarrer l'application

```bash
docker-compose up --build
```

Accès :
- **Frontend** → http://localhost:5173
- **API Backend** → http://localhost:3001/api/health

---

## Option B — Installation manuelle (sans Docker)

### 1. Cloner le projet

```bash
git clone https://github.com/omaymaessehab-alt/mon-outil-seo.git
cd mon-outil-seo
```

### 2. Configurer les variables d'environnement

```bash
cp .env.example .env
```

Éditez `.env` :

```env
# Serveur backend
PORT=3001
NODE_ENV=development

# Base de données PostgreSQL
DB_HOST=localhost
DB_PORT=5432
DB_NAME=geo_analyzer
DB_USER=postgres
DB_PASSWORD=votre_mot_de_passe

# Clé Anthropic (optionnelle pour les recommandations IA)
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxx

# URL du frontend (pour CORS)
FRONTEND_URL=http://localhost:5173

# Chemin vers Python (python3 par défaut)
PYTHON_PATH=python3
```

### 3. Base de données PostgreSQL

```bash
# Créer la base de données
psql -U postgres -c "CREATE DATABASE geo_analyzer;"

# Appliquer le schéma
psql -U postgres -d geo_analyzer -f database/schema.sql
```

### 4. Backend Node.js

```bash
cd backend
npm install

# Copier la config
cp .env.example .env  # ou modifier le .env à la racine

# Démarrer le serveur
node server.js
# → Serveur démarré sur http://localhost:3001
```

### 5. Dépendances Python

```bash
cd python
pip install -r requirements.txt
```

Dépendances installées :
- `requests` — requêtes HTTP
- `beautifulsoup4` + `lxml` — scraping HTML
- `python-dateutil` — parsing des dates
- `anthropic` — génération de recommandations IA

### 6. Frontend React

Ouvrez un **nouveau terminal** :

```bash
cd frontend
npm install
npm run dev
# → Application disponible sur http://localhost:5173
```

---

## Tester l'analyse GEO

### Via le navigateur

1. Ouvrez http://localhost:5173
2. Saisissez une URL complète, par exemple : `https://www.lemonde.fr`
3. Cliquez sur **Analyser →**
4. Attendez 30–60 secondes
5. Consultez le rapport complet avec scores, graphiques et recommandations

### Via l'API directement (curl)

**Démarrer une analyse :**
```bash
curl -X POST http://localhost:3001/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"url": "https://www.lemonde.fr"}'
# → {"analyseId": 1, "status": "en_cours"}
```

**Récupérer les résultats (polling toutes les 2–3 s) :**
```bash
curl http://localhost:3001/api/analysis/1
# → JSON complet avec scores, recommandations, mots-clés
```

**Vérifier la santé de l'API :**
```bash
curl http://localhost:3001/api/health
# → {"status":"ok","timestamp":"..."}
```

---

## Structure des scores GEO

### Score global
Moyenne arithmétique des 5 axes GEO (0–100).

### 5 axes GEO évalués

| Axe | Ce qui est mesuré |
|---|---|
| **Citations** | Liens externes, statistiques, blockquotes, références bibliographiques, section FAQ |
| **Autorité** | Page À propos, auteur identifié, HTTPS, liens internes, termes d'expertise |
| **Fraîcheur** | Dates de publication/modification (JSON-LD, meta), ancienneté du contenu |
| **Données Structurées** | Schema.org JSON-LD, balises Open Graph, Twitter Cards, types Schema |
| **E-E-A-T** | Auteur nommé, contact visible, mentions légales, sources citées, signaux de confiance |

### Scores LLM
Calculés par combinaison pondérée des axes, avec des poids différents selon chaque moteur :

| LLM | Focus principal |
|---|---|
| ChatGPT | Citations (30%) + Autorité (25%) |
| Gemini | Données Structurées (25%) + Fraîcheur (20%) |
| Perplexity | Citations (35%) + Fraîcheur (25%) |

---

## Variables d'environnement — référence complète

| Variable | Défaut | Description |
|---|---|---|
| `PORT` | `3001` | Port du serveur backend |
| `NODE_ENV` | `development` | Environnement Node.js |
| `DB_HOST` | `localhost` | Hôte PostgreSQL |
| `DB_PORT` | `5432` | Port PostgreSQL |
| `DB_NAME` | `geo_analyzer` | Nom de la base |
| `DB_USER` | `postgres` | Utilisateur PostgreSQL |
| `DB_PASSWORD` | `password` | Mot de passe PostgreSQL |
| `ANTHROPIC_API_KEY` | — | Clé API Anthropic (recommandations IA) |
| `FRONTEND_URL` | `http://localhost:5173` | URL autorisée pour CORS |
| `PYTHON_PATH` | `python3` | Chemin vers l'exécutable Python |

---

## Endpoints API

| Méthode | URL | Description |
|---|---|---|
| `GET` | `/api/health` | Santé du serveur |
| `POST` | `/api/analyze` | Démarrer une analyse (`{"url": "..."}`) |
| `GET` | `/api/analysis/:id` | Récupérer les résultats |
| `GET` | `/api/analyses` | Historique des 20 dernières analyses |

---

## Modèle de données (MPD)

```
analyses         ← table principale
  ↓
score_llm        ← scores ChatGPT / Gemini / Perplexity
score_axe        ← scores des 5 axes GEO
recommandation   ← recommandations IA (5 par analyse)
mot_cle          ← mots-clés détectés (20 max)
```

---

## Recommandations sans clé Anthropic

Si `ANTHROPIC_API_KEY` n'est pas configuré, l'outil génère automatiquement des recommandations via un système de règles métier priorisées sur les axes les plus faibles. L'analyse reste complète et fonctionnelle.

---

## Dépannage

**PostgreSQL : erreur d'authentification**
```bash
# Vérifier que le service tourne
pg_isready -U postgres

# Tester la connexion
psql -U postgres -d geo_analyzer -c "SELECT 1;"
```

**Python non trouvé**
```bash
# Vérifier la version
python3 --version

# Ou spécifier le chemin dans .env
PYTHON_PATH=/usr/bin/python3
```

**Analyse bloquée en "en_cours"**
```bash
# Vérifier les logs backend
# Les erreurs Python apparaissent dans la console du serveur
```

**Port déjà utilisé**
```bash
# Backend sur un autre port
PORT=3002 node server.js

# Mettre à jour FRONTEND_URL dans .env en conséquence
```

---

## Lancer en production

```bash
# Frontend — build statique
cd frontend && npm run build
# Les fichiers sont dans frontend/dist/

# Backend
NODE_ENV=production node server.js
```

---

## Technologies utilisées

| Couche | Technologies |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, Chart.js, jsPDF, html2canvas |
| Backend | Node.js, Express, node-postgres (pg) |
| Analyse | Python, BeautifulSoup4, lxml, python-dateutil |
| IA | Anthropic Claude API (claude-sonnet-4-6) |
| Base de données | PostgreSQL 14+ |
| Déploiement | Docker, Docker Compose, Nginx |
