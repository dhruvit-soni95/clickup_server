import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import memberRoutes from "./routes/memberRoutes.js";
import columnRoutes from "./routes/columnRoutes.js";
import cardRoutes from "./routes/cardRoutes.js";

const app = express();

// app.use(cors());
app.use(cors({
  origin: ['http://localhost:5173'], // React/Vite dev server
  methods: ['GET', 'POST', 'PUT', 'DELETE', "OPTIONS", "PATCH"],
  credentials: true
}));

app.use(express.json());

app.use(express.urlencoded({ extended: true }));

/* ===================================== */
/* API ROUTES */
/* ===================================== */

app.use(
    "/api/auth",
    authRoutes
);

app.use(
    "/api/projects",
    projectRoutes
);

app.use(
    "/api/member/projects",
    memberRoutes
);

app.use(
    "/api/columns",
    columnRoutes
);

app.use(
    "/api/cards",
    cardRoutes
);

/* ===================================== */
/* ROOT */
/* ===================================== */

app.get("/", (req, res) => {
    res.send("Boardline API Running");
});

/* ===================================== */
/* 404 */
/* ===================================== */

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found",
    });
});

export default app;