import { Router } from "express";
import { createUser } from "../controllers/create-user.controller.js";
import {
  deleteUser,
  getUser,
  listUsers,
  updateUser,
} from "../controllers/users.controller.js";

const usersRouter = Router();

usersRouter.get("/", listUsers);
usersRouter.get("/:id", getUser);
usersRouter.post("/", createUser);
usersRouter.put("/:id", updateUser);
usersRouter.delete("/:id", deleteUser);

export default usersRouter;
