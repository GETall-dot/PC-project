<template>
  <div id="app">
    <div class="cart-container">
        <div class="cart-header-bar">
             <div>
            <el-button type="primary" @click="goToHome">返回首页</el-button>
          </div>
            <div class="cart-title">
                <i class="fas fa-shopping-bag"></i> 购物车
            </div>
            <div style="width: 80px;"></div> <!-- 占位对称 -->
        </div>

        <div class="cart-panel">
            <div class="cart-header-actions">
                <span><i class="fas fa-boxes"></i> 商品清单 ({{ cartTotalCount }}件)</span>
                <button class="clear-btn" @click="clearCart" v-if="cartItems.length"><i class="fas fa-trash-alt"></i> 清空购物车</button>
            </div>

            <div class="cart-items-list" v-if="cartItems.length">
                <div class="cart-item" v-for="item in cartItems" :key="item.id">
                    <div class="item-info">
                        <div class="item-name">{{ item.name }}</div>
                        <div class="item-price">单价: ¥{{ item.price.toFixed(2) }}</div>
                    </div>
                    <div class="item-quantity">
                        <button class="qty-btn" @click="updateQuantity(item, -1)">−</button>
                        <span style="min-width: 32px; text-align: center;">{{ item.quantity }}</span>
                        <button class="qty-btn" @click="updateQuantity(item, 1)">+</button>
                    </div>
                    <div class="item-total">
                        ¥{{ (item.price * item.quantity).toFixed(2) }}
                    </div>
                    <div class="remove-icon" @click="removeItem(item.id)">
                        <i class="fas fa-trash-can"></i>
                    </div>
                </div>
            </div>
            <div class="empty-cart" v-else>
                <i class="fas fa-basket-shopping"></i>
                <p style="font-size: 1.2rem; margin: 12px 0;">购物车空空如也</p>
                <p>去看看心仪的商品吧~</p>
            </div>

            <div class="cart-footer" v-if="cartItems.length">
                <div class="total-area">
                    合计 ({{ cartTotalCount }}件商品) :
                    <span class="total-price">¥{{ cartTotalPrice.toFixed(2) }}</span>
                </div>
                <button class="checkout-btn" @click="checkout"><i class="fas fa-credit-card"></i> 去结算</button>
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
  name: 'ClassPage',
  data() {
    return {
      cartItems: [],
      toastVisible: false,
      toastMessage: '',
      toastTimer: null
    };
  },
  computed: {
    cartTotalCount() {
      return this.cartItems.reduce((sum, i) => sum + i.quantity, 0);
    },
    cartTotalPrice() {
      return this.cartItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    }
  },
  mounted() {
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
          this.showToast('购物车已同步', 1000);
        } catch(e) { console.warn(e); } 
      }
    },
    updateQuantity(item, delta) {
      const idx = this.cartItems.findIndex(i => i.id === item.id);
      if (idx !== -1) {
        const newQty = this.cartItems[idx].quantity + delta;
        if (newQty <= 0) {
          this.removeItem(item.id);
          this.showToast(`已移除「${item.name}」`, 1000);
        } else {
          this.cartItems[idx].quantity = newQty;
          this.saveCart();
          this.showToast(`「${item.name}」数量: ${newQty}`, 800);
        }
      }
    },
    removeItem(id) {
      const target = this.cartItems.find(i => i.id === id);
      if(target) {
        this.cartItems = this.cartItems.filter(i => i.id !== id);
        this.saveCart();
        this.showToast(`「${target.name}」已删除`, 1200);
      }
    },
    clearCart() {
      if(this.cartItems.length === 0) return;
      this.cartItems = [];
      this.saveCart();
      this.showToast('购物车已清空', 1300);
    },
    checkout() {
      if(!this.cartItems.length) {
        this.showToast('购物车为空，无法结算', 1500);
        return;
      }
      alert(`[模拟结算] 总计 ¥${this.cartTotalPrice.toFixed(2)}，共${this.cartTotalCount}件商品。\n感谢您的信任！`);
      // 演示不清空购物车，只是提示
    },
    goToCategory() {
      this.$router.push('/class');
    },
    showToast(msg, duration=1500) {
      if(this.toastTimer) clearTimeout(this.toastTimer);
      this.toastMessage = msg;
      this.toastVisible = true;
      this.toastTimer = setTimeout(() => { this.toastVisible = false; }, duration);
    }
  },
  watch: {
    cartItems: {
      deep: true,
      handler() { this.saveCart(); }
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
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
  background: #f3f4f8;
  padding: 40px 50px;
}
.cart-container {
  max-width: 1200px;
  margin: 0 auto;
}
/* 头部导航 */
.cart-header-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  background: white;
  padding: 16px 30px;
  border-radius: 60px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.02);
}
.back-home {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  font-weight: 500;
  color: #3b82f6;
  transition: 0.2s;
}
.back-home:hover { color: #1e40af; }
.cart-title {
  font-size: 26px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 12px;
}
/* 购物车主面板 */
.cart-panel {
  background: white;
  border-radius: 36px;
  box-shadow: 0 20px 35px -12px rgba(0,0,0,0.1);
  padding: 28px 32px;
}
.cart-header-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 2px solid #eff3f8;
  padding-bottom: 18px;
  margin-bottom: 20px;
  flex-wrap: wrap;
}
.clear-btn {
  background: none;
  border: 1px solid #e2e8f0;
  padding: 8px 20px;
  border-radius: 40px;
  color: #ef4444;
  font-weight: 500;
  cursor: pointer;
  transition: 0.2s;
}
.clear-btn:hover {
  background: #fee2e2;
  border-color: #fecaca;
}
.cart-items-list {
  max-height: 460px;
  overflow-y: auto;
  margin-bottom: 24px;
}
.cart-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 0;
  border-bottom: 1px solid #f0f2f5;
  gap: 16px;
  flex-wrap: wrap;
}
.item-info {
  flex: 3;
  min-width: 160px;
}
.item-name {
  font-weight: 700;
  font-size: 1.05rem;
}
.item-price {
  color: #475569;
  font-size: 0.9rem;
  margin-top: 6px;
}
.item-quantity {
  display: flex;
  align-items: center;
  gap: 12px;
  background: #f8fafc;
  padding: 6px 14px;
  border-radius: 60px;
}
.qty-btn {
  background: white;
  border: 1px solid #cbd5e1;
  width: 32px;
  height: 32px;
  border-radius: 40px;
  font-weight: bold;
  cursor: pointer;
  font-size: 1.1rem;
}
.qty-btn:hover { background: #eef2ff; }
.item-total {
  font-weight: 800;
  min-width: 100px;
  text-align: right;
  font-size: 1.2rem;
  color: #0f172a;
}
.remove-icon {
  color: #f97316;
  cursor: pointer;
  font-size: 1.3rem;
  transition: 0.1s;
}
.remove-icon:hover { color: #dc2626; }
.cart-footer {
  border-top: 2px dashed #e9edf2;
  padding-top: 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 20px;
}
.total-area {
  font-size: 1.3rem;
  font-weight: 700;
}
.total-price {
  color: #e11d48;
  font-size: 2rem;
  margin-left: 12px;
}
.checkout-btn {
  background: #10b981;
  border: none;
  padding: 14px 36px;
  border-radius: 50px;
  color: white;
  font-weight: bold;
  font-size: 1rem;
  cursor: pointer;
  transition: 0.2s;
}
.checkout-btn:hover { background: #059669; transform: scale(0.97); }
.empty-cart {
  text-align: center;
  padding: 70px 20px;
  color: #94a3b8;
}
.empty-cart i { font-size: 80px; opacity: 0.4; margin-bottom: 20px; }
.continue-shop {
  display: inline-block;
  margin-top: 20px;
  background: #3b82f6;
  color: white;
  padding: 10px 28px;
  border-radius: 40px;
  text-decoration: none;
  font-weight: 500;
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
  z-index: 1200;
  font-size: 14px;
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.2s; }
.fade-enter, .fade-leave-to { opacity: 0; }
@media (max-width: 720px) {
  body { padding: 20px; }
  .cart-panel { padding: 18px; }
  .cart-item { flex-direction: column; align-items: flex-start; }
  .item-total { text-align: left; }
} 
</style>