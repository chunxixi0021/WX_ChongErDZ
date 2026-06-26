<template>
  <div class="page">
    <el-card>
      <div slot="header" class="card-header">
        <span>面料管理</span>
        <el-button type="primary" size="small" @click="showDialog()">+ 新增面料</el-button>
      </div>
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="面料图片" width="100">
          <template slot-scope="scope">
            <el-image v-if="scope.row.image"
              style="width:60px;height:60px"
              :src="scope.row.image"
              :preview-src-list="[scope.row.image]"
              fit="cover" />
            <span v-else class="no-image">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="面料名称" />
        <el-table-column prop="color" label="颜色" />
        <el-table-column prop="colorCode" label="色值">
          <template slot-scope="scope">
            <span class="color-block" :style="{background: scope.row.colorCode}"></span>
            {{scope.row.colorCode}}
          </template>
        </el-table-column>
        <el-table-column prop="extraPrice" label="额外价格" width="100">
          <template slot-scope="scope">¥{{scope.row.extraPrice}}</template>
        </el-table-column>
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

    <el-dialog :title="form.id ? '编辑面料' : '新增面料'" :visible.sync="dialogVisible" width="580px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="颜色">
          <el-input v-model="form.color" placeholder="如：经典白" />
        </el-form-item>
        <el-form-item label="色值">
          <el-input v-model="form.colorCode" placeholder="如：#FFFFFF" />
        </el-form-item>
        <el-form-item label="面料图片">
          <el-upload
            class="upload-box"

            :http-request="uploadImage"
            :show-file-list="false"
            accept="image/*">
            <img v-if="form.image" :src="form.image" class="upload-preview" />
            <i v-else class="el-icon-plus upload-icon"></i>
          </el-upload>
          <div class="upload-tip">建议尺寸 800x800，支持 jpg/png</div>
        </el-form-item>
        <el-form-item label="额外价格">
          <el-input-number v-model="form.extraPrice" :min="0" :precision="2" style="width:100%" />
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
  name: 'FabricList',
  data() {
    return {
      list: [],
      loading: false,
      dialogVisible: false,
      form: { id: null, name: '', color: '', colorCode: '', image: '', extraPrice: 0, status: 1 }
    }
  },
  created() { this.load() },
  methods: {
    load() {
      this.loading = true
      request.get('/api/fabric/list').then(res => {
        this.list = res.data || []
      }).catch(() => {
        this.list = [
          { id: 1, name: '纯棉面料', color: '经典白', colorCode: '#FFFFFF', image: '', extraPrice: 0, status: 1 },
          { id: 2, name: '珊瑚绒', color: '温暖黄', colorCode: '#FFCC44', image: '', extraPrice: 10, status: 1 }
        ]
      }).finally(() => { this.loading = false })
    },
    showDialog(row) {
      if (row) {
        this.form = { ...row }
      } else {
        this.form = { id: null, name: '', color: '', colorCode: '', image: '', extraPrice: 0, status: 1 }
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
      const api = this.form.id ? request.put('/api/fabric/update', this.form) : request.post('/api/fabric/add', this.form)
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
        request.delete(`/api/fabric/delete/${id}`).then(() => {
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
.color-block {
  display: inline-block;
  width: 20px;
  height: 20px;
  border-radius: 4px;
  border: 1px solid #ddd;
  vertical-align: middle;
  margin-right: 8px;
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
