const express = require('express');
const app = express();
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const path = require('path');
const cors = require('cors');
const multer = require('multer');

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(cors());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: false }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const DB = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'ecommerce_db'
});

DB.connect((err) => {
    if (err) throw err;
    console.log('Database Connected'); 
});

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, 'uploads'));
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage });

app.get('/', (req, res) => {
    let query = `SELECT * FROM products ORDER BY created_at DESC`;
    DB.query(query, (err, result) => {
        if (err) throw err;
        res.render('index', { products: result });
    });
});

app.get('/admin/add-product', (req, res) => {
    res.render('add-product');
});

app.post('/admin/save-product', upload.array('productImage', 3), (req, res) => {

    const images = req.files.map(file => file.filename);
    const imageString = images.join(',');

    let query = `INSERT INTO products (product_name, description, price, stock, category, image)
    VALUES('${req.body.name}', '${req.body.description}', '${req.body.price}', '${req.body.stock}', '${req.body.category}', '${imageString}')`;

    DB.query(query, (err, result) => {
        if (err) throw err;
        res.redirect('/admin/products');
    });
});

app.get('/admin/products', (req, res) => {
    let query = `SELECT * FROM products`;
    DB.query(query, (err, result) => {
        if (err) throw err;
        res.render('admin', { data: result });
    });
});

/* Edit and Update Product can be added */ 

app.get('/admin/delete/:id', (req, res) => {
    let id = req.params.id;
    let query = `DELETE FROM products WHERE product_id=${id}`;
    DB.query(query, (err, result) => {
        if (err) throw err;
        res.redirect('/admin/products');
    });
});

app.get('/product/:id', (req, res) => {
    let id = req.params.id;
    let query = `SELECT * FROM products WHERE product_id=${id}`;
    DB.query(query, (err, result) => {
        if (err) throw err;
        res.render('product-detail', { product: result[0] });
    });
});

app.get('/add-to-cart/:id', (req, res) => {
    let productID = req.params.id;
    let quantity = req.query.qty || 1;

    res.redirect(`/?added=${productID}`);
});

app.get('/checkout', (req, res) => {
    res.render('checkout');
})


app.listen(8000, () => {
    console.log('Server is running on 8000');
})