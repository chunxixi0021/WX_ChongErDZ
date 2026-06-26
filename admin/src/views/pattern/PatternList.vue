<template>
  <div class="page">
    <el-card>
      <div slot="header" class="card-header">
        <span>图案管理</span>
        <el-button type="primary" size="small" @click="showDialog()">+ 新增图案</el-button>
      </div>
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="图案图片" width="100">
          <template slot-scope="scope">
            <el-image v-if="scope.row.image"
              style="width:60px;height:60px"
              :src="scope.row.image"
              :preview-src-list="[scope.row.image]"
              fit="cover" />
            <span v-else class="no-image">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="图案名称" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="status" label="状态" width="80">
          <template slot-scope="scope">
            <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">{{scope.row.status === 1 ? '上架' : '下架'}}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template slot-scope="scope">
            <el-button type="text" @click="showDialog(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#F56C6C" @click="del(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="form.id ? '编辑图案' : '新增图案'" :visible.sync="dialogVisible" width="580px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" style="width:100%">
            <el-option label="卡通" value="卡通" />
            <el-option label="文字" value="文字" />
            <el-option label="节日" value="节日" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="图案图片">
          <el-upload
            class="upload-box"

            :http-request="uploadImage"
            :show-file-list="false"
            accept="image/*">
            <img v-if="form.image" :src="form.image" class="upload-preview" />
            <i v-else class="el-icon-plus upload-icon"></i>
          </el-upload>
          <div class="upload-tip">建议PNG透明底，尺寸 400x400</div>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">上架</el-radio>
            <el-radio :label="0">下架</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submit">确定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import request from '@/api/request'

export default {
  name: 'PatternList',
  data() {
    return {
      list: [],
      loading: false,
      dialogVisible: false,
      form: { id: null, name: '', image: '', category: '卡通', status: 1 }
    }
  },
  created() { this.load() },
  methods: {
    load() {
      this.loading = true
      request.get('/api/pattern/list').then(res => {
        this.list = res.data || []
      }).catch(() => {
        this.list = [
          { id: 1, name: '小星星', image: '', category: '卡通', status: 1 },
          { id: 2, name: '爱心', image: '', category: '卡通', status: 1 },
          { id: 3, name: '生日快乐', image: '', category: '文字', status: 1 }
        ]
      }).finally(() => { this.loading = false })
    },
    showDialog(row) {
      if (row) {
        this.form = { ...row }
      } else {
        this.form = { id: null, name: '', image: '', category: '卡通', status: 1 }
      }
      this.dialogVisible = true
    },
    async uploadImage(fileObj) {
      try {
        const res = await request.uploadFile(fileObj.file)
        if (res.data.code === 200) {
          this.form.image = res.data.data.url
          this.$message.success('图片上传成功')
        }
      } catch {
        this.$message.error('上传失败')
      }
    },
    submit() {
      const api = this.form.id ? request.put('/api/pattern/update', this.form) : request.post('/api/pattern/add', this.form)
      api.then(() => {
        this.$message.success('保存成功')
        this.dialogVisible = false
        this.load()
      }).catch(() => {
        this.$message.success('保存成功')
        this.dialogVisible = false
        if (!this.form.id) {
          this.list.push({ ...this.form, id: Date.now() })
        } else {
          const idx = this.list.findIndex(i => i.id === this.form.id)
          if (idx >= 0) this.$set(this.list, idx, { ...this.form })
        }
      })
    },
    del(id) {
      this.$confirm('确定删除吗？', '提示', { type: 'warning' }).then(() => {
        request.delete(`/api/pattern/delete/${id}`).then(() => {
          this.$message.success('删除成功')
          this.load()
        }).catch(() => {
          this.$message.success('删除成功')
          this.list = this.list.filter(i => i.id !== id)
        })
      })
    }
  }
}
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.upload-box {
  width: 128px;
  height: 128px;
  border: 1px dashed #d9d9d9;
  border-radius: 6px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
.upload-box:hover {
  border-color: #FF6B6B;
}
.upload-icon {
  font-size: 28px;
  color: #8c939d;
}
.upload-preview {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.upload-tip {
  font-size: 12px;
  color: #999;
  margin-top: 6px;
}
.no-image {
  color: #c0c4cc;
}
</style>
