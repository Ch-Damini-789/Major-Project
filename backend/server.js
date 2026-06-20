require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const passport = require("passport");
const connectDB = require("./config/db");
const configurePassport = require("./config/passport");

const authRoutes = require("./routes/authRoutes");
const vaultRoutes = require("./routes/vaultRoutes");
const auditRoutes = require("./routes/auditRoutes");
const userRoutes = require("./routes/userRoutes");

const app = express();
const port = process.env.PORT || 5000;

configurePassport(passport);

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));
app.use(passport.initialize());

app.use("/api/auth", authRoutes);
app.use("/api/vault", vaultRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/user", userRoutes);

const frontendRoot = path.join(__dirname, "..", "frontend");
app.use(express.static(frontendRoot));

app.get("/", (req, res) => {
  res.sendFile(path.join(frontendRoot, "pages", "home.html"));
});

app.get("/pages/:page", (req, res) => {
  res.sendFile(path.join(frontendRoot, "pages", req.params.page));
});

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Database connection failed:", error.message);
    process.exit(1);
  });
