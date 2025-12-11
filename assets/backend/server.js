require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = process.env.PORT || 3298;

// 📂 สร้างโฟลเดอร์ uploads ถ้าไม่มี
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// 📸 ตั้งค่า multer เก็บไฟล์
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + ext);
  },
});
const upload = multer({ storage });

app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true })); // รองรับ form-data
app.use('/uploads', express.static(uploadDir));

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+07:00',
});

// 🔌 ทดสอบการเชื่อมต่อ MySQL
(async function testMySQL() {
  try {
    const conn = await pool.getConnection();
    console.log('✅ Connected to MySQL:', process.env.DB_NAME);
    conn.release();
  } catch (err) {
    console.error('❌ MySQL Failed:', err.message);
    process.exit(1);
  }
})();

// 📦 ดึงสินค้าทั้งหมด
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM inventory ORDER BY id DESC');
    const products = rows.map(p => ({
      ...p,
      image: p.image ? `${req.protocol}://${req.get('host')}/uploads/${p.image}` : ''
    }));
    res.json(products);
  } catch (err) {
    console.error('❌ Products Error:', err.message);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// ➕ เพิ่มสินค้าใหม่พร้อมอัปโหลดรูป
app.post('/api/products', upload.single('image'), async (req, res) => {
  try {
    console.log('✅ req.body:', req.body);
    console.log('✅ req.file:', req.file);

    const { id, name, color, price, stock } = req.body;
    let imageFile = req.file ? req.file.filename : '';

    if (!id) return res.status(400).json({ error: 'ID is required' });
    if (!name?.trim()) return res.status(400).json({ error: 'Name is required' });

    const parsedId = Number(id);
    const parsedPrice = Number(price);
    const parsedStock = stock !== undefined && stock !== null && stock !== '' ? Number(stock) : 0;

    if (isNaN(parsedId) || parsedId <= 0) return res.status(400).json({ error: 'Invalid ID value' });
    if (isNaN(parsedPrice) || parsedPrice <= 0) return res.status(400).json({ error: 'Invalid price value' });
    if (isNaN(parsedStock) || parsedStock < 0) return res.status(400).json({ error: 'Invalid stock value' });

    const [result] = await pool.query(
      `INSERT INTO inventory (id, name, color, price, stock, image)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [parsedId, name.trim(), color?.trim() || '', parsedPrice, parsedStock, imageFile]
    );

    res.status(201).json({
      success: true,
      productId: parsedId,
      image: imageFile ? `${req.protocol}://${req.get('host')}/uploads/${imageFile}` : ''
    });
  } catch (err) {
    console.error('❌ Create Product Error:', err);
    res.status(500).json({ error: err.message || 'Failed to create product' });
  }
});
// ✏️ แก้ไขสินค้า (รองรับอัปโหลดรูปใหม่)
// ✏️ แก้ไขสินค้า (รองรับอัปโหลดรูปใหม่)
app.put('/api/products/:id', upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, color, price, stock } = req.body;
    let imageFile = req.file ? req.file.filename : null;

    // ตรวจสอบว่าสินค้ามีอยู่จริง
    const [rows] = await pool.query("SELECT * FROM inventory WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const product = rows[0];

    // ถ้ามีรูปใหม่ → ลบไฟล์เก่า
    if (imageFile && product.image) {
      const oldPath = path.join(uploadDir, product.image);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // ถ้าไม่มีรูปใหม่ → ใช้รูปเดิม
    const finalImage = imageFile || product.image;

    // อัปเดต DB (ตัด lastUpdate=NOW() ออก)
    await pool.query(
      `UPDATE inventory 
       SET name=?, color=?, price=?, stock=?, image=? 
       WHERE id=?`,
      [
        name?.trim() || product.name,
        color?.trim() || product.color,
        Number(price) || product.price,
        Number(stock) || product.stock,
        finalImage,
        id
      ]
    );

    res.json({
      success: true,
      message: "Product updated successfully",
      image: finalImage ? `${req.protocol}://${req.get('host')}/uploads/${finalImage}` : ''
    });
  } catch (err) {
    console.error("❌ Update Product Error:", err);
    res.status(500).json({ error: err.message || "Failed to update product" });
  }
});

// 🗑️ ลบสินค้า
app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    console.log("📌 DELETE API ถูกเรียก id:", id); // ✅ debug

    const [rows] = await pool.query("SELECT * FROM inventory WHERE id = ?", [id]);
    console.log("📌 เจอใน DB:", rows);

    if (rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    await pool.query("DELETE FROM inventory WHERE id = ?", [id]);
    console.log("✅ ลบสำเร็จ:", id);

    res.json({ success: true, message: "Product deleted successfully" });
  } catch (err) {
    console.error("❌ Delete Product Error:", err);
    res.status(500).json({ error: err.message || "Failed to delete product" });
  }
});




app.listen(port, '0.0.0.0', () => {
  console.log(`🚀 API running on port ${port}`);
});
