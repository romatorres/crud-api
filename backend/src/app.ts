import cors from "cors";
import express from "express";
import db from "./db.js";
import usersRouter from "./routes/users.routes.js";

const app = express();

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/health", (_req, res) => {
  db.prepare("SELECT 1").get();
  res.json({ api: "ok", banco: "ok" });
});

app.use("/users", usersRouter);

export default app;
