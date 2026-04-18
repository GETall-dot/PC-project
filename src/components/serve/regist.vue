<template>
  <div class="form-container">
    <h1 class="form-title">注册</h1>
    <form @submit.prevent="handleRegister">
      <div class="form-group">
        <label class="form-label">用户名</label>
        <input 
          type="text" 
          class="form-input" 
          v-model="registerForm.username"
          placeholder="请输入用户名"
          required
        >
        <div v-if="errors.username" class="error-message">{{ errors.username }}</div>
      </div>

      <div class="form-group">
        <label class="form-label">邮箱</label>
        <input 
          type="email" 
          class="form-input" 
          v-model="registerForm.email"
          placeholder="请输入邮箱"
          required
        >
        <div v-if="errors.email" class="error-message">{{ errors.email }}</div>
      </div>

      <div class="form-group">
        <label class="form-label">密码</label>
        <input 
          type="password" 
          class="form-input" 
          v-model="registerForm.password"
          placeholder="请输入密码"
          required
        >
        <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
      </div>

      <div class="form-group">
        <label class="form-label">确认密码</label>
        <input 
          type="password" 
          class="form-input" 
          v-model="registerForm.confirmPassword"
          placeholder="请再次输入密码"
          required
        >
        <div v-if="errors.confirmPassword" class="error-message">{{ errors.confirmPassword }}</div>
      </div>

      <button type="submit" class="btn btn-primary" :disabled="loading">
        {{ loading ? '注册中...' : '注册' }}
      </button>

      <div v-if="registerSuccess" class="success-message">
        注册成功！正在跳转到首页...
      </div>

      <div class="form-footer">
        已有账号？<router-link to="/login" class="link">立即登录</router-link>
      </div>
    </form>
  </div>
</template>

<script>
export default {
  name: 'UserRegister',
  data() {
    return {
      registerForm: {
        username: '',
        email: '',
        password: '',
        confirmPassword: ''
      },
      errors: {},
      loading: false,
      registerSuccess: false
    }
  },
  methods: {
    validateForm() {
      this.errors = {}
      
      if (!this.registerForm.username.trim()) {
        this.errors.username = '用户名不能为空'
      } else if (this.registerForm.username.length < 3) {
        this.errors.username = '用户名长度不能少于3位'
      }

      if (!this.registerForm.email) {
        this.errors.email = '邮箱不能为空'
      } else if (!this.isValidEmail(this.registerForm.email)) {
        this.errors.email = '请输入有效的邮箱地址'
      }

      if (!this.registerForm.password) {
        this.errors.password = '密码不能为空'
      } else if (this.registerForm.password.length < 6) {
        this.errors.password = '密码长度不能少于6位'
      }

      if (!this.registerForm.confirmPassword) {
        this.errors.confirmPassword = '请确认密码'
      } else if (this.registerForm.password !== this.registerForm.confirmPassword) {
        this.errors.confirmPassword = '两次输入的密码不一致'
      }

      return Object.keys(this.errors).length === 0
    },

    isValidEmail(email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      return emailRegex.test(email)
    },

    handleRegister() {
      if (!this.validateForm()) {
        return
      }

      this.loading = true
      
      // 模拟注册API调用
      setTimeout(() => {
        this.loading = false
        this.registerSuccess = true
        
        console.log('注册信息:', this.registerForm)
        
        // 注册成功后跳转到首页
        setTimeout(() => {
          this.$router.push('/')
        }, 2000)
      }, 1500)
    }
  }
}
</script>
<style scoped>
/* 主容器 - 现代卡片风格 */
.form-container {
  max-width: 460px;
  margin: 3rem auto;
  padding: 2.5rem 2rem 2.8rem;
  background: #ffffff;
  border-radius: 28px;
  box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.08),
              0 1px 2px rgba(0, 0, 0, 0.02);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.form-container:hover {
  box-shadow: 0 24px 42px -16px rgba(0, 0, 0, 0.12);
}

/* 响应式适配 */
@media (max-width: 560px) {
  .form-container {
    margin: 1.5rem 1rem;
    padding: 1.8rem 1.5rem;
    border-radius: 24px;
  }
}

/* 标题区域 */
.form-title {
  font-size: 2rem;
  font-weight: 700;
  background: linear-gradient(135deg, #1e293b 0%, #2d3a4f 100%);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  text-align: center;
  margin-bottom: 2rem;
  letter-spacing: -0.3px;
}

/* 表单组 */
.form-group {
  margin-bottom: 1.4rem;
}

/* 标签 */
.form-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #334155;
  margin-bottom: 0.5rem;
  letter-spacing: 0.3px;
}

/* 输入框基础样式 */
.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 0.95rem;
  font-family: inherit;
  color: #1e293b;
  background-color: #fafcff;
  border: 1.5px solid #e2e8f0;
  border-radius: 16px;
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
  outline: none;
  box-sizing: border-box;
}

/* 输入框聚焦效果 */
.form-input:focus {
  border-color: #3b82f6;
  background-color: #ffffff;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.12);
}

/* 占位符样式 */
.form-input::placeholder {
  color: #cbd5e1;
  font-size: 0.88rem;
  font-weight: 400;
}

/* 错误信息 */
.error-message {
  font-size: 0.72rem;
  color: #ef4444;
  margin-top: 0.45rem;
  padding-left: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
  font-weight: 500;
}

.error-message::before {
  content: "•";
  font-size: 1rem;
  font-weight: bold;
}

/* 成功提示 */
.success-message {
  margin-top: 1.2rem;
  padding: 0.85rem;
  background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
  color: #047857;
  border-radius: 18px;
  font-size: 0.85rem;
  font-weight: 500;
  text-align: center;
  border: 1px solid #a7f3d0;
  animation: slideUp 0.35s ease;
  backdrop-filter: blur(4px);
}

/* 按钮基础 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 0.8rem 1.2rem;
  font-size: 0.95rem;
  font-weight: 600;
  text-align: center;
  border: none;
  border-radius: 40px;
  cursor: pointer;
  transition: all 0.2s ease;
  letter-spacing: 0.5px;
}

/* 主按钮样式 */
.btn-primary {
  background: linear-gradient(105deg, #3b82f6 0%, #2563eb 100%);
  color: white;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.25);
  margin-top: 0.3rem;
}

.btn-primary:hover:not(:disabled) {
  background: linear-gradient(105deg, #2563eb 0%, #1d4ed8 100%);
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(59, 130, 246, 0.35);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(1px);
}

.btn-primary:disabled {
  background: linear-gradient(105deg, #93c5fd 0%, #60a5fa 100%);
  cursor: not-allowed;
  opacity: 0.7;
  transform: none;
  box-shadow: 0 2px 6px rgba(59, 130, 246, 0.15);
}

/* 底部链接区 */
.form-footer {
  margin-top: 1.8rem;
  text-align: center;
  font-size: 0.85rem;
  color: #64748b;
  border-top: 1px solid #f1f5f9;
  padding-top: 1.5rem;
}

.link {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 600;
  margin-left: 0.3rem;
  transition: all 0.2s;
  position: relative;
}

.link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: #3b82f6;
  transition: width 0.2s ease;
}

.link:hover {
  color: #1d4ed8;
}

.link:hover::after {
  width: 100%;
}

/* 动画定义 */
@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 输入框错误状态拓展（可选动态类） */
.form-input.error-input {
  border-color: #ef4444;
  background-color: #fef2f2;
}

.form-input.error-input:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
}

/* 移动端优化 */
@media (max-width: 560px) {
  .form-title {
    font-size: 1.75rem;
    margin-bottom: 1.5rem;
  }
  
  .form-input {
    padding: 0.7rem 0.9rem;
    font-size: 16px; /* 避免iOS缩放 */
  }
  
  .btn {
    padding: 0.7rem 1rem;
  }
  
  .form-group {
    margin-bottom: 1.2rem;
  }
}

/* 暗色模式支持（可选优雅降级） */
@media (prefers-color-scheme: dark) {
  .form-container {
    background: #1e293b;
    box-shadow: 0 20px 35px -12px rgba(0, 0, 0, 0.3);
  }
  
  .form-title {
    background: linear-gradient(135deg, #e2e8f0 0%, #94a3b8 100%);
    background-clip: text;
    -webkit-background-clip: text;
  }
  
  .form-label {
    color: #cbd5e1;
  }
  
  .form-input {
    background-color: #0f172a;
    border-color: #334155;
    color: #f1f5f9;
  }
  
  .form-input:focus {
    background-color: #1e293b;
    border-color: #3b82f6;
  }
  
  .form-footer {
    border-top-color: #334155;
    color: #94a3b8;
  }
  
  .success-message {
    background: #064e3b;
    color: #a7f3d0;
    border-color: #059669;
  }
}
</style>