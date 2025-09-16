const express = require("express");
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const mysql = require('mysql2');
const { v4: uuidv4 } = require('uuid');
const methodoverride = require('method-override');
const ejs = require('ejs');

const app = express();
const PORT =process.env.PORT || 3000;

// Middleware
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodoverride('_method'));

// View Engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// const express = require("express");
const lunr = require("lunr");

// const app = express();
app.use(express.json());
// Multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/uploads');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

// MySQL connection
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Skill@123',
  database: 'user',
});

app.get('/home', (req, res) => {
  const q = `SELECT * FROM student`;
  connection.query(q, (err, result) => {
    if (err) {
      console.log('Database error:', err);
      return res.status(500).send('Database error');
    }
    res.render('home', { data: result });
  });
});



const allowedUser = {
  username: 'robin',
  password: 'robin981120'  // Normally you'd hash this in real apps
};

// Render form
// Show login form
app.get('/login', (req, res) => {
  res.render('delete');
});



// Store session in memory (not for production)
let isLoggedIn = false;

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (
    username === allowedUser.username &&
    password === allowedUser.password
  ) {
    isLoggedIn = true;
    res.redirect('/protected');
  } else {
    res.send('Unauthorized: Invalid username or password');
  }
  

});


app.get('/protected', (req, res) => {
  if (isLoggedIn) {
    // res.send('Welcome! You are authorized to view this page.');
    res.render('data')
  } else {
    res.status(403).send('Access Denied');
  }
});

// app.get('/login', (req, res) => {
//   res.render('data');
// });

// Handle form submission
app.post('/data', upload.single('image'), (req, res) => {
  const id = uuidv4();
  const { heading, text, city, age, phone, whatsapp } = req.body;
  const image_path = req.file ? `/uploads/${req.file.filename}` : null;

  const q = `INSERT INTO student (id, image, heading, text, city, age, phone, whatsapp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
  connection.query(q, [id, image_path, heading, text, city, age, phone, whatsapp], (err, result) => {
    if (err) {
      console.error('Insert error:', err);
      return res.status(500).send('Insert error');
    }
    res.redirect(`/home`);
  });
});

app.get('/home/:id', (req, res) => {
  const { id } = req.params;
  res.send(`
    <h2>Confirm Deletion</h2>
    <form method="POST" action="/home/${id}">
      <input type="password" name="password" placeholder="Enter admin password" required />
      <button type="submit">Confirm Delete</button>
    </form>

    <script>
    input.text.value='',
    </script>
  `);
});


const ADMIN_PASSWORD = 'robin981120'; // इसे सुरक्षित तरीके से env में रखें

app.post('/home/:id', (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (password !== ADMIN_PASSWORD) {
    return res.status(403).send('Access denied: Incorrect password');
  }

  const q = `DELETE FROM student WHERE id = ?`;

  connection.query(q, [id], (err, result) => {
    if (err) {
      console.error('Delete error:', err);
      return res.status(500).send('Internal Server Error');
    }
    res.redirect('/home');
  });
});

app.get('/home/:id/show', (req, res) => {
  const { id } = req.params;
  const q = `SELECT * FROM student WHERE id = ?`;

  connection.query(q, [id], (err, result) => {
    if (err) {
      console.error('Query error:', err);
      return res.status(500).send('Internal Server Error');
    }

    if (result.length === 0) {
      return res.status(404).send('Student not found');
    }

    res.render('select', { element: result[0] });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});
