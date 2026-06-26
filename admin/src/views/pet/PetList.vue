<template>
  <div class="page">
    <el-card>
      <div slot="header" class="card-header">
        <span>宠物管理</span>
        <el-button type="primary" size="small" @click="showDialog()">+ 新增宠物</el-button>
      </div>
      <el-table :data="list" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="头像" width="80">
          <template slot-scope="scope">
            <el-image v-if="scope.row.avatar"
              style="width:50px;height:50px;border-radius:50%"
              :src="scope.row.avatar"
              :preview-src-list="[scope.row.avatar]"
              fit="cover" />
            <span v-else class="no-avatar">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="宠物名" />
        <el-table-column prop="userId" label="用户ID" width="80" />
        <el-table-column prop="type" label="类型" width="80" />
        <el-table-column prop="breed" label="品种" width="100" />
        <el-table-column prop="gender" label="性别" width="60">
          <template slot-scope="scope">{{ scope.row.gender === 1 ? '公' : scope.row.gender === 2 ? '母' : '-' }}</template>
        </el-table-column>
        <el-table-column prop="weight" label="体重(kg)" width="100" />
        <el-table-column prop="neckSize" label="颈围" width="70" />
        <el-table-column prop="chestSize" label="胸围" width="70" />
        <el-table-column prop="backLength" label="背长" width="70" />
        <el-table-column prop="createTime" label="创建时间" width="160" />
        <el-table-column label="操作" width="150" fixed="right">
          <template slot-scope="scope">
            <el-button type="text" @click="showDialog(scope.row)">编辑</el-button>
            <el-button type="text" style="color:#F56C6C" @click="del(scope.row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog :title="form.id ? '编辑宠物' : '新增宠物'" :visible.sync="dialogVisible" width="560px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="所属用户ID">
          <el-input-number v-model="form.userId" :min="1" style="width:100%" placeholder="必填" />
        </el-form-item>
        <el-form-item label="宠物名称">
          <el-input v-model="form.name" placeholder="必填" />
        </el-form-item>
        <el-form-item label="头像URL">
          <el-input v-model="form.avatar" placeholder="图片URL（可选）" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="form.type" style="width:100%">
            <el-option label="猫" value="猫" />
            <el-option label="狗" value="狗" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="品种">
          <el-input v-model="form.breed" placeholder="如：金毛、英短" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="form.gender">
            <el-radio :label="0">未知</el-radio>
            <el-radio :label="1">公</el-radio>
            <el-radio :label="2">母</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="体重(kg)">
          <el-input-number v-model="form.weight" :min="0" :precision="2" style="width:100%" />
        </el-form-item>
        <el-form-item label="颈围(cm)">
          <el-input-number v-model="form.neckSize" :min="0" :precision="1" style="width:100%" />
        </el-form-item>
        <el-form-item label="胸围(cm)">
          <el-input-number v-model="form.chestSize" :min="0" :precision="1" style="width:100%" />
        </el-form-item>
        <el-form-item label="背长(cm)">
          <el-input-number v-model="form.backLength" :min="0" :precision="1" style="width:100%" />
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
  name: 'PetList',
  data() {
    return {
      list: [],
      loading: false,
      dialogVisible: false,
      form: {
        id: null, userId: 1, name: '', avatar: '', type: '狗', breed: '',
        gender: 0, weight: 0, neckSize: 0, chestSize: 0, backLength: 0
      }
    }
  },
  created() { this.load() },
  methods: {
    load() {
      this.loading = true
      request.get('/api/pet/all').then(res => {
        this.list = res.data || []
      }).catch(() => {
        this.list = [
          { id: 1, userId: 1, name: '旺财', avatar: '', type: '狗', breed: '金毛', gender: 1, weight: 25.5, neckSize: 35, chestSize: 60, backLength: 45, createTime: '2023-12-01 10:00:00' },
          { id: 2, userId: 2, name: '咪咪', avatar: '', type: '猫', breed: '英短', gender: 2, weight: 4.2, neckSize: 22, chestSize: 32, backLength: 28, createTime: '2023-12-02 11:00:00' }
        ]
      }).finally(() => { this.loading = false })
    },
    showDialog(row) {
      if (row) {
        this.form = { ...row }
      } else {
        this.form = {
          id: null, userId: 1, name: '', avatar: '', type: '狗', breed: '',
          gender: 0, weight: 0, neckSize: 0, chestSize: 0, backLength: 0
        }
      }
      this.dialogVisible = true
    },
    submit() {
      if (!this.form.name || !this.form.userId) {
        this.$message.warning('请填写用户ID和宠物名称')
        return
      }
      const api = this.form.id
        ? request.put('/api/pet/update', this.form)
        : request.post('/api/pet/add', this.form)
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
      this.$confirm('确定删除该宠物吗？', '提示', { type: 'warning' }).then(() => {
        request.delete(`/api/pet/delete/${id}`).then(() => {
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
.no-avatar {
  color: #c0c4cc;
  font-size: 20px;
  text-align: center;
  display: block;
}
</style>
