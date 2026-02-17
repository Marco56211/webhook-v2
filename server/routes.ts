import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // put application routes here
  // prefix all routes with /api

  // app.post("/api/webhook", (req, res) => {
  //   res.sendStatus(200);
  //   console.log("Webhook received", JSON.stringify(req.body));
  // });

  // 1. The Slimline Cache (Circular Buffer)
  class WebhookCache {
    private buffer: any[] = [];
    private readonly maxSize = 10;

    add(payload: any) {
      this.buffer.push({ timestamp: new Date(), ...payload });
      // Keep only the last 10
      if (this.buffer.length > this.maxSize) {
        this.buffer.shift(); // Removes the oldest item
      }
    }

    getAll() {
      return [...this.buffer].reverse(); // Newest first
    }
  }

  const cache = new WebhookCache();

  // 2. The Webhook Endpoint
  app.post("/api/webhook", (req, res) => {
    // Logic: Always acknowledge quickly
    cache.add(req.body);
    console.log("Webhook received", JSON.stringify(req.body));

    console.log("Cached webhook. Current count:", cache.getAll().length);
    res.sendStatus(200);
  });

  console.log(cache);

  // 3. The "Polling" Endpoint for your Frontend
  app.get("/api/history", (req, res) => {
    res.json(cache.getAll());
  });

  // use storage to perform CRUD operations on the storage interface
  // e.g. storage.insertUser(user) or storage.getUserByUsername(username)

  return httpServer;
}
