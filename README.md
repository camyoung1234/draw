# Infinite Canvas Drawing App

A progressive web application (PWA) that allows you to draw on an infinite canvas. It supports pinch zooming, panning, and offline capabilities.

## Features

- **Infinite Canvas**: Draw anywhere without bounds. Pan around and zoom in or out.
- **Pinch Zooming**: Use touch gestures or the mouse wheel to zoom.
- **Drawing Tools**: Basic drawing capabilities.
- **PWA Ready**: Can be installed on your device as a Progressive Web App and works offline thanks to service workers.

## Project Structure

The project structure is flat and extremely simple, making it straightforward to deploy as a static site:

```
.
├── index.html     # Main entry point
├── style.css      # Styling
├── app.js         # Core application logic
├── manifest.json  # PWA manifest
├── sw.js          # Service worker for offline support
├── icons/         # Directory containing app icons
└── README.md      # This file
```

## Cloudflare Pages Deployment

This application consists entirely of static assets (HTML, CSS, JS) and does not require a build step, which makes it perfect for deployment to Cloudflare Pages.

### How to Deploy

1. Commit all your code to a GitHub or GitLab repository.
2. Go to the Cloudflare dashboard and select **Pages**.
3. Click **Create a project** -> **Connect to Git**.
4. Select your repository.
5. In the "Set up builds and deployments" step:
   - **Framework preset**: `None`
   - **Build command**: Leave empty.
   - **Build output directory**: Leave empty (or set to `/` or the directory where your `index.html` is located).
6. Click **Save and Deploy**.

Cloudflare will automatically serve your static files from the root directory.
