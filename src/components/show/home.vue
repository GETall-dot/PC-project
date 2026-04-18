<template>
  <div id="home">
    <el-backtop target=".page-component__scroll .el-scrollbar__wrap"></el-backtop>
    
    <!-- 头部 -->
    <div class="header">
      <div class="logo">
        <div>
          <p v-if="isLoggedIn">欢迎</p>
          <p v-else>PC商城</p>
        </div>
        <div class="search-container">
          <el-input 
            placeholder="请输入搜索内容" 
            v-model="searchText" 
            class="search-input">
            <i slot="prefix" class="el-input__icon el-icon-search"></i>
          </el-input>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
        </div>
        <div>
          <a v-if="!isLoggedIn" href="#" @click="goToLogin">登录/注册</a>
          <el-button v-else type="text" @click="logout">退出登录</el-button>
        </div>
      </div>
    </div>
    
    <!-- 主要内容区域 -->
    <div class="main-content">
      <!-- 轮播图部分 -->
      <div class="carousel-container">
        <el-carousel :interval="3000" type="card" height="400px" indicator-position="outside">
          <el-carousel-item v-for="(imgItem, idx) in carouselImages" :key="idx">
            <img 
              :src="imgItem.src"
              :alt="imgItem.alt"        
              class="carousel-img"
              @load="onImageLoad"
              @error="onImageError"
            />
          </el-carousel-item>
        </el-carousel>
      </div>
      
      <!-- 商品卡片区域 -->
      <div class="products-container">
        <h2 class="products-title">热门商品</h2>
        <div class="products-grid">
          <div 
            v-for="product in products" 
            :key="product.id" 
            class="product-card"
          >
            <div class="product-image-wrapper">
              <img 
                :src="product.image" 
                :alt="product.name" 
                class="product-img"
                :class="{ 'loaded': product.imageLoaded }"
                @load="onProductImageLoad(product)"
                @error="(event) => onProductImageError(event, product)"
              />
            </div>
            <div class="product-info">
              <h3 class="product-name">{{ product.name }}</h3>
              <p class="product-description">{{ product.description }}</p>
              <div class="product-bottom">
                <span class="product-price">¥{{ product.price.toFixed(2) }}</span>
                <el-button 
                  type="primary" 
                  size="small" 
                  @click.stop="addToCart(product)"
                >
                  加入购物车
                </el-button>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 加载更多 -->
        <div v-if="loading" class="loading">加载中...</div>
      </div>
    </div>
    
    <!-- 底部导航 -->
    <div class="footer">
      <ul class="nav-list">
        <li><a href="#" @click.prevent="goToHome">首页</a></li>
        <li><a href="#" @click.prevent="goToCategory">分类</a></li>
        <li><a href="#" @click.prevent="goToCart">购物车</a></li>
        <li><a href="#" @click.prevent="goToUserCenter">我的</a></li>
      </ul>
    </div>
  </div>
</template>

<script>
export default {
  name: 'HomePage',
  data() {
    return {
      isLoggedIn: false,
      searchText: '',
      carouselImages: [
        {
          src: 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
          alt: '轮播图1'
        },
        {
          src: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
          alt: '轮播图2'
        },
        {
          src: 'https://images.unsplash.com/photo-1607083207167-2f8e8d2e9f2e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
          alt: '轮播图3'
        },
        {
          src: 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
          alt: '轮播图4'
        },
        {
          src: 'https://images.unsplash.com/photo-1606312619070-d48b4c652a52?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80',
          alt: '轮播图5'
        }
      ],
      products: [],
      loading: false
    };
  },
  async mounted() {
    this.checkLoginStatus();
    await this.fetchProducts();
  },
  methods: {
    async fetchProducts() {
      this.loading = true;
      try {
        const generatedProducts = this.generateMockProducts(50);
        this.products = generatedProducts.map(product => ({
          ...product,
          imageLoaded: false,
          isHovering: false,
          price: typeof product.price === 'string' ? parseFloat(product.price) : product.price
        }));
        
        console.log('生成的50个商品数据:', this.products);
      } catch (error) {
        console.error('获取产品数据失败:', error);
        this.$message.error('获取商品数据失败');
        this.products = [];
      } finally {
        this.loading = false;
      }
    },
  
    generateMockProducts(count) {
      const products = [];
      const baseImageUrl = 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';
      
      const categories = ['电子产品', '服装鞋帽', '家居生活', '美妆护肤', '食品生鲜', '运动户外', '图书音像', '玩具乐器'];
      const adjectives = ['精选', '优质', '时尚', '经典', '新款', '热卖', '爆款', '推荐', '特价', '限量'];
      const nouns = ['商品', '产品', '好物', '单品', '装备', '好礼', '套装', '组合'];
      
      for (let i = 1; i <= count; i++) {
        const category = categories[i % categories.length];
        const adj = adjectives[i % adjectives.length];
        const noun = nouns[i % nouns.length];
        const randomNum = Math.floor(Math.random() * 1000);
        
        products.push({
          id: i,
          name: `${adj}${noun}${randomNum}`,
          description: `这是一款${category}类的${adj}商品，品质保证，性价比高，深受用户喜爱。`,
          price: Math.floor(Math.random() * 500 + 50) + Math.random(),
          image: baseImageUrl,
          category: category,
          stock: Math.floor(Math.random() * 100) + 1
        });
      }
      
      return products;
    },
    checkLoginStatus() {
      const user = localStorage.getItem('user');
      this.isLoggedIn = !!user;
    },
    handleSearch() {
      if (this.searchText.trim()) {
        console.log('搜索:', this.searchText);
        // TODO: 实现搜索功能
      }
    },
    goToLogin() {
      this.$router.push('/login');
    },
    logout() {
      localStorage.removeItem('user');
      this.isLoggedIn = false;
      this.$router.push('/');
    },
    goToHome() {
      this.$router.push('/home');
    },
    goToCategory() {
      this.$router.push('/cart');
    },
    goToCart() {
      this.$router.push('/class');
    },
    goToUserCenter() {
      this.$router.push('/usercent');
    },
    onImageLoad() {
      // 轮播图加载完成处理
    },
    onImageError(event) {
      // 轮播图加载失败处理
      event.target.src = 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';
    },
    onProductImageLoad(product) {
      product.imageLoaded = true;
    },
    onProductImageError(event, product) {
      product.imageLoaded = true; // 即使加载失败也标记为已加载，避免一直显示加载状态
      // 可以设置一个默认图片，这里使用相同的图片URL
      const imgElement = event?.target;
      if (imgElement && imgElement.src !== 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80') {
        imgElement.src = 'https://images.unsplash.com/photo-1607082350899-7e105aa886ae?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80';
      }
    },
    addToCart(product) {
      console.log('添加到购物车:', product);
      this.$message.success(`已添加 ${product.name} 到购物车`);
      // TODO: 实现购物车功能
    }
  }
};
</script>

<style scoped>
/* 全局样式 */
#home {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background-color: #f8f9fa;
}

/* 头部样式 */
.header {
  background-color: rgb(237, 106, 40);
  width: 100%;
  height: 100px;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.logo {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  box-sizing: border-box;
}

.logo > div:first-child {
  display: flex;
  align-items: center;
  gap: 20px;
  color: white;
  font-size: 24px;
  font-weight: bold;
}

.search-container {
  display: flex;
  align-items: center;
  gap: 10px;
}

.search-input {
  width: 300px;
}

/* 主要内容区域 */
.main-content {
  margin-top: 100px;
  margin-bottom: 80px;
  flex: 1;
  padding: 0;
  background-color: #f8f9fa;
}

/* 轮播图样式 */
.carousel-container {
  padding: 30px 20px 40px 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  margin-bottom: 10px;
  border-radius: 0;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.carousel-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  border-radius: 12px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.15);
}

/* 商品区域样式 */
.products-container {
  padding: 30px 20px 50px 20px;
  max-width: 1200px;
  margin: 0 auto;
  background-color: #f8f9fa;
}

.products-title {
  text-align: center;
  font-size: 32px;
  color: #2c3e50;
  margin-bottom: 40px;
  font-weight: bold;
  padding: 25px 0;
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  position: relative;
}

.products-title::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 80px;
  height: 4px;
  background: linear-gradient(90deg, #ff6b00, #ff8c00);
  border-radius: 2px;
}

/* 商品网格 - 每行4列 */
.products-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 25px;
  margin-bottom: 40px;
}

/* 商品卡片样式 */
.product-card {
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  border: 1px solid #e9ecef;
  position: relative;
  will-change: transform, box-shadow;
  transform: translateZ(0);
  backface-visibility: hidden;
  -webkit-font-smoothing: antialiased;
}

.product-card:hover {
  transform: translateY(-8px) translateZ(0);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.15);
  border-color: #ff6b00;
}

/* 商品图片容器 */
.product-image-wrapper {
  width: 100%;
  height: 220px;
  overflow: hidden;
  position: relative;
  background-color: #f8f9fa;
}

.product-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  opacity: 0;
  transform: scale(0.98);
}

.product-img.loaded {
  opacity: 1;
  transform: scale(1);
}

.product-card:hover .product-img {
  transform: scale(1.08);
}

/* 商品信息 */
.product-info {
  padding: 20px;
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
}

.product-name {
  font-size: 16px;
  font-weight: 600;
  color: #2c3e50;
  margin-bottom: 10px;
  line-height: 1.4;
  min-height: 44px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  transition: color 0.3s;
}

.product-card:hover .product-name {
  color: #ff6b00;
}

.product-description {
  font-size: 14px;
  color: #6c757d;
  margin-bottom: 20px;
  line-height: 1.5;
  min-height: 42px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  flex: 1;
}

/* 商品底部 */
.product-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 15px;
  padding-top: 15px;
  border-top: 1px solid #e9ecef;
}

.product-price {
  font-size: 20px;
  font-weight: bold;
  color: #ff6b00;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* 加载中样式 */
.loading {
  text-align: center;
  padding: 40px;
  color: #6c757d;
  font-size: 16px;
  background: white;
  border-radius: 12px;
  margin-top: 30px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border: 1px solid #e9ecef;
}

/* 底部导航样式 */
.footer {
  background: linear-gradient(135deg, #309c81 0%, #257a65 100%);
  width: 100%;
  height: 80px;
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 1000;
  box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.1);
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.nav-list {
  list-style-type: none;
  padding: 0;
  margin: 0;
  display: flex;
  justify-content: space-around;
  align-items: center;
  height: 100%;
}

.nav-list li {
  text-align: center;
  flex: 1;
}

.nav-list li a {
  color: white;
  text-decoration: none;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 10px 0;
  transition: all 0.3s;
  position: relative;
}

.nav-list li a:hover {
  background-color: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.nav-list li a::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 3px;
  background-color: white;
  transition: width 0.3s;
}

.nav-list li a:hover::after {
  width: 60%;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .products-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
  }
}

@media (max-width: 992px) {
  .carousel-container {
    padding: 20px 15px 30px 15px;
  }
  
  .products-container {
    padding: 20px 15px 40px 15px;
  }
  
  .products-grid {
    grid-template-columns: repeat(3, 1fr);
    gap: 18px;
  }
}

@media (max-width: 768px) {
  .header {
    height: 80px;
  }
  
  .main-content {
    margin-top: 80px;
  }
  
  .logo > div:first-child {
    font-size: 20px;
  }
  
  .search-input {
    width: 200px;
  }
  
  .carousel-container {
    padding: 15px 10px 25px 10px;
  }
  
  .el-carousel {
    height: 300px !important;
  }
  
  .products-container {
    padding: 20px 10px 30px 10px;
  }
  
  .products-title {
    font-size: 28px;
    margin-bottom: 30px;
    padding: 20px 0;
  }
  
  .products-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }
  
  .product-image-wrapper {
    height: 180px;
  }
  
  .footer {
    height: 70px;
  }
}

@media (max-width: 576px) {
  .products-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .products-title {
    font-size: 24px;
    margin-bottom: 25px;
  }
  
  .product-image-wrapper {
    height: 160px;
  }
  
  .footer {
    height: 60px;
  }
  
  .nav-list li a {
    font-size: 12px;
  }
}
</style>