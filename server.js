const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 数据库配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '123456',
  database: 'pcuser',
  port: 3306
};

const pool = mysql.createPool(dbConfig);

pool.getConnection((err, connection) => {
  if (err) {
    console.error('数据库连接失败:', err);
    return;
  }
  console.log('数据库连接成功!');
  connection.release();
});

// API路由

// 获取所有产品
app.get('/api/products', (req, res) => {
  const query = 'SELECT * FROM products';
  
  pool.query(query, (error, results) => {
    if (error) {
      console.error('查询产品失败:', error);
      return res.status(500).json({ error: '获取产品数据失败' });
    }
    
    // 确保返回的数据格式符合前端期望
    const formattedProducts = results.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: parseFloat(product.price) || 0,
      image: product.image_url || product.image || '', // 支持image_url或image字段
      categoryId: product.category_id || 1
    }));
    
    res.json({ data: formattedProducts });
  });
});

// 根据ID获取单个产品
app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const query = 'SELECT * FROM products WHERE id = ?';
  
  pool.query(query, [id], (error, results) => {
    if (error) {
      console.error('查询产品失败:', error);
      return res.status(500).json({ error: '获取产品数据失败' });
    }
    
    if (results.length === 0) {
      return res.status(404).json({ error: '产品不存在' });
    }
    
    const product = results[0];
    res.json({
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: parseFloat(product.price) || 0,
      image: product.image_url || product.image || '',
      categoryId: product.category_id || 1
    });
  });
});

// 根据分类获取产品
app.get('/api/products/category/:categoryId', (req, res) => {
  const { categoryId } = req.params;
  const query = 'SELECT * FROM products WHERE category_id = ?';
  
  pool.query(query, [categoryId], (error, results) => {
    if (error) {
      console.error('查询产品失败:', error);
      return res.status(500).json({ error: '获取产品数据失败' });
    }
    
    const formattedProducts = results.map(product => ({
      id: product.id,
      name: product.name,
      description: product.description || '',
      price: parseFloat(product.price) || 0,
      image: product.image_url || product.image || '',
      categoryId: product.category_id || 1
    }));
    
    res.json({ data: formattedProducts });
  });
});

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: '服务器运行正常' });
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
  console.log(`API文档:`);
  console.log(`- 获取所有产品: GET http://localhost:${PORT}/api/products`);
  console.log(`- 获取单个产品: GET http://localhost:${PORT}/api/products/{id}`);
  console.log(`- 按分类获取: GET http://localhost:${PORT}/api/products/category/{categoryId}`);
});