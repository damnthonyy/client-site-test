# Application Express.js avec intégration Osmow

Application Express.js configurée pour intégrer le blog et les articles Osmow via des scripts d'embed statiques.

## 📋 Table des matières

- [Présentation](#présentation)
- [Architecture du projet](#architecture-du-projet)
- [Installation](#installation)
- [Configuration](#configuration)
- [Structure détaillée des fichiers](#structure-détaillée-des-fichiers)
- [Fonctionnement de l'intégration Osmow](#fonctionnement-de-lintégration-osmow)
- [Routes et navigation](#routes-et-navigation)
- [Commandes disponibles](#commandes-disponibles)
- [Dépannage](#dépannage)

---

## 🎯 Présentation

Cette application Express.js permet d'intégrer facilement le contenu Osmow (blog et articles) dans votre site web. Elle utilise Express.js pour servir des fichiers HTML statiques qui chargent dynamiquement les scripts d'embed Osmow selon la route visitée.

### Technologies utilisées

- **Express.js 4+** - Framework web pour Node.js
- **Node.js** - Runtime JavaScript
- **HTML/CSS** - Interface utilisateur
- **Osmow** - Plateforme de gestion de contenu

---

## 📁 Architecture du projet

```
client-site/
│
├── 📄 package.json               # Dépendances et scripts npm
├── 📄 server.js                  # Serveur Express.js
├── 📄 osmow-integration.md       # Documentation (ce fichier)
│
├── 📂 public/                    # Fichiers statiques
│   ├── 📄 index.html             # Page d'accueil (redirige vers /blog)
│   ├── 📄 blog-shell.html        # Page blog (/blog)
│   └── 📂 blog/                  # Articles du blog
│       └── 📄 [slug].html        # Template pour les articles (/blog/:slug)
│
├── 📂 node_modules/              # Dépendances npm (généré)
└── 📄 .gitignore                 # Fichiers à ignorer dans Git
```

---

## 🚀 Installation

### Prérequis

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

### Étapes d'installation

1. **Cloner ou télécharger le projet**
   ```bash
   cd client-site
   ```

2. **Installer les dépendances**
   ```bash
   npm install
   ```
   
   Cette commande installe Express.js et ses dépendances.

3. **Configurer les scripts Osmow** (voir section [Configuration](#configuration))

4. **Lancer le serveur**
   ```bash
   npm start
   ```

L'application sera accessible sur `http://localhost:3131` (port configuré dans `server.js`).

---

## ⚙️ Configuration

### Configuration des scripts Osmow

Les scripts Osmow sont configurés directement dans les fichiers HTML. Vous devez modifier les attributs suivants :

#### Dans `public/blog-shell.html` et `public/blog/[slug].html` :

```html
<script 
  src="http://localhost:3001/blog-embed.js" 
  data-sign="1762428370171-pavj9ggf547"
  data-url="http://localhost:3131"
  data-site-id="019a53e6-8a03-70cf-bbe8-824ff0285212"
></script>
```

**Attributs à configurer :**

- **`src`** : URL du script Osmow (ex: `https://app.osmow.com/blog-embed.js` en production)
- **`data-sign`** : Signature de sécurité Osmow (récupérée depuis Sites web ▸ Code d'intégration)
- **`data-url`** : URL de votre site (ex: `http://localhost:3131` en développement, `https://votre-domaine.com` en production)
- **`data-site-id`** : ID du site Osmow (récupéré depuis Sites web ▸ Code d'intégration)

**Pour les articles individuels** (`public/blog/[slug].html`), vous pouvez également ajouter :

- **`data-article-slug`** : Slug de l'article à afficher (extrait dynamiquement de l'URL)

### Configuration du serveur

Le fichier `server.js` configure le serveur Express.js :

```javascript
const PORT = 3131; // Port du serveur
```

Vous pouvez modifier le port selon vos besoins.

### Configuration de la production

Pour la production, vous devez :

1. Modifier les URLs dans les fichiers HTML :
   - Changer `http://localhost:3001` vers `https://app.osmow.com`
   - Changer `http://localhost:3131` vers votre domaine de production

2. Configurer les variables d'environnement (optionnel) :
   - Utiliser `process.env.PORT` pour le port
   - Utiliser des variables d'environnement pour les URLs Osmow

---

## 📄 Structure détaillée des fichiers

### `server.js`

Serveur Express.js qui sert les fichiers statiques et gère les routes.

```1:22:server.js
/* client-site/server.js */
const express = require('express');
const path    = require('path');
const app     = express();
const PORT    = 3131;

app.use(express.static(path.join(__dirname, 'public')));

// Route pour la page de blog principale
app.get('/blog', (_, res) =>
    res.sendFile(path.join(__dirname, 'public', 'blog-shell.html'))
);

// Articles individuels (DOIT ÊTRE AVANT /blog*)
app.get('/blog/:slug', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'blog', '[slug].html'));
});

app.listen(PORT, () =>
    console.log(`Client-site 🌐 on http://localhost:${PORT}`)
);
```

**Fonctionnement :**

1. **`express.static`** : Sert les fichiers statiques depuis le dossier `public/`
2. **Route `/blog`** : Sert `blog-shell.html` pour la page blog principale
3. **Route `/blog/:slug`** : Sert `[slug].html` pour les articles individuels
4. **Ordre des routes** : La route `/blog/:slug` doit être définie avant toute route `/blog*` pour éviter les conflits

**Important** : L'ordre des routes est crucial. La route dynamique `/blog/:slug` doit être définie avant toute autre route qui pourrait la matcher.

### `public/index.html`

Page d'accueil avec un lien vers le blog.

```1:77:public/index.html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Site client</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #fff;
    }
    
    .landing-container {
      text-align: center;
      padding: 2rem;
      max-width: 600px;
    }
    
    h1 {
      font-size: 3.5rem;
      font-weight: 700;
      margin-bottom: 1.5rem;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
    }
    
    p {
      font-size: 1.25rem;
      margin-bottom: 2.5rem;
      opacity: 0.95;
      line-height: 1.6;
    }
    
    .cta-button {
      display: inline-block;
      padding: 1rem 2.5rem;
      font-size: 1.1rem;
      font-weight: 600;
      background: white;
      color: #667eea;
      text-decoration: none;
      border-radius: 50px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      transition: all 0.3s ease;
      cursor: pointer;
    }
    
    .cta-button:hover {
      transform: translateY(-3px);
      box-shadow: 0 15px 40px rgba(0,0,0,0.3);
      background: #f8f9fa;
    }
    
    .cta-button:active {
      transform: translateY(-1px);
    }
  </style>
</head>
<body>
  <div class="landing-container">
    <h1>Bienvenue</h1>
    <p>Découvrez nos articles et actualités. Restez informé avec notre contenu exclusif.</p>
    <a href="/blog" class="cta-button">Voir le blog →</a>
  </div>
</body>
</html>
```

**Rôle** : Page d'accueil avec un design moderne et un lien vers la page blog.

### `public/blog-shell.html`

Page blog principale qui charge le script d'embed Osmow.

```1:12:public/blog-shell.html
<!-- Script d'intégration du blog pour renntama -->
<script 
  src="http://localhost:3001/blog-embed.js" 
  data-sign="1762428370171-pavj9ggf547"
  data-url="http://localhost:3131"
  data-site-id="019a53e6-8a03-70cf-bbe8-824ff0285212"
></script>

<!-- Conteneur pour le blog -->
<div id="my-blog"></div>
```

**Fonctionnement :**

1. Charge le script `blog-embed.js` depuis le serveur Osmow
2. Configure les attributs `data-*` nécessaires pour l'authentification et la configuration
3. Le script Osmow injecte le contenu du blog dans `<div id="my-blog" />`

**Attributs data :**

- **`data-sign`** : Signature de sécurité pour authentifier la requête
- **`data-url`** : URL de votre site (utilisée pour la validation CORS)
- **`data-site-id`** : ID unique du site Osmow

**Note** : Cette page est très minimale. Vous pouvez ajouter du HTML autour (structure `<html>`, `<head>`, `<body>`, styles CSS, etc.) selon vos besoins.

### `public/blog/[slug].html`

Template pour les articles individuels du blog.

```1:23:public/blog/[slug].html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Article - Site client</title>
</head>
<body>
  <a href="/blog" class="back-link">← Retour au blog</a>
  
<!-- Script d'intégration du blog pour renntama -->
<script 
  src="http://localhost:3001/blog-embed.js" 
  data-sign="1762428370171-pavj9ggf547"
  data-url="http://localhost:3131"
  data-site-id="019a53e6-8a03-70cf-bbe8-824ff0285212"
></script>

<!-- Conteneur pour le blog -->
<div id="my-blog"></div>

</body>
</html>
```

**Fonctionnement :**

1. Template HTML complet pour les articles
2. Charge le script `blog-embed.js` (identique à `blog-shell.html`)
3. Le script Osmow détecte automatiquement le slug depuis l'URL et affiche l'article correspondant
4. Inclut un lien de retour vers le blog

**Amélioration possible :**

Pour afficher un article spécifique, vous pouvez ajouter l'attribut `data-article-slug` :

```html
<script 
  src="http://localhost:3001/article-embed.js" 
  data-sign="1762428370171-pavj9ggf547"
  data-url="http://localhost:3131"
  data-site-id="019a53e6-8a03-70cf-bbe8-824ff0285212"
  data-article-slug="mon-article"
></script>
```

**Note** : Le slug est extrait automatiquement de l'URL (`/blog/:slug`) par le script Osmow dans certains cas, mais il est recommandé de le spécifier explicitement via `data-article-slug`.

### `package.json`

Configuration npm du projet.

```1:6:package.json
{
  "name": "client-site",
  "version": "1.0.0",
  "scripts": { "start": "node server.js" },
  "dependencies": { "express": "^4.19.2" }
}
```

**Scripts disponibles :**

- **`npm start`** : Lance le serveur Express.js

**Dépendances :**

- **express** : Framework web pour Node.js

---

## 🔧 Fonctionnement de l'intégration Osmow

### Principe général

L'intégration Osmow fonctionne en chargeant dynamiquement un script JavaScript externe qui injecte le contenu dans un conteneur spécifique de la page HTML.

### Flux d'exécution

#### Pour la page blog (`/blog`) :

1. L'utilisateur navigue vers `/blog`
2. Express.js sert le fichier `public/blog-shell.html`
3. Le navigateur charge la page HTML
4. Le script `<script src="...blog-embed.js">` est chargé
5. Le script Osmow s'exécute et :
   - Authentifie la requête avec `data-sign` et `data-site-id`
   - Valide l'URL avec `data-url`
   - Charge le contenu du blog depuis l'API Osmow
   - Injecte le HTML dans `<div id="my-blog" />`

#### Pour un article (`/blog/mon-article`) :

1. L'utilisateur navigue vers `/blog/mon-article`
2. Express.js sert le fichier `public/blog/[slug].html`
3. Le navigateur charge la page HTML
4. Le script `<script src="...blog-embed.js">` est chargé
5. Le script Osmow s'exécute et :
   - Authentifie la requête avec `data-sign` et `data-site-id`
   - Extrait le slug depuis l'URL (`mon-article`)
   - Charge l'article correspondant depuis l'API Osmow
   - Injecte le HTML de l'article dans `<div id="my-blog" />`

### Authentification et sécurité

Les scripts Osmow utilisent plusieurs mécanismes de sécurité :

1. **Signature (`data-sign`)** : Token de sécurité unique qui authentifie la requête
2. **Site ID (`data-site-id`)** : Identifiant unique du site Osmow
3. **URL validation (`data-url`)** : Validation de l'URL source pour éviter les attaques CORS

### Conteneurs HTML

Les scripts Osmow injectent le contenu dans des conteneurs spécifiques :

- **Blog** : `<div id="my-blog" />`
- **Article** : `<div id="my-article" />` ou `<div id="my-blog" />` (selon la configuration)

**Important** : Les IDs des conteneurs doivent correspondre à ceux attendus par les scripts Osmow.

---

## 🧭 Routes et navigation

### Routes disponibles

| Route | Fichier | Description |
|-------|---------|-------------|
| `/` | `public/index.html` | Page d'accueil |
| `/blog` | `public/blog-shell.html` | Page blog principale |
| `/blog/:slug` | `public/blog/[slug].html` | Article spécifique |

### Exemples d'URLs

- `http://localhost:3131/` → Page d'accueil
- `http://localhost:3131/blog` → Page blog
- `http://localhost:3131/blog/mon-premier-article` → Article
- `http://localhost:3131/blog/categorie/article` → Article avec chemin

### Navigation HTML

La navigation se fait via des liens HTML standard :

```html
<!-- Lien vers le blog -->
<a href="/blog">Voir le blog</a>

<!-- Lien vers un article -->
<a href="/blog/mon-article">Voir l'article</a>

<!-- Lien de retour -->
<a href="/blog">← Retour au blog</a>
```

### Gestion des slugs

Les slugs peuvent contenir :
- Des lettres minuscules
- Des chiffres
- Des tirets (`-`)
- Des underscores (`_`)
- Des slashes (`/`) pour les chemins imbriqués

**Exemples de slugs valides :**
- `mon-article`
- `article-123`
- `categorie/mon-article`
- `2024/01/mon-article`

---

## 📦 Commandes disponibles

### Développement

```bash
npm start
```

Lance le serveur Express.js avec :
- Port : 3131 (configuré dans `server.js`)
- Fichiers statiques servis depuis `public/`
- Hot reload : Non (redémarrage manuel nécessaire)

### Production

Pour la production, vous pouvez :

1. **Utiliser PM2** (recommandé) :
   ```bash
   npm install -g pm2
   pm2 start server.js --name client-site
   ```

2. **Utiliser Docker** :
   ```dockerfile
   FROM node:18
   WORKDIR /app
   COPY package*.json ./
   RUN npm install
   COPY . .
   EXPOSE 3131
   CMD ["node", "server.js"]
   ```

3. **Utiliser un service de déploiement** :
   - Vercel
   - Heroku
   - AWS Elastic Beanstalk
   - Google Cloud Run

---

## 🐛 Dépannage

### Le contenu Osmow ne s'affiche pas

**Vérifications :**

1. **Les attributs data sont-ils correctement configurés ?**
   - Vérifiez `data-sign`, `data-site-id`, `data-url` dans les fichiers HTML
   - Assurez-vous que les valeurs correspondent à celles de votre compte Osmow

2. **Le script est-il bien chargé ?**
   - Ouvrez les DevTools (F12) → Onglet Network
   - Vérifiez que `blog-embed.js` est chargé avec un status 200
   - Vérifiez qu'il n'y a pas d'erreurs CORS

3. **Le conteneur HTML existe-t-il ?**
   - Vérifiez que `<div id="my-blog" />` est présent dans le HTML
   - Vérifiez que l'ID correspond à celui attendu par le script Osmow

4. **Y a-t-il des erreurs dans la console ?**
   - Ouvrez les DevTools (F12) → Onglet Console
   - Recherchez les erreurs JavaScript
   - Vérifiez les messages d'erreur Osmow

### Erreur : "Failed to load resource"

**Cause** : Le script Osmow ne peut pas être chargé.

**Solutions :**

1. Vérifiez que l'URL du script est correcte (`src` dans la balise `<script>`)
2. Vérifiez votre connexion Internet
3. Vérifiez que le serveur Osmow est accessible
4. En développement, vérifiez que le serveur Osmow local est lancé (ex: `http://localhost:3001`)

### Erreur : "CORS policy"

**Cause** : Problème de validation CORS avec `data-url`.

**Solutions :**

1. Vérifiez que `data-url` correspond exactement à l'URL de votre site
2. Vérifiez que l'URL inclut le protocol (`http://` ou `https://`)
3. Vérifiez que l'URL ne se termine pas par un slash (`/`)
4. Contactez le support Osmow si le problème persiste

### Le slug de l'article n'est pas détecté

**Cause** : Le script Osmow ne peut pas extraire le slug depuis l'URL.

**Solutions :**

1. Ajoutez explicitement `data-article-slug` dans le script :
   ```html
   <script 
     src="..."
     data-article-slug="mon-article"
   ></script>
   ```

2. Vérifiez que la route Express.js est correctement configurée :
   ```javascript
   app.get('/blog/:slug', (req, res) => {
     // Le slug est disponible via req.params.slug
   });
   ```

3. Utilisez `article-embed.js` au lieu de `blog-embed.js` pour les articles :
   ```html
   <script src="http://localhost:3001/article-embed.js"></script>
   ```

### Le serveur ne démarre pas

**Cause** : Port déjà utilisé ou erreur de configuration.

**Solutions :**

1. Vérifiez que le port 3131 est disponible :
   ```bash
   lsof -i :3131
   ```

2. Changez le port dans `server.js` :
   ```javascript
   const PORT = 3132; // ou un autre port
   ```

3. Vérifiez que Node.js est installé :
   ```bash
   node --version
   ```

4. Vérifiez que les dépendances sont installées :
   ```bash
   npm install
   ```

### Les styles CSS ne s'appliquent pas

**Cause** : Les styles ne sont pas chargés ou sont écrasés par les styles Osmow.

**Solutions :**

1. Ajoutez vos styles CSS dans une balise `<style>` ou un fichier externe
2. Utilisez des sélecteurs CSS plus spécifiques pour éviter les conflits
3. Vérifiez que les styles sont chargés après le script Osmow si nécessaire
4. Utilisez `!important` avec parcimonie pour forcer certains styles

---

## 📚 Ressources supplémentaires

- [Documentation Express.js](https://expressjs.com/)
- [Documentation Node.js](https://nodejs.org/)
- [Documentation Osmow](https://app.osmow.com)

---

## 📝 Notes importantes

- Les scripts Osmow sont chargés de manière asynchrone par défaut
- Les attributs `data-*` sont sensibles à la casse
- L'ordre des routes Express.js est important (routes spécifiques avant les routes génériques)
- Les fichiers dans `public/` sont servis comme fichiers statiques
- Le serveur doit être redémarré manuellement après chaque modification (pas de hot reload)
- En production, configurez les URLs absolues (avec `https://`)
- Les scripts Osmow peuvent mettre en cache le contenu (videz le cache si nécessaire)

---

## 🔄 Améliorations possibles

### 1. Utilisation de variables d'environnement

Au lieu de hardcoder les valeurs dans les fichiers HTML, vous pouvez utiliser un moteur de template :

```javascript
// server.js
const fs = require('fs');
const path = require('path');

app.get('/blog', (req, res) => {
  let html = fs.readFileSync(path.join(__dirname, 'public', 'blog-shell.html'), 'utf8');
  html = html.replace('{{OSMOW_SIGN}}', process.env.OSMOW_SIGN);
  html = html.replace('{{OSMOW_SITE_ID}}', process.env.OSMOW_SITE_ID);
  html = html.replace('{{OSMOW_URL}}', process.env.OSMOW_URL);
  res.send(html);
});
```

### 2. Ajout d'un système de template

Utilisez un moteur de template comme EJS ou Handlebars :

```javascript
// server.js
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/blog', (req, res) => {
  res.render('blog-shell', {
    osmowSign: process.env.OSMOW_SIGN,
    osmowSiteId: process.env.OSMOW_SITE_ID,
    osmowUrl: process.env.OSMOW_URL,
  });
});
```

### 3. Gestion dynamique des slugs

Injectez le slug dans le template HTML :

```javascript
app.get('/blog/:slug', (req, res) => {
  let html = fs.readFileSync(path.join(__dirname, 'public', 'blog', '[slug].html'), 'utf8');
  html = html.replace('{{ARTICLE_SLUG}}', req.params.slug);
  res.send(html);
});
```

### 4. Ajout d'un middleware de logging

```javascript
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url} - ${new Date().toISOString()}`);
  next();
});
```

### 5. Configuration CORS

Si vous avez besoin de gérer les requêtes CORS :

```javascript
const cors = require('cors');
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
}));
```

---

## 👤 Auteur

Application créée pour l'intégration Osmow avec Express.js.

---

## 📄 Licence

MIT

