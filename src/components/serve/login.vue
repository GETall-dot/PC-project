<template>
    <div class="login">
       <div>
            <el-button type="primary" @click="goToHome">返回首页</el-button>
          </div>
      <!-- 用户名密码登录表单 -->
      <form @submit.prevent="handleLogin" v-if="loginType === 'account'">
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input 
            type="text" 
            class="form-input" 
            placeholder="用户名" 
            v-model="loginForm.username" 
            required
          >
          <div v-if="errors.username" class="error-message">
            {{ errors.username }}
          </div>
        </div>
       <div class="form-group">
        <label class="form-label">密码</label>
        <input 
          type="password" 
          class="form-input" 
          v-model="loginForm.password"
          placeholder="请输入密码"
          required
        >
        <div v-if="errors.password" class="error-message">{{ errors.password }}</div>
      </div>
      <button type="submit" class="btn btn-primary" :disabled="loading">
        {{ loading ? '登录中...' : '登录' }}
      </button>
      </form>

      <!-- 手机号验证码登录表单 -->
      <form @submit.prevent="handlePhoneLogin" v-if="loginType === 'phone'">
        <div class="form-group">
          <label class="form-label">手机号</label>
          <input 
            type="tel" 
            class="form-input" 
            placeholder="请输入手机号" 
            v-model="phoneLoginForm.phone" 
            required
          >
          <div v-if="phoneErrors.phone" class="error-message">
            {{ phoneErrors.phone }}
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">验证码</label>
          <div class="verification-code-container">
            <input 
              type="text" 
              class="form-input verification-input" 
              v-model="phoneLoginForm.code" 
              placeholder="请输入验证码"
              required
            >
            <button 
              type="button" 
              class="btn btn-secondary verification-btn"
              :disabled="isSendingCode || countdown > 0"
              @click="sendVerificationCode"
            >
              {{ countdown > 0 ? `${countdown}s后重发` : '获取验证码' }}
            </button>
          </div>
          <div v-if="phoneErrors.code" class="error-message">
            {{ phoneErrors.code }}
          </div>
        </div>
        <button type="submit" class="btn btn-primary" :disabled="loading">
          {{ loading ? '登录中...' : '验证码登录' }}
        </button>
      </form>

      <div v-if="loginSuccess" class="success-message">
        登录成功！
      </div>

      <!-- 登录方式切换 -->
      <div class="login-type-switch">
        <button 
          type="button" 
          class="switch-btn" 
          :class="{ active: loginType === 'account' }"
          @click="switchLoginType('account')"
        >
          账号密码登录
        </button>
        <button 
          type="button" 
          class="switch-btn" 
          :class="{ active: loginType === 'phone' }"
          @click="switchLoginType('phone')"
        >
          手机号登录
        </button>
      </div>

      <!-- 第三方登录 -->
      <div class="social-login">
        <div class="divider">
          <span>或使用第三方账号登录</span>
        </div>
        <div class="social-buttons">
          <button type="button" class="social-btn wechat" @click="wechatLogin">
            <i class="icon-wechat"></i>
            微信登录
          </button>
          <button type="button" class="social-btn qq" @click="qqLogin">
            <i class="icon-qq"></i>
            QQ登录
          </button>
        </div>
      </div>

      <div class="form-footer">
        还没有账号？<router-link to="/regist" class="link">立即注册</router-link>
        <span class="forgot-password">
          <router-link to="/forget" class="link">忘记密码？</router-link>
        </span>
      </div>
    </div>
</template>

<script>
export default {
  name: 'UserLogin',
  data() {
    return {
      loginType: 'account', // 'account' 或 'phone'
      loginForm: {
        username: '',
        password: ''
      },
      phoneLoginForm: {
        phone: '',
        code: ''
      },
      errors: {},
      phoneErrors: {},
      loading: false,
      loginSuccess: false,
      isSendingCode: false,
      countdown: 0,
      countdownTimer: null
    }
  },
  methods: {
    goToHome() {
      this.$router.push('/home');
    },
    validateForm() {
      this.errors = {}
      
      if (!this.loginForm.username.trim()) {
        this.errors.username = '用户名不能为空'
      }

      if (!this.loginForm.password) {
        this.errors.password = '密码不能为空'
      } else if (this.loginForm.password.length < 6) {
        this.errors.password = '密码长度不能少于6位'
      }

      return Object.keys(this.errors).length === 0
    },

    validatePhoneForm() {
      this.phoneErrors = {}
      
      if (!this.phoneLoginForm.phone.trim()) {
        this.phoneErrors.phone = '手机号不能为空'
      } else if (!/^1[3-9]\d{9}$/.test(this.phoneLoginForm.phone)) {
        this.phoneErrors.phone = '请输入有效的手机号'
      }

      if (!this.phoneLoginForm.code.trim()) {
        this.phoneErrors.code = '验证码不能为空'
      } else if (this.phoneLoginForm.code.length !== 6) {
        this.phoneErrors.code = '验证码应为6位数字'
      }

      return Object.keys(this.phoneErrors).length === 0
    },

    handleLogin() {
      if (!this.validateForm()) {
        return
      }

      this.loading = true
      
      // 模拟登录API调用
      setTimeout(() => {
        this.loading = false
        this.loginSuccess = true
        
        // 保存用户信息到localStorage
        const user = {
          phone: this.loginForm.username + '的手机',
          username: this.loginForm.username
        };
        localStorage.setItem('user', JSON.stringify(user));
        
        // 跳转到主页
        console.log('登录信息:', this.loginForm)
        
        // 实际项目中跳转到主页
        setTimeout(() => {
          this.$router.push('/');
        }, 1000);
      }, 1500)
    },

    handlePhoneLogin() {
      if (!this.validatePhoneForm()) {
        return
      }

      this.loading = true
      
      // 模拟手机号验证码登录API调用
      setTimeout(() => {
        this.loading = false
        this.loginSuccess = true
        
        // 保存用户信息到localStorage
        const user = {
          phone: this.phoneLoginForm.phone,
          username: '手机号用户'
        };
        localStorage.setItem('user', JSON.stringify(user));
        
        console.log('手机号登录信息:', this.phoneLoginForm)
        
        // 跳转到主页
        setTimeout(() => {
          this.$router.push('/');
        }, 1000);
      }, 1500)
    },

    switchLoginType(type) {
      this.loginType = type;
      this.loginSuccess = false;
      this.errors = {};
      this.phoneErrors = {};
    },

    sendVerificationCode() {
      if (!this.phoneLoginForm.phone || !/^1[3-9]\d{9}$/.test(this.phoneLoginForm.phone)) {
        this.phoneErrors.phone = '请输入有效的手机号';
        return;
      }

      this.isSendingCode = true;
      this.countdown = 60;
      
      // 模拟发送验证码
      console.log('发送验证码到:', this.phoneLoginForm.phone);
      
      // 开始倒计时
      this.countdownTimer = setInterval(() => {
        this.countdown--;
        if (this.countdown <= 0) {
          clearInterval(this.countdownTimer);
          this.isSendingCode = false;
        }
      }, 1000);
    },

    wechatLogin() {
      // 模拟微信登录
      console.log('微信登录');
      alert('微信登录功能正在开发中...');
    },

    qqLogin() {
      // 模拟QQ登录
      console.log('QQ登录');
      alert('QQ登录功能正在开发中...');
    },
  },
  beforeDestroy() {
    if (this.countdownTimer) {
      clearInterval(this.countdownTimer);
    }
  }
}
</script>

<style scoped>
.form-container {
  max-width: 480px;
  margin: 2rem auto;
  padding: 2rem 2rem 2.5rem;
  background-color: #ffffff;
  border-radius: 20px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02);
  transition: all 0.2s ease;
}

@media (max-width: 640px) {
  .form-container {
    margin: 1rem;
    padding: 1.5rem;
  }
}

.form-title {
  font-size: 1.875rem;
  font-weight: 700;
  color: #1e293b;
  text-align: center;
  margin-bottom: 1.75rem;
  letter-spacing: -0.025em;
}

.form-group {
  margin-bottom: 1.25rem;
}

.form-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: #334155;
  margin-bottom: 0.5rem;
}

.form-input {
  width: 100%;
  padding: 0.625rem 0.875rem;
  font-size: 0.95rem;
  line-height: 1.5;
  color: #1e293b;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  transition: all 0.2s ease;
  outline: none;
}

.form-input:focus {
  border-color: #3b82f6;
  background-color: #ffffff;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}

.form-input::placeholder {
  color: #94a3b8;
  font-size: 0.85rem;
}

/* 错误状态样式 */
.error-message {
  font-size: 0.75rem;
  color: #ef4444;
  margin-top: 0.375rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.error-message::before {
  content: "⚠";
  font-size: 0.7rem;
}

/* 成功消息样式 */
.success-message {
  margin-top: 1rem;
  padding: 0.75rem;
  background-color: #ecfdf5;
  color: #059669;
  border-radius: 12px;
  font-size: 0.875rem;
  text-align: center;
  border: 1px solid #a7f3d0;
  animation: fadeInUp 0.3s ease;
}

/* 按钮样式 */
.btn {
  display: inline-block;
  width: 100%;
  padding: 0.625rem 1rem;
  font-size: 0.95rem;
  font-weight: 500;
  text-align: center;
  border: none;
  border-radius: 40px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-primary {
  background-color: #3b82f6;
  color: white;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.btn-primary:hover:not(:disabled) {
  background-color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
}

.btn-primary:disabled {
  background-color: #93c5fd;
  cursor: not-allowed;
  opacity: 0.7;
}

/* 验证码相关样式 */
.verification-code-container {
  display: flex;
  gap: 10px;
}

.verification-input {
  flex: 1;
}

.verification-btn {
  width: auto;
  min-width: 100px;
  padding: 0.625rem 0.875rem;
  background-color: #e2e8f0;
  color: #334155;
  border-radius: 12px;
  font-size: 0.875rem;
}

.verification-btn:hover:not(:disabled) {
  background-color: #cbd5e1;
}

.verification-btn:disabled {
  background-color: #e2e8f0;
  opacity: 0.6;
  cursor: not-allowed;
}

/* 登录方式切换 */
.login-type-switch {
  display: flex;
  justify-content: center;
  margin: 1.5rem 0;
  gap: 1rem;
}

.switch-btn {
  padding: 0.5rem 1rem;
  background: none;
  border: 1px solid #e2e8f0;
  border-radius: 20px;
  color: #64748b;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s ease;
}

.switch-btn:hover {
  border-color: #3b82f6;
  color: #3b82f6;
}

.switch-btn.active {
  background-color: #3b82f6;
  color: white;
  border-color: #3b82f6;
}

/* 第三方登录 */
.social-login {
  margin-top: 2rem;
}

.divider {
  display: flex;
  align-items: center;
  text-align: center;
  color: #94a3b8;
  font-size: 0.875rem;
  margin-bottom: 1.5rem;
}

.divider::before,
.divider::after {
  content: '';
  flex: 1;
  border-bottom: 1px solid #e2e8f0;
}

.divider span {
  padding: 0 1rem;
}

.social-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.social-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  background: white;
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  transition: all 0.2s ease;
}

.social-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.social-btn.wechat {
  color: #07c160;
  border-color: #07c160;
}

.social-btn.wechat:hover {
  background-color: #f0f9ff;
  border-color: #07c160;
}

.social-btn.qq {
  color: #12b7f5;
  border-color: #12b7f5;
}

.social-btn.qq:hover {
  background-color: #f0f9ff;
  border-color: #12b7f5;
}

.icon-wechat,
.icon-qq {
  width: 20px;
  height: 20px;
  display: inline-block;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: center;
}

.icon-wechat {
  background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzA3YzE2MCI+PHBhdGggZD0iTTEyIDI0QzUuMzczNTUgMjQgMCAxOC42MjY0IDAgMTJDMCA1LjM3MzU1IDUuMzczNTUgMCAxMiAwQzE4LjYyNjQgMCAyNCA1LjM3MzU1IDI0IDEyQzI0IDE4LjYyNjQgMTguNjI2NCAyNCAxMiAyNFoiLz48cGF0aCBkPSJNMTYuNSA4LjVDMTYuNSA4LjUgMTYuNSA4LjUgMTYuNSA4LjVaIiBmaWxsPSIjRkZGIi8+PHBhdGggZD0iTTE2LjUgOC41QzE2LjUgOC41IDE2LjUgOC41IDE2LjUgOC41WiIgZmlsbD0iI0ZGRiIvPjwvc3ZnPg==');
}

.icon-qq {
  background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzEyYjdmNSI+PHBhdGggZD0iTTEyIDI0QzUuMzczNTUgMjQgMCAxOC42MjY0IDAgMTJDMCA1LjM3MzU1IDUuMzczNTUgMCAxMiAwQzE4LjYyNjQgMCAyNCA1LjM3MzU1IDI0IDEyQzI0IDE4LjYyNjQgMTguNjI2NCAyNCAxMiAyNFoiLz48cGF0aCBkPSJNMTYuNSA4LjVDMTYuNSA4LjUgMTYuNSA4LjUgMTYuNSA4LjVaIiBmaWxsPSIjRkZGIi8+PHBhdGggZD0iTTE2LjUgOC41QzE2LjUgOC41IDE2LjUgOC41IDE2LjUgOC41WiIgZmlsbD0iI0ZGRiIvPjwvc3ZnPg==');
}

/* 底部链接区域 */
.form-footer {
  margin-top: 1.5rem;
  text-align: center;
  font-size: 0.875rem;
  color: #64748b;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.link {
  color: #3b82f6;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.link:hover {
  color: #1d4ed8;
  text-decoration: underline;
}

.forgot-password {
  margin-left: auto;
}

/* 动画 */
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 自定义辅助类 */
.form-input.error {
  border-color: #ef4444;
  background-color: #fef2f2;
}

.form-input.error:focus {
  border-color: #ef4444;
  box-shadow: 0 0 0 3px rgba(239, 68, 68, 0.1);
}

/* 针对移动端的触摸优化 */
@media (max-width: 640px) {
  .form-input {
    font-size: 16px; /* 防止iOS缩放 */
  }
  .btn {
    padding: 0.7rem 1rem;
  }
  .verification-code-container {
    flex-direction: column;
    gap: 0.5rem;
  }
  .verification-btn {
    width: 100%;
    min-width: auto;
  }
  .social-buttons {
    flex-direction: column;
    gap: 0.75rem;
  }
  .form-footer {
    flex-direction: column;
    gap: 0.5rem;
    align-items: center;
  }
  .forgot-password {
    margin-left: 0;
  }
} 
</style>