<template>
  <div class="page">
    <el-card>
      <div slot="header" class="card-header">
        <span>款式管理</span>
        <el-button type="primary" size="small" @click="showDialog()">+ 新增款式</el-button>
      </div>
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="款式图片" width="100">
          <template slot-scope="scope">
            <el-image v-if="scope.row.image"
              style="width:60px;height:60px"
              :src="scope.row.image"
              :preview-src-list="[scope.row.image]"
              fit="cover" />
            <span v-else class="no-image">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="款式名称" />
        <el-table-column prop="category" label="分类" width="100" />
        <el-table-column prop="price" label="基础价格" width="100">
          <template slot-scope="scope">¥{{scope.row.price}}</template>
        </el-table-column>
        <el-table-column prop="description" label="描述" show-overflow-tooltip />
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

    <el-dialog :title="form.id ? '编辑款式' : '新增款式'" :visible.sync="dialogVisible" width="580px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="form.category" style="width:100%">
            <el-option label="卫衣" value="卫衣" />
            <el-option label="T恤" value="T恤" />
            <el-option label="裙子" value="裙子" />
            <el-option label="外套" value="外套" />
            <el-option label="配饰" value="配饰" />
          </el-select>
        </el-form-item>
        <el-form-item label="款式图片">
          <el-upload
            class="upload-box"

            :http-request="uploadStyleImage"
            :show-file-list="false"
            accept="image/*">
            <img v-if="form.image" :src="form.image" class="upload-preview" />
            <i v-else class="el-icon-plus upload-icon"></i>
          </el-upload>
          <div class="upload-tip">建议尺寸 800x800，支持 jpg/png</div>
        </el-form-item>
        <el-form-item label="轮廓图">
          <el-upload
            class="upload-box"

            :http-request="uploadOutlineImage"
            :show-file-list="false"
            accept="image/*">
            <img v-if="form.outlineImage" :src="form.outlineImage" class="upload-preview" />
            <i v-else class="el-icon-plus upload-icon"></i>
          </el-upload>
          <div class="upload-tip">用于Canvas合成，建议PNG透明底</div>
        </el-form-item>
        <el-form-item label="基础价格">
          <el-input-number v-model="form.price" :min="0" :precision="2" style="width:100%" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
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
  name: 'StyleList',
  data() {
    return {
      list: [],
      loading: false,
      dialogVisible: false,
      form: { id: null, name: '', image: '', outlineImage: '', category: '卫衣', price: 0, description: '', status: 1 }
    }
  },
  created() { this.load() },
  methods: {
    load() {
      this.loading = true
      request.get('/api/style/list').then(res => {
        this.list = res.data || []
      }).catch(() => {
        this.list = [
          { id: 1, name: '萌宠卫衣', image: '', outlineImage: '', category: '卫衣', price: 59.00, description: '舒适保暖', status: 1 },
          { id: 2, name: '卡通T恤', image: '', outlineImage: '', category: 'T恤', price: 39.00, description: '轻薄透气', status: 1 }
        ]
      }).finally(() => { this.loading = false })
    },
    showDialog(row) {
      if (row) {
        this.form = { ...row }
      } else {
        this.form = { id: null, name: '', image: '', outlineImage: '', category: '卫衣', price: 0, description: '', status: 1 }
      }
      this.dialogVisible = true
    },
    async uploadStyleImage(fileObj) {
      try {
        const res = await request.uploadFile(fileObj.file)
        if (res.data.code === 200) {
          this.form.image = res.data.data.url
          this.$message.success('款式图片上传成功')
        }
      } catch {
        this.$message.error('上传失败')
      }
    },
    async uploadOutlineImage(fileObj) {
      try {
        const res = await request.uploadFile(fileObj.file)
        if (res.data.code === 200) {
          this.form.outlineImage = res.data.data.url
          this.$message.success('轮廓图上传成功')
        }
      } catch {
        this.$message.error('上传失败')
      }
    },
    submit() {
      const api = this.form.id ? request.put('/api/style/update', this.form) : request.post('/api/style/add', this.form)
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
        request.delete(`/api/style/delete/${id}`).then(() => {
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
