<template>
  <div id="app">
    <div class="app-container">
      <!-- 头部 + 购物车跳转 -->
      <div class="shop-header">
        <div>
            <el-button type="primary" @click="goToHome">返回首页</el-button>
          </div>
        <div class="cart-nav" @click="goToCart">
          <div class="cart-icon">
            <i class="fas fa-shopping-cart"></i>
            <span class="badge-count" v-if="cartTotalCount > 0">{{ cartTotalCount }}</span>
          </div>
          <div class="cart-price-preview">
            ¥{{ cartTotalPrice.toFixed(2) }}
          </div>
          <i class="fas fa-chevron-right" style="font-size: 12px;"></i>
        </div>
      </div>

      <!-- 多级分类区域 -->
      <div class="category-layout">
        <!-- 一级专区侧边栏 -->
        <div class="sidebar-cats">
          <h3><i class="fas fa-bars"></i> 全部分类</h3>
          <ul class="cat-list">
            <li v-for="zone in zones" :key="zone.id"
                class="cat-item"
                :class="{ active: currentZoneId === zone.id }"
                @click="selectZone(zone.id)">
              <i :class="zone.icon"></i> {{ zone.name }}
            </li>
          </ul>
        </div>

        <!-- 右侧商品展示区，包含二级分类标签和商品网格 -->
        <div class="products-area">
          <!-- 二级分类标签（仅当前专区有子分类时显示） -->
          <div class="subcategory-tabs" v-if="currentSubcategories.length > 0">
            <span class="sub-tab"
                  v-for="sub in currentSubcategories"
                  :key="sub.id"
                  :class="{ active: currentSubId === sub.id }"
                  @click="selectSubCategory(sub.id)">
              <i :class="sub.icon"></i> {{ sub.name }}
            </span>
          </div>

          <div class="products-header">
            <span class="current-cat-title">
              <i class="fas fa-tag"></i> 
              {{ currentZoneName }} 
              <template v-if="currentSubName"> / {{ currentSubName }}</template>
            </span>
            <span style="color:#5b6e8c;"><i class="fas fa-box"></i> {{ filteredProducts.length }} 件商品</span>
          </div>

          <div class="product-grid">
            <div class="product-card" v-for="product in filteredProducts" :key="product.id">
              <div class="product-img">
                <i :class="product.iconClass" style="font-size: 64px;"></i>
              </div>
              <div class="product-info">
                <div class="product-name">{{ product.name }}</div>
                <div class="product-price">¥{{ product.price.toFixed(2) }}</div>
                <button class="btn-add" @click="addToCart(product)">
                  <i class="fas fa-cart-plus"></i> 加入购物车
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    <transition name="fade">
      <div class="toast-msg" v-if="toastVisible">{{ toastMessage }}</div>
    </transition>
  </div>
</template>

<script>
export default {
  name: 'MultiLevelCategoryShop',
  data() {
    return {
      // 一级专区定义（八大专区）
      zones: [
        { id: 'zone_food', name: '外卖专区', icon: 'fas fa-utensils' },
        { id: 'zone_adult', name: '成人专区', icon: 'fas fa-user-tie' },
        { id: 'zone_student', name: '学生专区', icon: 'fas fa-graduation-cap' },
        { id: 'zone_digital', name: '数码专区', icon: 'fas fa-microchip' },
        { id: 'zone_baby', name: '母婴专区', icon: 'fas fa-baby-carriage' },
        { id: 'zone_elder', name: '老年人专区', icon: 'fas fa-walking-cane' },
        { id: 'zone_component', name: '元器件专区', icon: 'fas fa-microchip' },
        { id: 'zone_life', name: '生活专区', icon: 'fas fa-leaf' }
      ],
      // 二级分类映射 (zoneId -> subcategories)
      subcategoriesMap: {
        zone_adult: [
          { id: 'adult_life', name: '生活用品', icon: 'fas fa-toilet-paper' },
          { id: 'adult_luxury', name: '奢侈用品', icon: 'fas fa-gem' },
          { id: 'adult_clothing', name: '服装设饰', icon: 'fas fa-tshirt' },
          { id: 'adult_decoration', name: '装潢用品', icon: 'fas fa-home' }
        ],
        zone_student: [
          { id: 'student_study', name: '学习用品', icon: 'fas fa-book' },
          { id: 'student_life', name: '生活用品', icon: 'fas fa-tshirt' },
          { id: 'student_campus', name: '校园特供', icon: 'fas fa-university' },
          { id: 'student_digital', name: '校园数码', icon: 'fas fa-laptop' }
        ],
        zone_digital: [
          { id: 'digital_phone', name: '智能手机', icon: 'fas fa-mobile-alt' },
          { id: 'digital_computer', name: '电脑平板', icon: 'fas fa-laptop' },
          { id: 'digital_audio', name: '音频设备', icon: 'fas fa-headphones' },
          { id: 'digital_wear', name: '智能穿戴', icon: 'fas fa-clock' }
        ],
        zone_baby: [
          { id: 'baby_food', name: '婴儿食品', icon: 'fas fa-baby-bottle' },
          { id: 'baby_toys', name: '益智玩具', icon: 'fas fa-puzzle-piece' },
          { id: 'baby_clothing', name: '婴童装', icon: 'fas fa-baby' },
          { id: 'baby_care', name: '护理用品', icon: 'fas fa-hand-holding-heart' }
        ],
        zone_elder: [
          { id: 'elder_health', name: '健康器械', icon: 'fas fa-stethoscope' },
          { id: 'elder_daily', name: '便利生活', icon: 'fas fa-wheelchair' },
          { id: 'elder_food', name: '营养品', icon: 'fas fa-apple-alt' },
          { id: 'elder_leisure', name: '休闲娱乐', icon: 'fas fa-chess' }
        ],
        zone_component: [
          { id: 'comp_ic', name: '集成电路', icon: 'fas fa-microchip' },
          { id: 'comp_passive', name: '被动元件', icon: 'fas fa-charging-station' },
          { id: 'comp_module', name: '功能模块', icon: 'fas fa-plug' },
          { id: 'comp_tool', name: '焊接工具', icon: 'fas fa-tools' }
        ],
        zone_life: [
          { id: 'life_kitchen', name: '厨房用具', icon: 'fas fa-blender' },
          { id: 'life_clean', name: '清洁用品', icon: 'fas fa-broom' },
          { id: 'life_storage', name: '收纳整理', icon: 'fas fa-boxes' },
          { id: 'life_pet', name: '宠物用品', icon: 'fas fa-paw' }
        ]
      },
      // 商品数据 (每个商品绑定一级zoneId和二级subId)
      allProducts: [
        // 成人专区 - 生活用品
        { id: 1001, name: '进口乳胶枕', price: 299, zoneId: 'zone_adult', subId: 'adult_life', iconClass: 'fas fa-bed' },
        { id: 1002, name: '电动牙刷套装', price: 399, zoneId: 'zone_adult', subId: 'adult_life', iconClass: 'fas fa-tooth' },
        // 成人专区 - 奢侈用品
        { id: 1003, name: '轻奢皮带', price: 1899, zoneId: 'zone_adult', subId: 'adult_luxury', iconClass: 'fas fa-gem' },
        { id: 1004, name: '瑞士手表', price: 12999, zoneId: 'zone_adult', subId: 'adult_luxury', iconClass: 'fas fa-clock' },
        // 成人专区 - 服装设饰
        { id: 1005, name: '男士机能风衣', price: 899, zoneId: 'zone_adult', subId: 'adult_clothing', iconClass: 'fas fa-tshirt' },
        { id: 1006, name: '女士高定连衣裙', price: 1299, zoneId: 'zone_adult', subId: 'adult_clothing', iconClass: 'fas fa-female' },
        // 成人专区 - 装潢用品
        { id: 1007, name: '极简落地灯', price: 459, zoneId: 'zone_adult', subId: 'adult_decoration', iconClass: 'fas fa-lightbulb' },
        { id: 1008, name: '现代抽象挂画', price: 680, zoneId: 'zone_adult', subId: 'adult_decoration', iconClass: 'fas fa-palette' },
        
        // 学生专区 - 学习用品
        { id: 2001, name: '智能错题打印机', price: 249, zoneId: 'zone_student', subId: 'student_study', iconClass: 'fas fa-print' },
        { id: 2002, name: '人体工学椅', price: 899, zoneId: 'zone_student', subId: 'student_study', iconClass: 'fas fa-chair' },
        // 学生专区 - 生活用品
        { id: 2003, name: '宿舍床头挂篮', price: 39, zoneId: 'zone_student', subId: 'student_life', iconClass: 'fas fa-box-open' },
        { id: 2004, name: '大容量保温壶', price: 79, zoneId: 'zone_student', subId: 'student_life', iconClass: 'fas fa-thermos-half' },
        // 学生专区 - 校园特供
        { id: 2005, name: '四六级耳机', price: 89, zoneId: 'zone_student', subId: 'student_campus', iconClass: 'fas fa-headphones' },
        { id: 2006, name: '实验报告本套装', price: 28, zoneId: 'zone_student', subId: 'student_campus', iconClass: 'fas fa-book' },
        // 学生专区 - 校园数码
        { id: 2007, name: '高性价比笔记本', price: 4999, zoneId: 'zone_student', subId: 'student_digital', iconClass: 'fas fa-laptop' },
        { id: 2008, name: '降噪TWS耳机', price: 299, zoneId: 'zone_student', subId: 'student_digital', iconClass: 'fas fa-bluetooth' },
        
        // 外卖专区 (无二级)
        { id: 3001, name: '招牌牛肉饭套餐', price: 42, zoneId: 'zone_food', subId: null, iconClass: 'fas fa-hamburger' },
        { id: 3002, name: '豪华寿司拼盘', price: 88, zoneId: 'zone_food', subId: null, iconClass: 'fas fa-fish' },
        { id: 3003, name: '水果捞桶', price: 35, zoneId: 'zone_food', subId: null, iconClass: 'fas fa-apple-alt' },
        
        // 数码专区 - 智能手机
        { id: 4001, name: 'XPhone 16 Pro', price: 8999, zoneId: 'zone_digital', subId: 'digital_phone', iconClass: 'fas fa-mobile-alt' },
        { id: 4002, name: '星耀S24', price: 6599, zoneId: 'zone_digital', subId: 'digital_phone', iconClass: 'fab fa-android' },
        // 数码专区 - 电脑平板
        { id: 4003, name: '超极本Air', price: 7999, zoneId: 'zone_digital', subId: 'digital_computer', iconClass: 'fas fa-laptop' },
        { id: 4004, name: '绘画平板', price: 3999, zoneId: 'zone_digital', subId: 'digital_computer', iconClass: 'fas fa-tablet-alt' },
        // 数码专区 - 音频设备
        { id: 4005, name: '头戴降噪耳机X5', price: 1899, zoneId: 'zone_digital', subId: 'digital_audio', iconClass: 'fas fa-headphones' },
        // 数码专区 - 智能穿戴
        { id: 4006, name: '智能运动手表', price: 1199, zoneId: 'zone_digital', subId: 'digital_wear', iconClass: 'fas fa-clock' },
        
        // 母婴专区
        { id: 5001, name: '有机婴儿米粉', price: 88, zoneId: 'zone_baby', subId: 'baby_food', iconClass: 'fas fa-baby-carriage' },
        { id: 5002, name: '早教益智积木', price: 159, zoneId: 'zone_baby', subId: 'baby_toys', iconClass: 'fas fa-puzzle-piece' },
        
        // 老年人专区
        { id: 6001, name: '助听器智能版', price: 1299, zoneId: 'zone_elder', subId: 'elder_health', iconClass: 'fas fa-ear-deaf' },
        { id: 6002, name: '防滑洗澡椅', price: 349, zoneId: 'zone_elder', subId: 'elder_daily', iconClass: 'fas fa-chair' },
        
        // 元器件专区
        { id: 7001, name: 'ESP32开发板', price: 68, zoneId: 'zone_component', subId: 'comp_module', iconClass: 'fas fa-microchip' },
        { id: 7002, name: '精密电阻包', price: 29, zoneId: 'zone_component', subId: 'comp_passive', iconClass: 'fas fa-charging-station' },
        
        // 生活专区
        { id: 8001, name: '麦饭石不粘锅', price: 199, zoneId: 'zone_life', subId: 'life_kitchen', iconClass: 'fas fa-blender' },
        { id: 8002, name: '智能扫地机器人', price: 2499, zoneId: 'zone_life', subId: 'life_clean', iconClass: 'fas fa-robot' }
      ],
      currentZoneId: 'zone_food',   // 当前选中的一级专区
      currentSubId: null,            // 当前选中的二级分类ID (null表示全部)
      cartItems: [],
      toastVisible: false,
      toastMessage: '',
      toastTimer: null
    };
  },
  computed: {
    // 当前专区的二级分类列表
    currentSubcategories() {
      return this.subcategoriesMap[this.currentZoneId] || [];
    },
    // 当前专区名称
    currentZoneName() {
      const zone = this.zones.find(z => z.id === this.currentZoneId);
      return zone ? zone.name : '商品';
    },
    // 当前二级分类名称
    currentSubName() {
      if (!this.currentSubId) return '';
      const sub = this.currentSubcategories.find(s => s.id === this.currentSubId);
      return sub ? sub.name : '';
    },
    // 过滤后的商品列表
    filteredProducts() {
      let products = this.allProducts.filter(p => p.zoneId === this.currentZoneId);
      if (this.currentSubId) {
        products = products.filter(p => p.subId === this.currentSubId);
      }
      return products;
    },
    cartTotalCount() {
      return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    },
    cartTotalPrice() {
      return this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    }
  },
  mounted() 
  {
    this.loadCart();
    window.addEventListener('storage', this.handleStorageChange);
  },
  beforeDestroy() {
    window.removeEventListener('storage', this.handleStorageChange);
  },
  methods: {
    goToHome() {
      this.$router.push('/');
    },
    loadCart() {
      const saved = localStorage.getItem('CART_STORAGE_KEY');
      if (saved) {
        try {
          this.cartItems = JSON.parse(saved);
        } catch(e) { console.warn(e); }
      }
    },
    saveCart() {
      localStorage.setItem('CART_STORAGE_KEY', JSON.stringify(this.cartItems));
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'CART_STORAGE_KEY',
        newValue: JSON.stringify(this.cartItems)
      }));
    },
    handleStorageChange(e) {
      if (e.key === 'CART_STORAGE_KEY' && e.newValue) {
        try {
          this.cartItems = JSON.parse(e.newValue);
        } catch(e) { console.warn(e); }
      }
    },
    selectZone(zoneId) {
      this.currentZoneId = zoneId;
      // 切换专区时重置二级分类选中为null（显示全部）
      this.currentSubId = null;
      this.showToast(`切换到「${this.currentZoneName}」`, 1000);
    },
    selectSubCategory(subId) {
      this.currentSubId = subId;
      const subName = this.currentSubcategories.find(s => s.id === subId)?.name || '';
      this.showToast(`筛选：${subName}`, 800);
    },
    addToCart(product) {
      const existing = this.cartItems.find(item => item.id === product.id);
      if (existing) {
        existing.quantity += 1;
        this.showToast(`「${product.name}」数量+1`, 1000);
      } else {
        this.cartItems.push({
          id: product.id,
          name: product.name,
          price: product.price,
          quantity: 1
        });
        this.showToast(`「${product.name}」已加入购物车`, 1200);
      }
      this.saveCart();
    },
    goToCart() {
      this.$router.push('/cart');
    },
    showToast(msg, duration = 1500) {
      if (this.toastTimer) clearTimeout(this.toastTimer);
      this.toastMessage = msg;
      this.toastVisible = true;
      this.toastTimer = setTimeout(() => {
        this.toastVisible = false;
      }, duration);
    }
  },
  watch: {
    cartItems: {
      deep: true,
      handler() {
        this.saveCart();
      }
    }
  }
};
</script>

<style scoped>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
body {
  font-family: 'Segoe UI', 'Poppins', system-ui, -apple-system, sans-serif;
  background-color: #f5f7fc;
  padding: 30px 40px;
  color: #0f172a;
}
.app-container {
  max-width: 1400px;
  margin: 0 auto;
}
/* 头部导航 */
.shop-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  border-bottom: 2px solid #e9edf2;
  padding-bottom: 16px;
  flex-wrap: wrap;
}
.logo h1 {
  font-size: 28px;
  font-weight: 800;
  background: linear-gradient(135deg, #1e40af, #0891b2);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.logo span {
  font-size: 13px;
  color: #5b6e8c;
  display: block;
}
.cart-nav {
  display: flex;
  align-items: center;
  gap: 20px;
  background: white;
  padding: 8px 20px;
  border-radius: 60px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
  cursor: pointer;
  transition: all 0.2s;
  text-decoration: none;
  color: #1e293b;
}
.cart-nav:hover {
  background: #f1f5f9;
  transform: scale(0.98);
}
.cart-icon {
  font-size: 26px;
  position: relative;
}
.badge-count {
  position: absolute;
  top: -8px;
  right: -12px;
  background: #ef4444;
  color: white;
  font-size: 11px;
  font-weight: bold;
  padding: 2px 6px;
  border-radius: 30px;
  min-width: 18px;
  text-align: center;
}
.cart-price-preview {
  font-weight: 700;
  color: #0f172a;
}
/* 分类+商品双栏布局 */
.category-layout {
  display: flex;
  gap: 32px;
  background: white;
  border-radius: 32px;
  box-shadow: 0 12px 30px rgba(0,0,0,0.05);
  padding: 24px 28px;
  margin-bottom: 20px;
}
.sidebar-cats {
  flex: 0 0 260px;
  border-right: 1px solid #eef2f8;
  padding-right: 20px;
}
.sidebar-cats h3 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
  letter-spacing: 1px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.cat-list {
  list-style: none;
}
.cat-item {
  padding: 12px 16px;
  margin-bottom: 6px;
  border-radius: 16px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 12px;
  color: #334155;
}
.cat-item i {
  width: 24px;
  font-size: 1.1rem;
}
.cat-item:hover {
  background-color: #f1f5f9;
}
.cat-item.active {
  background: linear-gradient(95deg, #eef2ff, #ffffff);
  color: #2563eb;
  font-weight: 600;
  border-left: 3px solid #3b82f6;
}
.products-area {
  flex: 1;
}
.subcategory-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #edf2f7;
}
.sub-tab {
  background: #f8fafc;
  padding: 6px 18px;
  border-radius: 40px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  color: #334155;
}
.sub-tab i {
  margin-right: 6px;
}
.sub-tab:hover {
  background: #eef2ff;
  color: #2563eb;
}
.sub-tab.active {
  background: #3b82f6;
  color: white;
}
.products-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 24px;
  flex-wrap: wrap;
}
.current-cat-title {
  font-size: 22px;
  font-weight: 700;
  background: #f8fafc;
  padding: 6px 18px;
  border-radius: 40px;
}
.product-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 24px;
}
.product-card {
  background: #ffffff;
  border-radius: 24px;
  overflow: hidden;
  transition: transform 0.2s, box-shadow 0.2s;
  border: 1px solid #edf2f7;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
}
.product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 25px -12px rgba(0,0,0,0.1);
  border-color: #cbd5e1;
}
.product-img {
  height: 170px;
  background: #f8fafc;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 58px;
  color: #475569;
}
.product-info {
  padding: 16px 14px 20px;
}
.product-name {
  font-weight: 700;
  font-size: 1rem;
  margin-bottom: 6px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.product-price {
  color: #e11d48;
  font-weight: 800;
  font-size: 1.25rem;
  margin: 10px 0;
}
.btn-add {
  width: 100%;
  background: #3b82f6;
  border: none;
  padding: 10px 0;
  border-radius: 40px;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.btn-add:hover {
  background: #1e40af;
}
.toast-msg {
  position: fixed;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  background: #1e293b;
  color: white;
  padding: 10px 26px;
  border-radius: 60px;
  font-size: 14px;
  z-index: 1100;
  pointer-events: none;
  box-shadow: 0 8px 18px rgba(0,0,0,0.2);
}
@media (max-width: 880px) {
  body { padding: 20px; }
  .category-layout { flex-direction: column; }
  .sidebar-cats { border-right: none; border-bottom: 1px solid #eef2f8; padding-bottom: 16px; }
  .cat-list { display: flex; flex-wrap: wrap; gap: 8px; }
  .cat-item { background: #f8fafc; }
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter, .fade-leave-to { opacity: 0; }
</style>