const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const jwtSecret = process.env.JWT_SECRET || "replace-this-in-production";

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "CWSMS",
  waitForConnections: true,
  connectionLimit: 10,
});

const ensureDatabaseSchema = async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS \`Package\` (
      PackageNumber INT AUTO_INCREMENT PRIMARY KEY,
      PackageName VARCHAR(100) NOT NULL,
      PackageDescription VARCHAR(255) NOT NULL,
      PackagePrice DECIMAL(10,2) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Car (
      PlateNumber VARCHAR(20) PRIMARY KEY,
      CarType VARCHAR(50) NOT NULL,
      CarSize VARCHAR(50) NOT NULL,
      DriverName VARCHAR(100) NOT NULL,
      PhoneNumber VARCHAR(20) NOT NULL
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS ServicePackage (
      RecordNumber INT AUTO_INCREMENT PRIMARY KEY,
      ServiceDate DATE NOT NULL,
      PlateNumber VARCHAR(20) NOT NULL,
      PackageNumber INT NOT NULL,
      CONSTRAINT fk_service_car FOREIGN KEY (PlateNumber) REFERENCES Car(PlateNumber) ON DELETE CASCADE ON UPDATE CASCADE,
      CONSTRAINT fk_service_package FOREIGN KEY (PackageNumber) REFERENCES \`Package\`(PackageNumber) ON DELETE CASCADE ON UPDATE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS Payment (
      PaymentNumber INT AUTO_INCREMENT PRIMARY KEY,
      AmountPaid DECIMAL(10,2) NOT NULL,
      PaymentDate DATE NOT NULL,
      RecordNumber INT NOT NULL,
      CONSTRAINT fk_payment_service FOREIGN KEY (RecordNumber) REFERENCES ServicePackage(RecordNumber) ON DELETE CASCADE ON UPDATE CASCADE
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS AppUser (
      UserId INT AUTO_INCREMENT PRIMARY KEY,
      Username VARCHAR(50) NOT NULL UNIQUE,
      PasswordHash VARCHAR(255) NOT NULL,
      FullName VARCHAR(100) NOT NULL,
      Role VARCHAR(20) NOT NULL DEFAULT 'staff',
      CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const [existingAdmin] = await pool.query("SELECT UserId FROM AppUser WHERE Username = 'admin' LIMIT 1");
  if (existingAdmin.length === 0) {
    const defaultAdminHash = await bcrypt.hash("admin123", 10);
    await pool.query(
      "INSERT INTO AppUser (Username, PasswordHash, FullName, Role) VALUES (?, ?, ?, ?)",
      ["admin", defaultAdminHash, "System Administrator", "admin"]
    );
  }

  const [existingPackages] = await pool.query("SELECT PackageNumber FROM `Package` LIMIT 1");
  if (existingPackages.length === 0) {
    await pool.query(
      "INSERT INTO `Package` (PackageName, PackageDescription, PackagePrice) VALUES (?, ?, ?), (?, ?, ?), (?, ?, ?)",
      [
        "Basic Wash",
        "Exterior wash and quick dry",
        5000,
        "Classic Wash",
        "Exterior + interior basic cleaning",
        10000,
        "Premium Wash",
        "Full cleaning, wax, tire shine and polish",
        20000,
      ]
    );
  }
};

const runQuery = async (res, query, params = []) => {
  try {
    const [result] = await pool.query(query, params);
    res.json(result);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "Record already exists" });
    }
    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({ message: "Referenced record does not exist" });
    }
    if (error.code === "ER_ROW_IS_REFERENCED_2") {
      return res.status(400).json({ message: "Cannot delete: record is used in another table" });
    }
    res.status(500).json({ message: error.message });
  }
};

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication required" });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, jwtSecret);
    req.user = payload;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

const createToken = (user) =>
  jwt.sign(
    {
      userId: user.UserId,
      username: user.Username,
      role: user.Role,
    },
    jwtSecret,
    { expiresIn: "8h" }
  );

app.get("/", (req, res) => {
  res.json({ message: "CWSMS API running..." });
});

app.post("/auth/register", async (req, res) => {
  try {
    const { username, password, fullName } = req.body;
    if (!username || !password || !fullName) {
      return res.status(400).json({ message: "username, password and fullName are required" });
    }

    const [existing] = await pool.query("SELECT UserId FROM AppUser WHERE Username = ?", [username]);
    if (existing.length > 0) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO AppUser (Username, PasswordHash, FullName) VALUES (?, ?, ?)",
      [username, passwordHash, fullName]
    );

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/auth/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "username and password are required" });
    }

    const [users] = await pool.query("SELECT * FROM AppUser WHERE Username = ? LIMIT 1", [username]);
    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = users[0];
    const passwordMatch = await bcrypt.compare(password, user.PasswordHash);
    if (!passwordMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = createToken(user);
    res.json({
      token,
      user: {
        userId: user.UserId,
        username: user.Username,
        fullName: user.FullName,
        role: user.Role,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.get("/auth/me", authenticate, async (req, res) => {
  try {
    const [users] = await pool.query(
      "SELECT UserId AS userId, Username AS username, FullName AS fullName, Role AS role FROM AppUser WHERE UserId = ? LIMIT 1",
      [req.user.userId]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cars CRUD
app.get("/cars", authenticate, async (req, res) => {
  await runQuery(res, "SELECT * FROM Car ORDER BY PlateNumber DESC");
});

app.post("/cars", authenticate, async (req, res) => {
  const { PlateNumber, CarType, CarSize, DriverName, PhoneNumber } = req.body;
  await runQuery(
    res,
    "INSERT INTO Car (PlateNumber, CarType, CarSize, DriverName, PhoneNumber) VALUES (?, ?, ?, ?, ?)",
    [PlateNumber, CarType, CarSize, DriverName, PhoneNumber]
  );
});

app.put("/cars/:id", authenticate, async (req, res) => {
  const { CarType, CarSize, DriverName, PhoneNumber } = req.body;
  await runQuery(
    res,
    "UPDATE Car SET CarType = ?, CarSize = ?, DriverName = ?, PhoneNumber = ? WHERE PlateNumber = ?",
    [CarType, CarSize, DriverName, PhoneNumber, req.params.id]
  );
});

app.delete("/cars/:id", authenticate, async (req, res) => {
  await runQuery(res, "DELETE FROM Car WHERE PlateNumber = ?", [req.params.id]);
});

// Packages CRUD
app.get("/packages", authenticate, async (req, res) => {
  await runQuery(res, "SELECT * FROM `Package` ORDER BY PackageNumber DESC");
});

app.post("/packages", authenticate, async (req, res) => {
  const { PackageName, PackageDescription, PackagePrice } = req.body;
  const parsedPrice = Number(PackagePrice);
  if (!PackageName || !PackageDescription || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ message: "Provide valid package name, description and price" });
  }
  await runQuery(
    res,
    "INSERT INTO `Package` (PackageName, PackageDescription, PackagePrice) VALUES (?, ?, ?)",
    [PackageName, PackageDescription, parsedPrice]
  );
});

app.put("/packages/:id", authenticate, async (req, res) => {
  const { PackageName, PackageDescription, PackagePrice } = req.body;
  const parsedPrice = Number(PackagePrice);
  if (!PackageName || !PackageDescription || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
    return res.status(400).json({ message: "Provide valid package name, description and price" });
  }
  await runQuery(
    res,
    "UPDATE `Package` SET PackageName = ?, PackageDescription = ?, PackagePrice = ? WHERE PackageNumber = ?",
    [PackageName, PackageDescription, parsedPrice, req.params.id]
  );
});

app.delete("/packages/:id", authenticate, async (req, res) => {
  await runQuery(res, "DELETE FROM `Package` WHERE PackageNumber = ?", [req.params.id]);
});

// Service packages CRUD
app.get("/service-packages", authenticate, async (req, res) => {
  await runQuery(
    res,
    `SELECT sp.RecordNumber, sp.ServiceDate, sp.PlateNumber, sp.PackageNumber,
            c.DriverName, p.PackageName, p.PackagePrice
     FROM ServicePackage sp
     JOIN Car c ON sp.PlateNumber = c.PlateNumber
     JOIN \`Package\` p ON sp.PackageNumber = p.PackageNumber
     ORDER BY sp.RecordNumber DESC`
  );
});

app.post("/service-packages", authenticate, async (req, res) => {
  const { ServiceDate, PlateNumber, PackageNumber } = req.body;
  await runQuery(
    res,
    "INSERT INTO ServicePackage (ServiceDate, PlateNumber, PackageNumber) VALUES (?, ?, ?)",
    [ServiceDate, PlateNumber, PackageNumber]
  );
});

app.put("/service-packages/:id", authenticate, async (req, res) => {
  const { ServiceDate, PlateNumber, PackageNumber } = req.body;
  await runQuery(
    res,
    "UPDATE ServicePackage SET ServiceDate = ?, PlateNumber = ?, PackageNumber = ? WHERE RecordNumber = ?",
    [ServiceDate, PlateNumber, PackageNumber, req.params.id]
  );
});

app.delete("/service-packages/:id", authenticate, async (req, res) => {
  await runQuery(res, "DELETE FROM ServicePackage WHERE RecordNumber = ?", [req.params.id]);
});

// Payments CRUD
app.get("/payments", authenticate, async (req, res) => {
  await runQuery(
    res,
    `SELECT pay.PaymentNumber, pay.AmountPaid, pay.PaymentDate, pay.RecordNumber,
            sp.PlateNumber
     FROM Payment pay
     JOIN ServicePackage sp ON pay.RecordNumber = sp.RecordNumber
     ORDER BY pay.PaymentNumber DESC`
  );
});

app.post("/payments", authenticate, async (req, res) => {
  const { AmountPaid, PaymentDate, RecordNumber } = req.body;
  await runQuery(
    res,
    "INSERT INTO Payment (AmountPaid, PaymentDate, RecordNumber) VALUES (?, ?, ?)",
    [AmountPaid, PaymentDate, RecordNumber]
  );
});

app.put("/payments/:id", authenticate, async (req, res) => {
  const { AmountPaid, PaymentDate, RecordNumber } = req.body;
  await runQuery(
    res,
    "UPDATE Payment SET AmountPaid = ?, PaymentDate = ?, RecordNumber = ? WHERE PaymentNumber = ?",
    [AmountPaid, PaymentDate, RecordNumber, req.params.id]
  );
});

app.delete("/payments/:id", authenticate, async (req, res) => {
  await runQuery(res, "DELETE FROM Payment WHERE PaymentNumber = ?", [req.params.id]);
});

// Reports endpoints
app.get("/reports/summary", authenticate, async (req, res) => {
  try {
    const [cars] = await pool.query("SELECT COUNT(*) AS totalCarsServiced FROM ServicePackage");
    const [payments] = await pool.query("SELECT IFNULL(SUM(AmountPaid), 0) AS totalPayments FROM Payment");
    const [dailyServices] = await pool.query(
      `SELECT ServiceDate, COUNT(*) AS servicesCount
       FROM ServicePackage
       GROUP BY ServiceDate
       ORDER BY ServiceDate DESC`
    );

    res.json({
      totalCarsServiced: cars[0].totalCarsServiced,
      totalPayments: payments[0].totalPayments,
      dailyServices,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

ensureDatabaseSchema()
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize database schema:", error.message);
    process.exit(1);
  });
