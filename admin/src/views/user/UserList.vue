<template>
  <div class="page">
    <el-card>
      <div slot="header">用户管理</div>
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="头像" width="80">
          <template slot-scope="scope">
            <el-avatar :size="40" :src="scope.row.avatar || '/avatar.png'" />
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="昵称" />
        <el-table-column prop="phone" label="手机号" />
        <el-table-column prop="gender" label="性别" width="80">
          <template slot-scope="scope">
            {{scope.row.gender === 1 ? '男' : scope.row.gender === 2 ? '女' : '未知'}}
          </template>
        </el-table-column>
        <el-table-column prop="isAdmin" label="角色" width="100">
          <template slot-scope="scope">
            <el-tag :type="scope.row.isAdmin ? 'danger' : 'info'">{{scope.row.isAdmin ? '管理员' : '普通用户'}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="注册时间" width="180" />
        <el-table-column label="操作" width="180">
          <template slot-scope="scope">
            <el-button type="primary" size="small" @click="openEdit(scope.row)">编辑</el-button>
            <el-popconfirm
              title="确定删除该用户吗？其宠物/订单等数据将一并删除"
              confirm-button-text="确认删除"
              cancel-button-text="取消"
              @confirm="doDelete(scope.row)"
            >
              <el-button
                slot="reference"
                type="danger"
                size="small"
                :disabled="scope.row.isAdmin === 1"
                style="margin-left:6px;">
                删除
              </el-button>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 编辑弹窗 -->
    <el-dialog title="编辑用户" :visible.sync="dialogVisible" width="460px">
      <el-form label-width="80px">
        <el-form-item label="头像">
          <div style="display:flex;align-items:center;gap:16px">
            <el-avatar :size="64" :src="editForm.avatar || '/avatar.png'" />
            <el-upload
              :show-file-list="false"
              :http-request="uploadAvatar"
              :before-upload="beforeAvatarUpload"
            >
              <el-button size="small" type="primary">上传头像</el-button>
            </el-upload>
          </div>
        </el-form-item>
        <el-form-item label="昵称">
          <el-input v-model="editForm.nickname" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="editForm.gender">
            <el-radio :label="1">男</el-radio>
            <el-radio :label="2">女</el-radio>
            <el-radio :label="0">未知</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <span slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveEdit" :loading="saving">保存</el-button>
      </span>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/api/request'

export default {
  name: 'UserList',
  data() {
    return {
      list: [],
      loading: false,
      saving: false,
      dialogVisible: false,
      editForm: {}
    }
  },
  created() { this.load() },
  methods: {
    load() {
      this.loading = true
      request.get('/api/user/list').then(res => {
        this.list = res.data || []
      }).catch(() => {
        this.list = []
      }).finally(() => { this.loading = false })
    },
    openEdit(row) {
      this.editForm = { ...row }
      this.dialogVisible = true
    },
    beforeAvatarUpload(file) {
      const isImage = file.type.startsWith('image/')
      const isLt2M = file.size / 1024 / 1024 < 2
      if (!isImage) { this.$message.error('只能上传图片文件'); return false }
      if (!isLt2M) { this.$message.error('图片大小不能超过 2MB'); return false }
      return true
    },
    uploadAvatar(params) {
      request.uploadFile(params.file).then(res => {
        const data = res.data
        if (data.code === 200 && data.data && data.data.url) {
          this.editForm.avatar = data.data.url
          this.$message.success('头像上传成功')
        } else {
          this.$message.error('上传失败: ' + (data.msg || ''))
        }
      }).catch(() => {
        this.$message.error('上传失败，请检查网络')
      })
    },
    saveEdit() {
      this.saving = true
      request.put('/api/user/adminUpdate', this.editForm).then(() => {
        this.$message.success('保存成功')
        this.dialogVisible = false
        this.load()
      }).catch(() => {
        this.$message.error('保存失败')
      }).finally(() => { this.saving = false })
    },
    doDelete(row) {
      if (row.isAdmin === 1) {
        this.$message.error('不能删除管理员账号')
        return
      }
      request.delete(`/api/user/delete/${row.id}`).then(() => {
        this.$message.success('已删除')
        this.load()
      }).catch(() => {
        this.$message.error('删除失败')
      })
    }
  }
}
</script>
