import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Add JSON parsing middleware
  app.use(express.json({ limit: '10mb' }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", version: "1.0.0", service: "VerifyIntern" });
  });

  // LinkedIn Simulation Endpoint
  app.get("/api/linkedin/saved-jobs", (req, res) => {
    // Simulated data for the "sim-connect" feature
    res.json([
      { id: "1", title: "Software Engineer Intern", company: "Google", location: "Remote", url: "https://careers.google.com/intern-swe" },
      { id: "2", title: "Data Entry Specialist", company: "Meta Recruiting", location: "Remote", url: "https://wa.me/scam-link", suspicious: true },
      { id: "3", title: "Product Designer Intern", company: "Unknown Startup", location: "Global", url: "https://t.me/recruit_bot" },
    ]);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production: serve static files from dist
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`VerifyIntern Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
