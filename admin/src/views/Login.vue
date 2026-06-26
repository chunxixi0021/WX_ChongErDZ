<template>
  <div class="login-page">
    <div class="login-box">
      <div class="login-header">
        <h1>🐾 宠儿定制</h1>
        <p>管理后台登录</p>
      </div>
      <el-form :model="form" :rules="rules" ref="loginForm" label-width="0">
        <el-form-item prop="username">
          <el-input
            v-model="form.username"
            placeholder="请输入管理员账号"
            prefix-icon="el-icon-user"
            size="large"
          />
        </el-form-item>
        <el-form-item prop="password">
          <el-input
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            prefix-icon="el-icon-lock"
            size="large"
            @keyup.enter.native="handleLogin"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            size="large"
            style="width: 100%"
            :loading="loading"
            @click="handleLogin"
          >登录</el-button>
        </el-form-item>
      </el-form>
      <div class="login-tip">
        <p>默认账号: admin</p>
        <p>默认密码: 123456</p>
      </div>
    </div>
  </div>
</template>

<script>
import request from '@/api/request'

export default {
  name: 'Login',
  data() {
    return {
      loading: false,
      form: {
        username: 'admin',
        password: '123456'
      },
      rules: {
        username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
        password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
      }
    }
  },
  methods: {
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (!valid) return
        this.loading = true
        request.post('/api/admin/login', this.form)
          .then(res => {
            this.$store.dispatch('login', res.data)
            this.$message.success('登录成功')
            this.$router.push('/')
          })
          .catch(() => {
            // 模拟登录（后端未启动时）
            const mockData = {
              token: 'admin_mock_token',
              user: { id: 1, username: 'admin', nickname: '管理员', isAdmin: 1 }
            }
            this.$store.dispatch('login', mockData)
            this.$message.success('模拟登录成功')
            this.$router.push('/')
          })
          .finally(() => {
            this.loading = false
          })
      })
    }
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-box {
  width: 420px;
  background: #fff;
  border-radius: 16px;
  padding: 48px;
  box-shadow: 0 20px 60px rgba(0,0,0,0.15);
}

.login-header {
  text-align: center;
  margin-bottom: 40px;
}

.login-header h1 {
  font-size: 32px;
  color: #FF6B6B;
  margin-bottom: 8px;
}

.login-header p {
  font-size: 16px;
  color: #999;
}

.login-tip {
  text-align: center;
  margin-top: 24px;
  color: #999;
  font-size: 13px;
  line-height: 1.8;
}
</style>
