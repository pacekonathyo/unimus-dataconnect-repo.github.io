import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("data_connect.db");
const JWT_SECRET = process.env.JWT_SECRET || "default_secret_for_dev";
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

// Initialize Database
try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'contributor',
      bio TEXT,
      affiliation TEXT,
      website TEXT,
      avatar_url TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
} catch (e) {
  console.error("Error creating users table:", e);
}

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS favorites (
      user_id INTEGER,
      dataset_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (user_id, dataset_id),
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(dataset_id) REFERENCES datasets(id)
    );
  `);
} catch (e) {
  console.error("Error creating favorites table:", e);
}

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      dataset_id TEXT,
      content TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id),
      FOREIGN KEY(dataset_id) REFERENCES datasets(id)
    );
  `);
} catch (e) {
  console.error("Error creating comments table:", e);
}

// Helper to ensure columns exist (simple migration)
const addColumn = (table: string, column: string, type: string = "TEXT") => {
  try {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
    console.log(`Added column ${column} to ${table}`);
  } catch (e: any) {
    if (!e.message.includes("duplicate column name")) {
      console.error(`Error adding column ${column} to ${table}:`, e.message);
    }
  }
};

addColumn("users", "bio");
addColumn("users", "affiliation");
addColumn("users", "website");
addColumn("users", "avatar_url");

try {
  db.exec(`
    CREATE TABLE IF NOT EXISTS datasets (
      id TEXT PRIMARY KEY,
      name TEXT,
      description TEXT,
      abstract TEXT,
      task TEXT,
      attributeType TEXT,
      instancesCount INTEGER,
      featuresCount INTEGER,
      area TEXT,
      year INTEGER,
      doi TEXT,
      donatedBy TEXT,
      citation TEXT,
      attributes TEXT, -- JSON string
      sampleData TEXT, -- JSON string
      imageUrl TEXT,
      ethicalClearance TEXT,
      ethicalStatement TEXT,
      author_id INTEGER,
      status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      visibility TEXT DEFAULT 'public',
      FOREIGN KEY(author_id) REFERENCES users(id)
    );
  `);
} catch (e) {
  console.error("Error creating datasets table:", e);
}

addColumn("datasets", "visibility", "TEXT DEFAULT 'public'");

const app = express();
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  if (req.url.startsWith('/api')) {
    console.log(`[API] ${req.method} ${req.url}`);
  }
  next();
});

// Auth Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

const isAdmin = (req: any, res: any, next: any) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: "Admin access required" });
  next();
};

// --- API ROUTES ---

// Seed data
const seedData = () => {
  try {
    const admin = db.prepare("SELECT * FROM users WHERE role = 'admin'").get();
    let adminId: number | bigint;
    if (!admin) {
        const hashedPassword = bcrypt.hashSync("admin123", 10);
        const info = db.prepare("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)").run("admin", "admin@unimus.ac.id", hashedPassword, "admin");
        adminId = info.lastInsertRowid;
        console.log("Default admin created: admin / admin123");
    } else {
        adminId = (admin as any).id;
    }

    const initialDatasets = [
      {
        id: 'iris',
        name: 'Iris',
        imageUrl: 'https://images.unsplash.com/photo-1599305090598-fe179d501c27?auto=format&fit=crop&q=80&w=400',
        description: 'This is perhaps the best known database to be found in the pattern recognition literature. The data set contains 3 classes of 50 instances each, where each class refers to a type of iris plant.',
        abstract: 'Multivariate dataset for pattern recognition experiments.',
        task: 'Classification',
        attributeType: 'Real',
        instancesCount: 150,
        featuresCount: 4,
        area: 'Biology',
        year: 1988,
        visibility: 'public',
        doi: '10.24432/C5630W',
        donatedBy: 'R.A. Fisher',
        citation: 'Fisher, R.A. "The use of multiple measurements in taxonomic problems" Annual Eugenics, 7, Part II, 179-188 (1936).',
        attributes: JSON.stringify([
          { name: 'sepal length', type: 'Real', description: 'length of sepal in cm' },
          { name: 'sepal width', type: 'Real', description: 'width of sepal in cm' },
          { name: 'petal length', type: 'Real', description: 'length of petal in cm' },
          { name: 'petal width', type: 'Real', description: 'width of petal in cm' },
          { name: 'class', type: 'Categorical', description: 'Iris Setosa, Iris Versicolour, Iris Virginica' },
        ]),
        sampleData: JSON.stringify([
          ['5.1', '3.5', '1.4'],
          ['4.9', '3.0', '1.4'],
          ['4.7', '3.2', '1.3'],
          ['4.6', '3.1', '1.5'],
          ['5.0', '3.6', '1.4']
        ])
      },
      {
        id: 'adult',
        name: 'Adult',
        imageUrl: 'https://images.unsplash.com/photo-1551288049-bbb9c232fd5e?auto=format&fit=crop&q=80&w=400',
        description: 'Predict whether income exceeds $50K/yr based on census data. Also known as "Census Income" dataset.',
        abstract: 'Extraction was done by Barry Becker from the 1994 Census database.',
        task: 'Classification',
        attributeType: 'Mixed',
        instancesCount: 48842,
        featuresCount: 14,
        area: 'Social Science',
        year: 1996,
        visibility: 'public',
        doi: '10.24432/C5XW20',
        donatedBy: 'Barry Becker and Ronny Kohavi',
        citation: 'Kohavi, R., "Scaling Up the Accuracy of Naive-Bayes Classifiers: a Decision-Tree Hybrid", Proceedings of the Second International Conference on Knowledge Discovery and Data Mining, 1996.',
        attributes: JSON.stringify([
          { name: 'age', type: 'Integer', description: 'continuous' },
          { name: 'workclass', type: 'Categorical', description: 'Private, Self-emp-not-inc, etc.' },
          { name: 'education', type: 'Categorical', description: 'Bachelors, Some-college, etc.' },
          { name: 'marital-status', type: 'Categorical', description: 'Married-civ-spouse, Divorced, etc.' },
        ]),
        sampleData: JSON.stringify([
          ['39', 'State-gov', 'Bachelors'],
          ['50', 'Self-emp-not-inc', 'Bachelors'],
          ['38', 'Private', 'HS-grad'],
          ['53', 'Private', '11th'],
          ['28', 'Private', 'Bachelors']
        ])
      },
      {
        id: 'wine-quality',
        name: 'Wine Quality',
        imageUrl: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&q=80&w=400',
        description: 'Two datasets are included, related to red and white variants of the Portuguese "Vinho Verde" wine.',
        abstract: 'Two datasets describing red and white wine samples, from the north of Portugal.',
        task: 'Regression',
        attributeType: 'Real',
        instancesCount: 4898,
        featuresCount: 12,
        area: 'Business',
        year: 2009,
        visibility: 'public',
        doi: '10.24432/C5157J',
        donatedBy: 'Paulo Cortez',
        citation: 'P. Cortez, A. Cerdeira, F. Almeida, T. Matos and J. Reis. Modeling wine preferences by data mining from physicochemical properties. In Decision Support Systems, Elsevier, 47(4):547-553, 2009.',
        attributes: JSON.stringify([
          { name: 'fixed acidity', type: 'Real', description: 'physicochemical property' },
          { name: 'volatile acidity', type: 'Real', description: 'physicochemical property' },
          { name: 'citric acid', type: 'Real', description: 'physicochemical property' },
          { name: 'residual sugar', type: 'Real', description: 'physicochemical property' },
          { name: 'quality', type: 'Integer', description: 'score between 0 and 10' },
        ]),
        sampleData: JSON.stringify([
          ['7.4', '0.7', '0', '1.9', '5'],
          ['7.8', '0.88', '0', '2.6', '5'],
          ['7.8', '0.76', '0.04', '2.3', '5'],
          ['11.2', '0.28', '0.56', '1.9', '6'],
          ['7.4', '0.7', '0', '1.9', '5']
        ])
      },
      {
        id: 'breast-cancer',
        name: 'Breast Cancer Wisconsin (Diagnostic)',
        imageUrl: 'https://images.unsplash.com/photo-1579154235602-3c220bf9908a?auto=format&fit=crop&q=80&w=400',
        description: 'Features are computed from a digitized image of a fine needle aspirate (FNA) of a breast mass.',
        abstract: 'Diagnostic database for breast cancer diagnosis.',
        task: 'Classification',
        attributeType: 'Real',
        instancesCount: 569,
        featuresCount: 30,
        area: 'Health and Medicine',
        year: 1995,
        visibility: 'public',
        doi: '10.24432/C5DW2B',
        donatedBy: 'William H. Wolberg, W. Nick Street, Olvi L. Mangasarian',
        citation: 'W.N. Street, W.H. Wolberg and O.L. Mangasarian. Nuclear feature extraction for breast tumor diagnosis. IS&T/SPIE 1993 International Symposium on Electronic Imaging: Science and Technology, volume 1905, pages 861-870, San Jose, CA, 1993.',
        attributes: JSON.stringify([
          { name: 'radius', type: 'Real', description: 'mean of distances from center to points on the perimeter' },
          { name: 'texture', type: 'Real', description: 'standard deviation of gray-scale values' },
          { name: 'perimeter', type: 'Real', description: 'mean size of the core tumor' },
          { name: 'diagnosis', type: 'Categorical', description: 'M = malignant, B = benign' },
        ]),
        sampleData: JSON.stringify([
          ['17.99', '10.38', '122.8', 'M'],
          ['20.57', '17.77', '132.9', 'M'],
          ['19.69', '21.25', '130', 'M'],
          ['11.42', '20.38', '77.58', 'M'],
          ['20.29', '14.34', '135.1', 'M']
        ])
      },
      {
        id: 'heart-disease',
        name: 'Heart Disease',
        imageUrl: 'https://images.unsplash.com/photo-1505751172107-573525a7e9df?auto=format&fit=crop&q=80&w=400',
        description: 'This database contains 76 attributes, but all published experiments refer to using a subset of 14 of them.',
        abstract: 'Diagnostic database for heart disease.',
        task: 'Classification',
        attributeType: 'Categorical, Integer, Real',
        instancesCount: 303,
        featuresCount: 13,
        area: 'Health and Medicine',
        year: 1988,
        visibility: 'public',
        doi: '10.24432/C52P4X',
        donatedBy: 'Andras Janosi, William Steinbrunn, Matthias Pfisterer, Robert Detrano',
        citation: 'Detrano, R., Janosi, A., Steinbrunn, W., Pfisterer, M., Schmid, J., Sandhu, S., Guppy, K., Lee, S., & Froelicher, V. (1989). International application of a new probability algorithm for the diagnosis of coronary artery disease. American Journal of Cardiology, 64, 304--310.',
        attributes: JSON.stringify([
          { name: 'age', type: 'Integer', description: 'age in years' },
          { name: 'sex', type: 'Categorical', description: '1 = male; 0 = female' },
          { name: 'cp', type: 'Categorical', description: 'chest pain type' },
          { name: 'trestbps', type: 'Integer', description: 'resting blood pressure' },
          { name: 'target', type: 'Integer', description: 'presence of heart disease' },
        ]),
        sampleData: JSON.stringify([
          ['63', '1', '3', '145', '1'],
          ['37', '1', '2', '130', '1'],
          ['41', '0', '1', '130', '1'],
          ['56', '1', '1', '120', '1'],
          ['57', '0', '0', '120', '1']
        ])
      },
      {
        id: 'mushroom',
        name: 'Mushroom',
        imageUrl: 'https://images.unsplash.com/photo-1504620653426-ad6553896c21?auto=format&fit=crop&q=80&w=400',
        description: 'This data set includes descriptions of hypothetical samples corresponding to 23 species of gilled mushrooms in the Agaricus and Lepiota Family.',
        abstract: 'Multimodal dataset for classification of mushrooms.',
        task: 'Classification',
        attributeType: 'Categorical',
        instancesCount: 8124,
        featuresCount: 22,
        area: 'Biology',
        year: 1987,
        visibility: 'public',
        doi: '10.24432/C5952J',
        donatedBy: 'Jeffrey Schlimmer',
        citation: 'Schlimmer, J.S. (1987). Concept Acquisition Through Representational Adjustment (Technical Report 87-19). Doctoral Dissertation, University of California, Irvine.',
        attributes: JSON.stringify([
          { name: 'cap-shape', type: 'Categorical', description: 'bell=b,conical=c,convex=x,flat=f, knobbed=k,sunken=s' },
          { name: 'cap-color', type: 'Categorical', description: 'brown=n,buff=b,cinnamon=c,gray=g,green=r,etc.' },
          { name: 'bruises', type: 'Categorical', description: 'bruises=t,no=f' },
          { name: 'odor', type: 'Categorical', description: 'almond=a,anise=l,creosote=c,fishy=y,foul=f,etc.' },
        ]),
        sampleData: JSON.stringify([
          ['p', 'x', 's', 'n', 't', 'p'],
          ['e', 'x', 's', 'y', 't', 'a'],
          ['e', 'b', 's', 'w', 't', 'l'],
          ['p', 'x', 'y', 'w', 't', 'p'],
          ['e', 'x', 's', 'g', 'f', 'n']
        ])
      },
      {
        id: 'bank-marketing',
        name: 'Bank Marketing',
        imageUrl: 'https://images.unsplash.com/photo-1541354346786-a74117453bc0?auto=format&fit=crop&q=80&w=400',
        description: 'The data is related with direct marketing campaigns of a Portuguese banking institution.',
        abstract: 'Classification dataset for marketing effectiveness.',
        task: 'Classification',
        attributeType: 'Categorical, Integer',
        instancesCount: 45211,
        featuresCount: 16,
        area: 'Business',
        year: 2012,
        visibility: 'public',
        doi: '10.24432/C5K306',
        donatedBy: 'Paulo Cortez, Sérgio Moro',
        citation: 'S. Moro, P. Cortez and P. Rita. A Data-Driven Approach to Predict the Success of Bank Telemarketing. Decision Support Systems, Elsevier, 62:22-31, June 2014.',
        attributes: JSON.stringify([
          { name: 'age', type: 'Integer', description: 'age of customer' },
          { name: 'job', type: 'Categorical', description: 'type of job' },
          { name: 'marital', type: 'Categorical', description: 'marital status' },
          { name: 'education', type: 'Categorical', description: 'education level' },
          { name: 'y', type: 'Categorical', description: 'has the client subscribed a term deposit?' },
        ]),
        sampleData: JSON.stringify([
          ['58', 'management', 'married', 'tertiary', 'no'],
          ['44', 'technician', 'single', 'secondary', 'no'],
          ['33', 'entrepreneur', 'married', 'secondary', 'no'],
          ['47', 'blue-collar', 'married', 'unknown', 'no'],
          ['33', 'unknown', 'single', 'unknown', 'no']
        ])
      },
      {
        id: 'abalone',
        name: 'Abalone',
        imageUrl: 'https://images.unsplash.com/photo-1534067783941-51c9c23ecefd?auto=format&fit=crop&q=80&w=400',
        description: 'Predict the age of abalone from physical measurements.',
        abstract: 'Regression dataset for physical measurements.',
        task: 'Regression',
        attributeType: 'Categorical, Integer, Real',
        instancesCount: 4177,
        featuresCount: 8,
        area: 'Biology',
        year: 1995,
        visibility: 'public',
        doi: '10.24432/C55C7J',
        donatedBy: 'Warwick Nash, Tracy Sellers, Simon Talbot, Andrew Cawthorn, Wes Ford',
        citation: 'Nash, Warwick, et al. "The Population Biology of Abalone (_Haliotis_ species) in Tasmania. I. Blacklip Abalone (_H. rubra_) from the North Coast and Islands of Bass Strait." Sea Fisheries Division, Marine Research Laboratories - Taroona, Department of Primary Industry and Fisheries, Tasmania. 1994.',
        attributes: JSON.stringify([
          { name: 'sex', type: 'Categorical', description: 'M, F, and I (infant)' },
          { name: 'length', type: 'Real', description: 'Longest shell measurement' },
          { name: 'diameter', type: 'Real', description: 'perpendicular to length' },
          { name: 'height', type: 'Real', description: 'with meat in shell' },
          { name: 'rings', type: 'Integer', description: '+1.5 gives the age in years' },
        ]),
        sampleData: JSON.stringify([
          ['M', '0.455', '0.365', '0.095', '15'],
          ['M', '0.35', '0.265', '0.09', '7'],
          ['F', '0.53', '0.42', '0.135', '9'],
          ['M', '0.44', '0.365', '0.125', '10'],
          ['I', '0.33', '0.255', '0.08', '7']
        ])
      }
    ];

    const insert = db.prepare(`
        INSERT INTO datasets (id, name, imageUrl, description, abstract, task, attributeType, instancesCount, featuresCount, area, year, visibility, doi, donatedBy, citation, attributes, author_id, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'approved')
    `);

    initialDatasets.forEach(ds => {
        const existing = db.prepare("SELECT id FROM datasets WHERE id = ?").get(ds.id);
        if (!existing) {
            insert.run(ds.id, ds.name, ds.imageUrl, ds.description, ds.abstract, ds.task, ds.attributeType, ds.instancesCount, ds.featuresCount, ds.area, ds.year, ds.visibility, ds.doi, ds.donatedBy, ds.citation, ds.attributes, adminId);
            console.log(`Seeded dataset: ${ds.name}`);
        }
    });
  } catch (e) {
    console.error("Error seeding initial data:", e);
  }
};
seedData();

app.post("/api/auth/register", async (req, res) => {
  const { username, email, password, role } = req.body;
  try {
    const hashedPassword = await bcrypt.hashSync(password, 10);
    const info = db.prepare("INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)").run(username, email, hashedPassword, role || 'contributor');
    res.json({ id: info.lastInsertRowid, message: "User registered" });
  } catch (err: any) {
    res.status(400).json({ error: "User already exists or invalid data" });
  }
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

  if (user && bcrypt.compareSync(password, user.password)) {
    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
  } else {
    res.status(401).json({ error: "Invalid credentials" });
  }
});

// Profile API
app.get("/api/profile", authenticateToken, (req: any, res) => {
  const user = db.prepare("SELECT id, username, email, role, bio, affiliation, website, avatar_url, created_at FROM users WHERE id = ?").get(req.user.id);
  res.json(user);
});

app.patch("/api/profile", authenticateToken, (req: any, res) => {
  const { bio, affiliation, website, avatar_url } = req.body;
  try {
    db.prepare("UPDATE users SET bio = ?, affiliation = ?, website = ?, avatar_url = ? WHERE id = ?")
      .run(bio, affiliation, website, avatar_url, req.user.id);
    res.json({ message: "Profile updated" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update profile" });
  }
});

app.get("/api/contributors/:id", (req, res) => {
  let user: any;
  const isNumeric = /^\d+$/.test(req.params.id);

  if (isNumeric) {
    user = db.prepare("SELECT id, username, role, bio, affiliation, website, avatar_url, created_at FROM users WHERE id = ?").get(req.params.id);
  } else {
    user = db.prepare("SELECT id, username, role, bio, affiliation, website, avatar_url, created_at FROM users WHERE username = ?").get(req.params.id);
  }

  if (!user) return res.status(404).json({ error: "Contributor not found" });
  
  const datasets = db.prepare("SELECT * FROM datasets WHERE author_id = ? AND status = 'approved' ORDER BY created_at DESC").all(user.id);
  res.json({ contributor: user, datasets });
});

app.get("/api/top-contributors", (req, res) => {
  const contributors = db.prepare(`
    SELECT users.id, users.username, users.avatar_url, COUNT(datasets.id) as datasetCount
    FROM users
    JOIN datasets ON users.id = datasets.author_id
    WHERE datasets.status = 'approved'
    GROUP BY users.id
    ORDER BY datasetCount DESC
    LIMIT 5
  `).all();
  res.json(contributors);
});

// Datasets API
app.get("/api/datasets", (req, res) => {
  const datasets = db.prepare("SELECT * FROM datasets WHERE status = 'approved' AND (visibility = 'public' OR visibility IS NULL)").all();
  res.json(datasets);
});

app.get("/api/datasets/:id", (req, res) => {
  const dataset = db.prepare("SELECT * FROM datasets WHERE id = ?").get(req.params.id);
  if (!dataset) return res.status(404).json({ error: "Dataset not found" });
  res.json(dataset);
});

app.post("/api/datasets", authenticateToken, (req: any, res) => {
  const { 
    title, description, abstract, task, attributeType, 
    instancesCount, featuresCount, area, year, doi, 
    donatedBy, citation, imageUrl, attributes,
    ethicalClearance, ethicalStatement,
    visibility // New field
  } = req.body;

  const id = (title || 'dataset').toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-') + '-' + Date.now();
  
  try {
    const info = db.prepare(`
      INSERT INTO datasets (
        id, name, description, abstract, task, attributeType, 
        instancesCount, featuresCount, area, year, doi, 
        donatedBy, citation, imageUrl, attributes, 
        ethicalClearance, ethicalStatement, author_id, status, visibility
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id, title, description, abstract || description, task, attributeType || 'Real',
      instancesCount || 0, featuresCount || 0, area || 'Other', year || new Date().getFullYear(),
      doi || '', donatedBy || '', citation || '', imageUrl || '',
      JSON.stringify(attributes || []), 
      ethicalClearance || '', ethicalStatement || '',
      req.user.id, 'pending', visibility || 'public'
    );

    res.json({ id, message: "Dataset submitted for review" });
  } catch (err: any) {
    console.error("Database error:", err);
    res.status(500).json({ error: "Failed to save dataset" });
  }
});

// Admin Review
app.get("/api/admin/stats", authenticateToken, isAdmin, (req, res) => {
  const totalDatasets = db.prepare("SELECT COUNT(*) as count FROM datasets").get() as any;
  const pendingDatasets = db.prepare("SELECT COUNT(*) as count FROM datasets WHERE status = 'pending'").get() as any;
  const approvedDatasets = db.prepare("SELECT COUNT(*) as count FROM datasets WHERE status = 'approved'").get() as any;
  const totalUsers = db.prepare("SELECT COUNT(*) as count FROM users").get() as any;
  
  res.json({
    totalDatasets: totalDatasets.count,
    pendingDatasets: pendingDatasets.count,
    approvedDatasets: approvedDatasets.count,
    totalUsers: totalUsers.count
  });
});

app.get("/api/admin/all-datasets", authenticateToken, isAdmin, (req, res) => {
  const datasets = db.prepare(`
    SELECT datasets.*, users.username as author 
    FROM datasets 
    JOIN users ON datasets.author_id = users.id 
    ORDER BY created_at DESC
  `).all();
  res.json(datasets);
});

app.get("/api/admin/pending-datasets", authenticateToken, isAdmin, (req, res) => {
  const datasets = db.prepare("SELECT datasets.*, users.username as author FROM datasets JOIN users ON datasets.author_id = users.id WHERE status = 'pending'").all();
  res.json(datasets);
});

// Contributor Personal Datasets
app.get("/api/contributor/my-datasets", authenticateToken, (req: any, res) => {
  const datasets = db.prepare("SELECT * FROM datasets WHERE author_id = ? ORDER BY created_at DESC").all(req.user.id);
  res.json(datasets);
});

// Favorites API
app.post("/api/datasets/:id/favorite", authenticateToken, (req: any, res) => {
  const datasetId = req.params.id;
  const userId = req.user.id;

  const existing = db.prepare("SELECT * FROM favorites WHERE user_id = ? AND dataset_id = ?").get(userId, datasetId);
  
  if (existing) {
    db.prepare("DELETE FROM favorites WHERE user_id = ? AND dataset_id = ?").run(userId, datasetId);
    res.json({ favorited: false });
  } else {
    db.prepare("INSERT INTO favorites (user_id, dataset_id) VALUES (?, ?)").run(userId, datasetId);
    res.json({ favorited: true });
  }
});

app.get("/api/datasets/:id/favorite", authenticateToken, (req: any, res) => {
  const existing = db.prepare("SELECT * FROM favorites WHERE user_id = ? AND dataset_id = ?").get(req.user.id, req.params.id);
  res.json({ favorited: !!existing });
});

app.get("/api/favorites", authenticateToken, (req: any, res) => {
  const favorites = db.prepare(`
    SELECT datasets.* FROM datasets 
    JOIN favorites ON datasets.id = favorites.dataset_id 
    WHERE favorites.user_id = ?
  `).all(req.user.id);
  res.json(favorites);
});

// Comments API
app.get("/api/datasets/:id/comments", (req, res) => {
  const comments = db.prepare(`
    SELECT comments.*, users.username, users.avatar_url 
    FROM comments 
    JOIN users ON comments.user_id = users.id 
    WHERE dataset_id = ? 
    ORDER BY created_at DESC
  `).all(req.params.id);
  res.json(comments);
});

app.post("/api/datasets/:id/comments", authenticateToken, (req: any, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ error: "Content is required" });

  db.prepare("INSERT INTO comments (user_id, dataset_id, content) VALUES (?, ?, ?)").run(req.user.id, req.params.id, content);
  res.json({ message: "Comment added" });
});

// AI Insights API
app.post("/api/datasets/:id/ai-insights", async (req, res) => {
  const datasetId = req.params.id;
  const dataset = db.prepare("SELECT * FROM datasets WHERE id = ?").get(datasetId) as any;

  if (!dataset) return res.status(404).json({ error: "Dataset not found" });

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
    const prompt = `Analyze this dataset metadata and provide 3 smart insights and 2 potential use cases for machine learning research:
    Name: ${dataset.name}
    Description: ${dataset.description}
    Task: ${dataset.task}
    Instances: ${dataset.instancesCount}
    Features: ${dataset.featuresCount}
    Area: ${dataset.area}
    
    Please return the result in a concise list format.`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    res.json({ insights: text });
  } catch (err: any) {
    console.error("AI Insight Error:", err);
    res.status(500).json({ error: "AI analysis failed. Please try again later." });
  }
});

app.patch("/api/admin/datasets/:id", authenticateToken, isAdmin, (req, res) => {
  const { status, visibility } = req.body;
  
  if (status) {
    db.prepare("UPDATE datasets SET status = ? WHERE id = ?").run(status, req.params.id);
  }
  
  if (visibility) {
    db.prepare("UPDATE datasets SET visibility = ? WHERE id = ?").run(visibility, req.params.id);
  }

  res.json({ message: "Dataset updated successfully" });
});

app.delete("/api/admin/datasets/:id", authenticateToken, isAdmin, (req, res) => {
  db.prepare("DELETE FROM datasets WHERE id = ?").run(req.params.id);
  res.json({ message: "Dataset deleted" });
});

// --- VITE MIDDLEWARE ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
