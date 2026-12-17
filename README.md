# Home Lab & Personal Homepage (`home.imdeepmind.com`)

Static personal homepage, live service health monitor, and links dashboard tailored for **Abhishek Chatterjee** ([imdeepmind.com](https://imdeepmind.com)).

Features the minimalist visual language, light & dark modes, typography, and color palette (`#d9083c` crimson on `#ffffff` / `#121212`) of [todo.imdeepmind.com](https://todo.imdeepmind.com).

---

## ✨ Features

- **👋 Welcome & Date Indicator**:
  - Clean greeting header with current date and time.

- **🩺 Live Service Health (Client-Side, No DB)**:
  - Polls hosted services directly from the UI every 5 seconds.
  - Reports live `UP` / `DOWN` status and response latency in milliseconds.
  - Renders an in-memory 24-bar response time histogram per service starting empty on page load and filling as checks complete.

- **🔗 Minimal Links Grid**:
  - Clean cards showing icon, title, description, and top-right open icon button for hosted apps, inboxes, media, security, and cloud consoles.

- **🔌 API-Ready Data Layer (`assets/js/api.js`)**:
  - Exposes `HomeLabAPI.fetchPingUrls()` and `HomeLabAPI.fetchCardLinks()` returning mock data until backed by live API endpoints.

- **🎨 Floating Theme Toggle**:
  - Bottom-right floating action button to switch between Light (`#ffffff`) and Dark (`#121212`) modes.

---

## 🏃‍♂️ Running Locally

```bash
# Serve static directory
python3 -m http.server 4321
```

Visit [http://localhost:4321](http://localhost:4321) in your browser.
