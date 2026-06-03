<template>
  <div class="routes-page">
    <div class="page-header">
      <h1>班车线路管理</h1>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        新增线路
      </el-button>
    </div>

    <AdvancedFilterBar
      v-model="routeStore.filter"
      @filter="handleFilter"
      @reset="handleReset"
    />

    <BatchActionToolbar
      v-if="routeStore.selectedIds.length > 0 || routeStore.routes.length > 0"
      :selected-ids="routeStore.selectedIds"
      :total-items="routeStore.routes.length"
      @batch-action="handleBatchAction"
      @select-all="routeStore.selectAll()"
      @clear-selection="routeStore.clearSelection()"
    />

    <el-card shadow="hover">
      <el-table
        :data="routeStore.routes"
        v-loading="routeStore.loading"
        stripe
        @selection-change="handleSelectionChange"
        @row-click="handleRowClick"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column prop="routeCode" label="线路编号" width="120" sortable />
        <el-table-column prop="name" label="线路名称" min-width="200" show-overflow-tooltip />
        <el-table-column prop="startStation" label="起点站" width="140" />
        <el-table-column prop="endStation" label="终点站" width="140" />
        <el-table-column prop="totalStations" label="站点数" width="80" align="center" />
        <el-table-column prop="capacity" label="容量" width="80" align="center" />
        <el-table-column prop="currentLoadRate" label="满载率" width="100" align="center">
          <template #default="{ row }">
            <el-progress
              :percentage="Math.round(row.currentLoadRate * 100)"
              :color="getLoadRateColor(row.currentLoadRate)"
              :stroke-width="8"
            />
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
            <el-button text type="warning" size="small" @click.stop="handleStatusChange(row)">
              状态
            </el-button>
            <el-popconfirm
              title="确定删除该线路吗？"
              confirm-button-text="确定"
              cancel-button-text="取消"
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
      :title="`线路详情 - ${currentRoute?.name}`"
      :data="currentRoute || {}"
      :fields="detailFields"
    >
      <template #actions>
        <el-button @click="drawerVisible = false">关闭</el-button>
        <el-button type="primary" @click="handleEdit(currentRoute!)">编辑</el-button>
      </template>
    </DetailDrawer>

    <el-dialog
      v-model="dialogVisible"
      :title="isEditing ? '编辑线路' : '新增线路'"
      width="700px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <el-form-item label="线路名称" prop="name">
          <el-input v-model="formData.name" placeholder="请输入线路名称" />
        </el-form-item>
        <el-form-item label="线路编号" prop="routeCode">
          <el-input v-model="formData.routeCode" placeholder="自动生成或手动输入" />
        </el-form-item>
        <el-form-item label="起点站" prop="startStation">
          <el-input v-model="formData.startStation" placeholder="请输入起点站名称" />
        </el-form-item>
        <el-form-item label="终点站" prop="endStation">
          <el-input v-model="formData.endStation" placeholder="请输入终点站名称" />
        </el-form-item>
        <el-form-item label="途经站点数" prop="totalStations">
          <el-input-number v-model="formData.totalStations" :min="2" :max="20" />
        </el-form-item>
        <el-form-item label="预计时间(分)" prop="estimatedTime">
          <el-input-number v-model="formData.estimatedTime" :min="5" :max="120" />
        </el-form-item>
        <el-form-item label="车辆容量" prop="capacity">
          <el-input-number v-model="formData.capacity" :min="10" :max="100" />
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
import { Plus } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import AdvancedFilterBar from '@/components/Common/AdvancedFilterBar.vue'
import BatchActionToolbar from '@/components/Common/BatchActionToolbar.vue'
import StatusBadge from '@/components/Common/StatusBadge.vue'
import DetailDrawer from '@/components/Common/DetailDrawer.vue'
import { useBusRouteStore } from '@/stores/busRoute'
import { useAppStore } from '@/stores/app'
import type { BusRoute, FilterState } from '@/types'

const routeStore = useBusRouteStore()
const appStore = useAppStore()

const drawerVisible = ref(false)
const dialogVisible = ref(false)
const isEditing = ref(false)
const currentRoute = ref<BusRoute | null>(null)
const formRef = ref<FormInstance>()

const defaultFormData = {
  name: '',
  routeCode: '',
  startStation: '',
  endStation: '',
  totalStations: 5,
  estimatedTime: 30,
  capacity: 45,
  responsiblePerson: '',
  remarks: ''
}

const formData = reactive({ ...defaultFormData })

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入线路名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  startStation: [{ required: true, message: '请输入起点站', trigger: 'blur' }],
  endStation: [{ required: true, message: '请输入终点站', trigger: 'blur' }],
  responsiblePerson: [{ required: true, message: '请指定负责人', trigger: 'blur' }]
}

const detailFields = [
  { key: 'routeCode', label: '线路编号' },
  { key: 'name', label: '线路名称' },
  { key: 'startStation', label: '起点站' },
  { key: 'endStation', label: '终点站' },
  { key: 'totalStations', label: '站点数' },
  { key: 'estimatedTime', label: '预计时间(分钟)', formatter: (v: number) => `${v} 分钟` },
  { key: 'capacity', label: '车辆容量' },
  { key: 'currentLoadRate', label: '当前满载率', formatter: (v: number) => `${(v * 100).toFixed(1)}%` },
  { key: 'status', label: '状态', type: 'status' as const },
  { key: 'responsiblePerson', label: '负责人' },
  { key: 'createdAt', label: '创建时间', type: 'datetime' as const },
  { key: 'updatedAt', label: '更新时间', type: 'datetime' as const }
]

onMounted(() => {
  routeStore.fetchRoutes()
})

function handleFilter() {
  routeStore.fetchRoutes()
}

function handleReset() {
  routeStore.resetFilter()
  routeStore.fetchRoutes()
}

function handleSelectionChange(rows: BusRoute[]) {
  routeStore.selectedIds = rows.map(r => r.id)
}

function handleRowClick(row: BusRoute) {
  currentRoute.value = row
  drawerVisible.value = true
}

function handleCreate() {
  isEditing.value = false
  Object.assign(formData, defaultFormData)
  dialogVisible.value = true
}

function handleEdit(route: BusRoute) {
  isEditing.value = true
  currentRoute.value = route
  Object.assign(formData, {
    name: route.name,
    routeCode: route.routeCode,
    startStation: route.startStation,
    endStation: route.endStation,
    totalStations: route.totalStations,
    estimatedTime: route.estimatedTime,
    capacity: route.capacity,
    responsiblePerson: route.responsiblePerson,
    remarks: route.remarks
  })
  dialogVisible.value = true
  drawerVisible.value = false
}

async function handleSubmit() {
  if (!formRef.value) return

  await formRef.validate(async (valid) => {
    if (!valid) return

    try {
      if (isEditing.value && currentRoute.value) {
        await routeStore.updateRoute(currentRoute.value.id, formData)
        ElMessage.success('线路更新成功')
        appStore.addOperation({
          type: '更新',
          description: `更新了线路：${formData.name}`
        })
      } else {
        await routeStore.createRoute(formData)
        ElMessage.success('线路创建成功')
        appStore.addOperation({
          type: '创建',
          description: `创建了新线路：${formData.name}`
        })
      }

      dialogVisible.value = false
      routeStore.fetchRoutes()
    } catch (error) {
      ElMessage.error(`操作失败: ${error}`)
    }
  })
}

async function handleDelete(id: string) {
  await routeStore.deleteRoute(id)
  ElMessage.success('删除成功')
  appStore.addOperation({
    type: '删除',
    description: `删除了一条线路`
  })
}

function handleStatusChange(route: BusRoute) {
  console.log('Status change:', route)
}

async function handleBatchAction(action: string, ids: string[], reason?: string) {
  const targetStatusMap: Record<string, string> = {
    approve: 'confirmed',
    reject: 'rejected',
    archive: 'archived'
  }

  await routeStore.batchOperation({
    ids,
    action: action === 'delete' ? 'delete' : 'status_change',
    targetStatus: targetStatusMap[action],
    reason
  })

  ElMessage.success(`批量操作成功：${action}`)
  appStore.addOperation({
    type: '批量操作',
    description: `对${ids.length}条记录执行了${action}操作`
  })

  routeStore.fetchRoutes()
}

function getLoadRateColor(rate: number): string {
  if (rate >= 0.95) return '#f56c6c'
  if (rate >= 0.85) return '#e6a23c'
  if (rate >= 0.70) return '#409eff'
  return '#67c23a'
}
</script>

<style scoped>
.routes-page {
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
</style>
