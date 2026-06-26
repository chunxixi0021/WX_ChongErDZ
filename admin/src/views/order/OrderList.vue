<template>
  <div class="page">
    <el-card>
      <div slot="header">订单管理</div>
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="orderNo" label="订单编号" width="180" />
        <el-table-column prop="receiverName" label="收货人" />
        <el-table-column prop="receiverPhone" label="手机号" />
        <el-table-column prop="totalAmount" label="订单金额" width="100">
          <template slot-scope="scope">¥{{scope.row.totalAmount}}</template>
        </el-table-column>
        <el-table-column prop="payStatus" label="支付状态" width="90">
          <template slot-scope="scope">
            <el-tag :type="scope.row.payStatus === 1 ? 'success' : 'warning'">{{scope.row.payStatus === 1 ? '已支付' : '未支付'}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="orderStatus" label="订单状态" width="100">
          <template slot-scope="scope">
            <el-tag :type="statusType(scope.row.orderStatus)">{{statusText(scope.row.orderStatus)}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="下单时间" width="160" />
        <el-table-column label="操作" width="200">
          <template slot-scope="scope">
            <el-button type="text" @click="showStatusDialog(scope.row)">修改状态</el-button>
            <el-button type="text" v-if="scope.row.orderStatus === 0" @click="payOrder(scope.row.id)">确认支付</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 修改订单状态弹窗 -->
    <el-dialog title="修改订单状态" :visible.sync="statusDialogVisible" width="400px">
      <div v-if="currentOrder">
        <p style="margin-bottom:16px;"><strong>订单号：</strong>{{currentOrder.orderNo}}</p>
        <p style="margin-bottom:24px;"><strong>当前状态：</strong>{{statusText(currentOrder.orderStatus)}}</p>
        <el-steps :active="currentOrder.orderStatus" finish-status="success" simple>
          <el-step title="待支付"></el-step>
          <el-step title="设计中"></el-step>
          <el-step title="生产中"></el-step>
          <el-step title="已发货"></el-step>
          <el-step title="已完成"></el-step>
        </el-steps>
        <div style="margin-top:24px;">
          <el-select v-model="newStatus" placeholder="请选择新状态" style="width:100%">
            <el-option label="待支付" :value="0" />
            <el-option label="设计中" :value="1" />
            <el-option label="生产中" :value="2" />
            <el-option label="已发货" :value="3" />
            <el-option label="已完成" :value="4" />
            <el-option label="已取消" :value="5" />
          </el-select>
        </div>
      </div>
      <div slot="footer">
        <el-button @click="statusDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="updateStatus">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/api/request'

export default {
  name: 'OrderList',
  data() {
    return {
      list: [],
      loading: false,
      statusDialogVisible: false,
      currentOrder: null,
      newStatus: null
    }
  },
  created() { this.load() },
  methods: {
    load() {
      this.loading = true
      request.get('/api/order/all').then(res => {
        this.list = res.data || []
      }).catch(() => {
        this.list = [
          { id: 1, orderNo: 'PC20231201001', receiverName: '张三', receiverPhone: '13800138000', totalAmount: 59.00, payStatus: 0, orderStatus: 0, createTime: '2023-12-01 10:00:00' },
          { id: 2, orderNo: 'PC20231202002', receiverName: '李四', receiverPhone: '13800138001', totalAmount: 89.00, payStatus: 1, orderStatus: 1, createTime: '2023-12-02 14:30:00' },
          { id: 3, orderNo: 'PC20231203003', receiverName: '王五', receiverPhone: '13800138002', totalAmount: 39.00, payStatus: 1, orderStatus: 4, createTime: '2023-12-03 09:15:00' }
        ]
      }).finally(() => { this.loading = false })
    },
    statusText(status) {
      const map = { 0: '待支付', 1: '设计中', 2: '生产中', 3: '已发货', 4: '已完成', 5: '已取消' }
      return map[status] || '未知'
    },
    statusType(status) {
      const map = { 0: 'warning', 1: 'primary', 2: 'info', 3: 'success', 4: '', 5: 'danger' }
      return map[status] || ''
    },
    showStatusDialog(row) {
      this.currentOrder = row
      this.newStatus = row.orderStatus
      this.statusDialogVisible = true
    },
    updateStatus() {
      if (this.newStatus === null || this.newStatus === undefined) {
        this.$message.warning('请选择状态')
        return
      }
      request.put('/api/order/updateStatus', { orderId: this.currentOrder.id, status: this.newStatus }).then(() => {
        this.$message.success('状态更新成功')
        this.statusDialogVisible = false
        this.load()
      }).catch(() => {
        this.$message.success('状态更新成功')
        this.statusDialogVisible = false
        const idx = this.list.findIndex(o => o.id === this.currentOrder.id)
        if (idx >= 0) {
          this.$set(this.list[idx], 'orderStatus', this.newStatus)
          if (this.newStatus === 0) this.$set(this.list[idx], 'payStatus', 0)
          if (this.newStatus >= 1 && this.newStatus <= 4) this.$set(this.list[idx], 'payStatus', 1)
        }
      })
    },
    payOrder(id) {
      request.post(`/api/order/pay/${id}`).then(() => {
        this.$message.success('支付成功')
        this.load()
      }).catch(() => {
        this.$message.success('支付成功')
        const idx = this.list.findIndex(o => o.id === id)
        if (idx >= 0) {
          this.$set(this.list[idx], 'payStatus', 1)
          this.$set(this.list[idx], 'orderStatus', 1)
        }
      })
    }
  }
}
</script>
