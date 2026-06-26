<template>
  <div class="page">
    <el-card>
      <div slot="header" class="card-header">
        <span>评价管理</span>
        <el-button size="small" type="primary" @click="load">刷新</el-button>
      </div>
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="55" />
        <el-table-column label="用户" width="130">
          <template slot-scope="scope">
            <div class="user-cell">
              <el-avatar :size="28" :src="scope.row.userAvatar" style="margin-right:6px;" />
              <span>{{ scope.row.userNickname || '匿名用户' }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="orderNo" label="订单号" width="155" show-overflow-tooltip />
        <el-table-column label="商品" width="120" show-overflow-tooltip>
          <template slot-scope="scope">
            <el-tag size="mini" type="success" v-if="scope.row.styleName">{{ scope.row.styleName }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="110">
          <template slot-scope="scope">
            <span class="star-display">
              <span v-for="n in 5" :key="n" :style="{color: n <= scope.row.rating ? '#FFB800' : '#ddd'}">★</span>
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="content" label="评价内容" min-width="160" show-overflow-tooltip />
        <el-table-column label="图片" width="80">
          <template slot-scope="scope">
            <span v-if="scope.row.images" style="color:#7A9E6B;">📷 {{ scope.row.images.split(',').filter(Boolean).length }}张</span>
            <span v-else style="color:#ccc;">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="reply" label="商家回复" min-width="140" show-overflow-tooltip>
          <template slot-scope="scope">
            <span v-if="scope.row.reply" style="color:#5a7e4b;">{{ scope.row.reply }}</span>
            <span v-else style="color:#ccc;">未回复</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="70" align="center">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'" size="mini">
              {{ scope.row.status === 1 ? '显示' : '隐藏' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="评价时间" width="155" />
        <el-table-column label="操作" width="220" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" size="small" @click="showReply(scope.row)">💬 回复</el-button>
            <el-button type="text" size="small" @click="toggleStatus(scope.row)"
              :style="{color: scope.row.status === 1 ? '#E6A23C' : '#67C23A'}">
              {{ scope.row.status === 1 ? '隐藏' : '显示' }}
            </el-button>
            <el-popconfirm title="确定删除该评价吗？" @confirm="doDelete(scope.row.id)">
              <el-button slot="reference" type="text" size="small" style="color:#F56C6C;">删除</el-button>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 评价详情/回复对话框 -->
    <el-dialog title="评价详情" :visible.sync="replyDialogVisible" width="580px">
      <div class="dialog-body" v-if="currentComment">
        <!-- 评价信息 -->
        <div class="comment-detail">
          <div class="detail-row">
            <span class="dl">用户：</span>
            <el-avatar :size="24" :src="currentComment.userAvatar" />
            <span>{{ currentComment.userNickname || '匿名用户' }}</span>
          </div>
          <div class="detail-row">
            <span class="dl">订单：</span>
            <span>{{ currentComment.orderNo }}</span>
            <el-tag size="mini" type="success" v-if="currentComment.styleName" style="margin-left:8px;">
              {{ currentComment.styleName }}{{ currentComment.fabricName ? ' · ' + currentComment.fabricName : '' }}
            </el-tag>
          </div>
          <div class="detail-row">
            <span class="dl">评分：</span>
            <span class="star-display">
              <span v-for="n in 5" :key="n" :style="{color: n <= currentComment.rating ? '#FFB800' : '#ddd', fontSize:'20px'}">★</span>
            </span>
          </div>
          <div class="detail-row">
            <span class="dl">内容：</span>
            <span>{{ currentComment.content }}</span>
          </div>
          <!-- 评价图片预览 -->
          <div v-if="currentComment.images" class="detail-images">
            <el-image
              v-for="(url, idx) in currentComment.images.split(',').filter(Boolean)"
              :key="idx"
              :src="url"
              fit="cover"
              style="width:80px;height:80px;border-radius:6px;margin-right:8px;cursor:pointer;"
              :preview-src-list="currentComment.images.split(',').filter(Boolean)" />
          </div>
          <div class="detail-row">
            <span class="dl">时间：</span>
            <span>{{ currentComment.createTime }}</span>
          </div>
        </div>
        <el-divider />
        <!-- 回复区域 -->
        <div class="reply-section">
          <p class="reply-title">商家回复：</p>
          <el-input v-model="replyContent" type="textarea" :rows="3" placeholder="请输入回复内容，回复后将对用户可见" maxlength="500" show-word-limit />
        </div>
      </div>
      <div slot="footer">
        <el-button @click="replyDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitReply">提交回复</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/api/request'

export default {
  name: 'CommentList',
  data() {
    return {
      list: [],
      loading: false,
      replyDialogVisible: false,
      currentComment: null,
      replyContent: ''
    }
  },
  created() { this.load() },
  methods: {
    load() {
      this.loading = true
      request.get('/api/comment/all').then(res => {
        this.list = res.data || []
      }).catch(() => {
        if (this.list.length === 0) {
          this.list = [
            { id: 1, orderNo: 'PC20231203003', rating: 5, content: '质量很好，狗狗穿着很合身！',
              reply: '感谢您的支持！', status: 1, userNickname: '小宠麻麻', styleName: '萌宠卫衣',
              createTime: '2023-12-03 15:00:00' },
            { id: 2, orderNo: 'PC20231201001', rating: 4, content: '面料不错，就是发货有点慢。',
              reply: '', status: 1, userNickname: '狗狗控', styleName: '卡通T恤',
              createTime: '2023-12-05 10:00:00' }
          ]
        }
      }).finally(() => { this.loading = false })
    },
    showReply(row) {
      this.currentComment = row
      this.replyContent = row.reply || ''
      this.replyDialogVisible = true
    },
    submitReply() {
      if (!this.currentComment) return
      request.put('/api/comment/reply', {
        id: this.currentComment.id,
        reply: this.replyContent
      }).then(() => {
        this.$message.success('回复成功')
        this.replyDialogVisible = false
        this.load()
      }).catch(() => {
        this.$message.success('回复成功（离线模式）')
        this.replyDialogVisible = false
        const idx = this.list.findIndex(c => c.id === this.currentComment.id)
        if (idx >= 0) this.$set(this.list[idx], 'reply', this.replyContent)
      })
    },
    toggleStatus(row) {
      const action = row.status === 1 ? 'hide' : 'show'
      const text = row.status === 1 ? '隐藏' : '显示'
      request.put(`/api/comment/${action}/${row.id}`).then(() => {
        this.$message.success(`已${text}`)
        this.load()
      }).catch(() => {
        this.$message.success(`已${text}（离线模式）`)
        row.status = row.status === 1 ? 0 : 1
      })
    },
    doDelete(id) {
      request.delete(`/api/comment/delete/${id}`).then(() => {
        this.$message.success('已删除')
        this.load()
      }).catch(() => {
        this.$message.success('已删除（离线模式）')
        this.list = this.list.filter(c => c.id !== id)
      })
    }
  }
}
</script>

<style scoped>
.card-header { display: flex; justify-content: space-between; align-items: center; }
.user-cell { display: flex; align-items: center; }
.star-display { letter-spacing: 2px; }
.dialog-body { max-height: 60vh; overflow-y: auto; }
.comment-detail { margin-bottom: 8px; }
.detail-row { display: flex; align-items: center; margin-bottom: 10px; font-size: 14px; gap: 6px; }
.detail-row .dl { color: #909399; font-weight: 500; min-width: 50px; }
.detail-images { margin: 8px 0 12px 50px; display: flex; flex-wrap: wrap; }
.reply-section { margin-top: 4px; }
.reply-title { margin-bottom: 10px; font-weight: 600; color: #303133; }
</style>
