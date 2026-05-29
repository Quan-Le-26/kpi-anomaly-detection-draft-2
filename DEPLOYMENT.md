# Deployment Instructions

## GitHub Pages Deployment

This project is configured to deploy to GitHub Pages. Follow these steps:

### 1. Create a GitHub Repository

1. Go to [GitHub](https://github.com) and create a new repository
2. Name it: `kpi-anomaly-detection`
3. Make it public (required for GitHub Pages on free accounts)
4. Do NOT initialize with README, .gitignore, or license

### 2. Connect Your Local Repository

```bash
git remote add origin https://github.com/YOUR_USERNAME/kpi-anomaly-detection.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your actual GitHub username.

### 3. Deploy to GitHub Pages

```bash
npm run deploy
```

This command will:
- Build the production version of your app
- Create a `gh-pages` branch
- Push the built files to GitHub Pages

### 4. Enable GitHub Pages

1. Go to your repository on GitHub
2. Click on **Settings**
3. Scroll down to **Pages** in the left sidebar
4. Under **Source**, select the `gh-pages` branch
5. Click **Save**

### 5. Access Your Deployed Site

Your site will be available at:
```
https://YOUR_USERNAME.github.io/kpi-anomaly-detection/
```

It may take a few minutes for the site to become available after the first deployment.

## Updating the Deployment

Whenever you make changes and want to update the live site:

```bash
git add .
git commit -m "Your commit message"
git push origin main
npm run deploy
```

## Local Development

To run the project locally:

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173/kpi-anomaly-detection/`

## Configuration

The deployment is configured in:
- `vite.config.ts` - Sets the base path to `/kpi-anomaly-detection/`
- `package.json` - Contains the deploy script
- `.gitignore` - Excludes build artifacts and dependencies

## Troubleshooting

If the site doesn't load:
1. Check that GitHub Pages is enabled in repository settings
2. Verify the `gh-pages` branch exists
3. Ensure the repository is public
4. Wait a few minutes and refresh the page
5. Check the Actions tab for any deployment errors