<template>
  <div class="stations-page">
    <div class="page-header">
      <h1>候车站点管理</h1>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新增站点
      </el-button>
    </div>

    <AdvancedFilterBar
      v-model="stationStore.filter"
      @filter="handleFilter"
      @reset="handleReset"
    />

    <el-row :gutter="16" class="summary-cards">
      <el-col :xs="12" :sm="6">
        <MetricCard title="站点总数" :value="stationStore.totalStations" icon="Location" />
      </el-col>
      <el-col :xs="12" :sm="6">
        <MetricCard title="运营中" :value="stationStore.activeStations" icon="CircleCheck" />
      </el-col>
      <el-col :xs="12" :sm="6">
        <MetricCard title="总容量" :value="stationStore.totalCapacity" icon="UserFilled" />
      </el-col>
      <el-col :xs="12" :sm="6">
        <MetricCard title="当前排队" :value="stationStore.currentTotalQueue" icon="DataLine" />
      </el-col>
    </el-row>

    <el-card shadow="hover">
      <el-table
        :data="stationStore.stations"
        v-loading="stationStore.loading"
        stripe
        @row-click="handleRowClick"
      >
        <el-table-column prop="stationCode" label="站点编号" width="120" sortable />
        <el-table-column prop="name" label="站点名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="location" label="位置" min-width="200" show-overflow-tooltip />
        <el-table-column prop="maxCapacity" label="最大容量" width="100" align="center" />
        <el-table-column prop="currentQueueCount" label="当前排队" width="100" align="center">
          <template #default="{ row }">
            <span :class="{ 'over-capacity': row.currentQueueCount > row.maxCapacity * 0.9 }">
              {{ row.currentQueueCount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="averageWaitTime" label="平均候车(分)" width="110" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.averageWaitTime > 15" type="danger" size="small">
              {{ row.averageWaitTime }} 分钟
            </el-tag>
            <span v-else>{{ row.averageWaitTime }} 分钟</span>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <StatusBadge :status="row.status" />
          </template>
        </el-table-column>
        <el-table-column prop="responsiblePerson" label="负责人" width="100" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click.stop="handleEdit(row)">
              编辑
            </el-button>
            <el-button text type="success" size="small" @click.stop="handleViewQueue(row)">
              排队记录
            </el-button>
            <el-popconfirm
              title="确定删除该站点吗？"
              @confirm="handleDelete(row.id)"
            >
              <template #reference>
                <el-button text type="danger" size="small" @click.stop>删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="`站点详情 - ${currentStation?.name}`"
      :data="currentStation || {}"
      :fields="detailFields"
    >
      <template #actions>
        <el-button @click="drawerVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleEdit(currentStation!)">编辑</el-button>
      </template>
    </DetailDrawer>

    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑站点' : '新增站点'"
      width="650px"
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px">
        <el-form-item label="站点名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入站点名称" />
        </el-form-item>
        <el-form-item label="站点编号" prop="stationCode">
          <el-input v-model="formData.stationCode" placeholder="自动生成或手动输入" />
        </el-form-item>
        <el-form-item label="位置描述" prop="location">
          <el-input v-model="formData.location" placeholder="请输入详细位置" />
        </el-form-item>
        <el-form-item label="最大容量" prop="maxCapacity">
          <el-input-number v-model="formData.maxCapacity" :min="10" :max="500" />
        </el-form-item>
        <el-form-item label="负责人" prop="responsiblePerson">
          <el-input v-model="formData.responsiblePerson" placeholder="请指定负责人" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remarks" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Plus, CircleCheck, UserFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import AdvancedFilterBar from '@/components/Common/AdvancedFilterBar.vue'
import StatusBadge from '@/components/Common/StatusBadge.vue'
import MetricCard from '@/components/Common/MetricCard.vue'
import DetailDrawer from '@/components/Common/DetailDrawer.vue'
import { useStationStore } from '@/stores/station'
import { useAppStore } from '@/stores/app'
import type { Station } from '@/types'

const stationStore = useStationStore()
const appStore = useAppStore()

const drawerVisible = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const currentStation = ref<Station | null>(null)
const formRef = ref<FormInstance>()

const defaultFormData = {
  name: '',
  stationCode: '',
  location: '',
  maxCapacity: 100,
  responsiblePerson: '',
  remarks: ''
}

const formData = reactive({ ...defaultFormData })

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入站点名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  location: [{ required: true, message: '请输入位置', trigger: 'blur' }],
  responsiblePerson: [{ required: true, message: '请指定负责人', trigger: 'blur' }]
}

const detailFields = [
  { key: 'stationCode', label: '站点编号' },
  { key: 'name', label: '站点名称' },
  { key: 'location', label: '位置' },
  { key: 'maxCapacity', label: '最大容量' },
  { key: 'currentQueueCount', label: '当前排队人数' },
  { key: 'averageWaitTime', label: '平均候车时间(分钟)' },
  { key: 'status', label: '状态', type: 'status' as const },
  { key: 'responsiblePerson', label: '负责人' },
  { key: 'createdAt', label: '创建时间', type: 'datetime' as const }
]

onMounted(() => {
  stationStore.fetchStations()
})

function handleFilter() {
  stationStore.fetchStations()
}

function handleReset() {
  stationStore.updateFilter({})
  stationStore.fetchStations()
}

function handleRowClick(station: Station) {
  currentStation.value = station
  drawerVisible.value = true
}

function handleCreate() {
  isEditing.value = false
  Object.assign(formData, defaultFormData)
  dialogVisible.value = true
}

function handleEdit(station: Station) {
  isEditing.value = true
  currentStation.value = station
  Object.assign(formData, {
    name: station.name,
    stationCode: station.stationCode,
    location: station.location,
    maxCapacity: station.maxCapacity,
    responsiblePerson: station.responsiblePerson,
    remarks: station.remarks
  })
  dialogVisible.value = true
  drawerVisible.value = false
}

async function handleSubmit() {
  if (!formRef.value) return

  await formRef.validate(async (valid) => {
    if (!valid) return

    try {
      if (isEditing.value && currentStation.value) {
        await stationStore.updateStation(currentStation.value.id, formData)
        ElMessage.success('站点更新成功')
        appStore.addOperation({
          type: '更新',
          description: `更新了站点：${formData.name}`
        })
      } else {
        await stationStore.createStation(formData)
        ElMessage.success('站点创建成功')
        appStore.addOperation({
          type: '创建',
          description: `创建了新站点：${formData.name}`
        })
      }

      dialogVisible.value = false
      stationStore.fetchStations()
    } catch (error) {
      ElMessage.error(`操作失败: ${error}`)
    }
  })
}

async function handleDelete(id: string) {
  await stationStore.deleteStation(id)
  ElMessage.success('删除成功')
  appStore.addOperation({ type: '删除', description: '删除了一个站点' })
}

function handleViewQueue(station: Station) {
  console.log('View queue for:', station.name)
}
</script>

<style scoped>
.stations-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  color: #303133;
  margin: 0;
}

.summary-cards {
  margin-bottom: 20px;
}

.over-capacity {
  color: #f56c6c;
  font-weight: bold;
}
</style>
