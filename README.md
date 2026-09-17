# Balayogesh V — Portfolio

> AI-Assist Developer | Machine Learning Enthusiast | Python Developer

A personal portfolio website for **Balayogesh V**, built with pure HTML, CSS, and vanilla JavaScript. Live on GitHub Pages.

---

## 🚀 Live Site

Once deployed, your site will be available at:

```
https://<your-github-username>.github.io/<repository-name>/
```

---

## 🛠️ Tech Stack

| Layer    | Technology           |
|----------|----------------------|
| Frontend | HTML5, CSS3, Vanilla JS |
| Hosting  | GitHub Pages         |
| CI/CD    | GitHub Actions       |
| Forms    | Formspree            |

---

## ⚡ GitHub Pages Deployment

This project is automatically deployed to **GitHub Pages** via GitHub Actions on every push to the `main` branch.

### First-Time Setup

**1. Push to GitHub**

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

**2. Enable GitHub Pages**

1. Go to your repository on GitHub
2. Click **Settings** > **Pages** (left sidebar)
3. Under **Source**, select **GitHub Actions**
4. Save — the workflow will auto-deploy on your next push

**3. Set Up Formspree (Contact Form)**

The contact form uses [Formspree](https://formspree.io) to receive messages without a backend:

1. Go to [formspree.io](https://formspree.io) and sign up for free
2. Create a new form and copy your **Form ID** (e.g., `xpzgkdqw`)
3. Open `js/main.js` and replace:
   ```js
   const FORMSPREE_ID = 'YOUR_FORMSPREE_ID';
   ```
   with your actual ID:
   ```js
   const FORMSPREE_ID = 'xpzgkdqw';  // your real ID here
   ```
4. Commit and push — the form will work instantly

---

## Project Structure

```
yogesh/
├── index.html              <- Main portfolio page
├── css/
│   └── style.css           <- All styles
├── js/
│   └── main.js             <- Interactivity, animations, contact form
├── server/                 <- Node.js backend (for local dev only)
│   ├── server.js
│   └── routes/contact.js
├── .github/
│   └── workflows/
│       └── deploy.yml      <- GitHub Actions CI/CD
├── package.json
└── .gitignore
```

> **Note**: The `server/` folder is for **local development only**. GitHub Pages only serves the static frontend (`index.html`, `css/`, `js/`).

---

## Local Development

```bash
# Install dependencies
npm install

# Configure environment
cp .env .env.local   # Edit EMAIL_USER, EMAIL_PASS, etc.

# Start local dev server (with Node.js backend)
npm run dev

# Visit: http://localhost:3000
```

---

## License

MIT (c) Balayogesh V
