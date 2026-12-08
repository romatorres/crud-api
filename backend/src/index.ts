import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import db from "./db.js";
import usersRouter from "./routes/users.js";
import productsRouter from "./routes/products.js";
import authRouter from "./routes/auth.js";
import { requireLogin } from "./middleware/requireLogin.js";
import { requireRole } from "./middleware/requireRole.js";

const app = express();
const PORT = 3001;

// 1. middlewares (sempre antes das rotas)
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

// 2. rotas públicas
app.get("/health", (_req, res) => {
  db.prepare("SELECT 1").get();
  res.json({ api: "ok", banco: "ok" });
});

app.use("/auth", authRouter);

// 3. rotas protegidas (exigem login)
app.use("/users", requireLogin, requireRole("admin"), usersRouter);
app.use("/products", requireLogin, productsRouter);

// 4. subir o servidor (sempre por último)
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
