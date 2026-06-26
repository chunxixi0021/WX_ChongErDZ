<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #FF6B6B;">👤</div>
            <div class="stat-info">
              <div class="stat-num">{{stats.user}}</div>
              <div class="stat-label">注册用户</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #4ECDC4;">📦</div>
            <div class="stat-info">
              <div class="stat-num">{{stats.order}}</div>
              <div class="stat-label">订单总数</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #45B7D1;">💰</div>
            <div class="stat-info">
              <div class="stat-num">¥{{stats.amount}}</div>
              <div class="stat-label">订单总额</div>
            </div>
          </div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card>
          <div class="stat-item">
            <div class="stat-icon" style="background: #96CEB4;">⭐</div>
            <div class="stat-info">
              <div class="stat-num">{{stats.comment}}</div>
              <div class="stat-label">评价数量</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <el-card title="快捷入口">
          <div slot="header">快捷入口</div>
          <div class="quick-links">
            <el-button type="primary" @click="$router.push('/order')">📦 查看订单</el-button>
            <el-button type="success" @click="$router.push('/style')">👕 管理款式</el-button>
            <el-button type="warning" @click="$router.push('/fabric')">🧵 管理面料</el-button>
            <el-button type="info" @click="$router.push('/pattern')">🎨 管理图案</el-button>
          </div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <div slot="header">系统信息</div>
          <div class="sys-info">
            <p><strong>系统名称：</strong>宠儿定制管理系统</p>
            <p><strong>版本：</strong>v1.0.0</p>
            <p><strong>后端地址：</strong>{{baseURL}}</p>
            <p><strong>Swagger文档：</strong><a :href="baseURL + '/swagger-ui.html'" target="_blank">点击访问</a></p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import request from '@/api/request'
import BASE_URL from '@/api/config'

export default {
  name: 'Dashboard',
  data() {
    return {
      baseURL: BASE_URL,
      stats: { user: 0, order: 0, amount: 0, comment: 0 }
    }
  },
  created() {
    this.loadStats()
  },
  methods: {
    loadStats() {
      Promise.all([
        request.get('/api/user/list').catch(() => ({ data: [] })),
        request.get('/api/order/all').catch(() => ({ data: [] })),
        request.get('/api/comment/all').catch(() => ({ data: [] }))
      ]).then(([userRes, orderRes, commentRes]) => {
        const users = userRes.data || []
        const orders = orderRes.data || []
        const comments = commentRes.data || []
        const amount = orders.reduce((sum, o) => sum + (parseFloat(o.payAmount) || 0), 0)
        this.stats = {
          user: users.length,
          order: orders.length,
          amount: amount.toFixed(2),
          comment: comments.length
        }
      })
    }
  }
}
</script>

<style scoped>
.stat-item {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin-right: 16px;
}

.stat-num {
  font-size: 28px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  font-size: 14px;
  color: #999;
  margin-top: 4px;
}

.quick-links {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.sys-info p {
  line-height: 2;
  font-size: 14px;
  color: #666;
}

.sys-info a {
  color: #FF6B6B;
}
</style>
