<template>
  <div class="temp-bus-page">
    <div class="page-header">
      <div>
        <h1>临时加车规则沙盒</h1>
        <p class="subtitle">模拟和安排临时加车方案，支持即时预览效果</p>
      </div>
      <el-button type="primary" @click="handleRequest">
        <el-icon><Plus /></el-icon>
        新增加车申请
      </el-button>
    </div>

    <el-row :gutter="16" class="metrics-row">
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="总申请数"
          :value="tempBusStore.totalRecords"
          icon="Document"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="待处理"
          :value="tempBusStore.pendingRecords"
          icon="Clock"
          subtitle="待审批/待发车"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="已完成"
          :value="tempBusStore.completedRecords"
          icon="CircleCheck"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="已增容量"
          :value="tempBusStore.totalAddedCapacity"
          icon="UserFilled"
          subtitle="累计增加座位数"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover" style="margin-bottom: 20px;">
          <template #header>
            <div class="card-header">
              <span>加车申请列表</span>
              <el-radio-group v-model="statusFilter" size="small" @change="handleFilterChange">
                <el-radio-button value="">全部</el-radio-button>
                <el-radio-button value="requested">申请中</el-radio-button>
                <el-radio-button value="approved">已批准</el-radio-button>
                <el-radio-button value="dispatched">已派车</el-radio-button>
                <el-radio-button value="completed">已完成</el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <el-table :data="filteredRecords" v-loading="tempBusStore.loading" stripe>
            <el-table-column prop="tempBusCode" label="编号" width="130" />
            <el-table-column label="线路" width="100">
              <template #default="{ row }">
                {{ getRouteName(row.originalRouteId) }}
              </template>
            </el-table-column>
            <el-table-column prop="reason" label="原因" min-width="200" show-overflow-tooltip />
            <el-table-column prop="addedCapacity" label="增加容量" width="100" align="center">
              <template #default="{ row }">
                <strong>{{ row.addedCapacity }} 人</strong>
              </template>
            </el-table-column>
            <el-table-column prop="priority" label="优先级" width="90" align="center">
              <template #default="{ row }">
                <el-tag
                  :type="getPriorityTag(row.priority)"
                  size="small"
                  effect="dark"
                >
                  {{ getPriorityName(row.priority) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="status" label="状态" width="100" align="center">
              <template #default="{ row }">
                <StatusBadge :status="row.status" size="small" />
              </template>
            </el-table-column>
            <el-table-column prop="requestTime" label="申请时间" width="170" sortable />
            <el-table-column prop="scheduledDeparture" label="计划发车" width="170" />
            <el-table-column label="操作" width="220" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status === 'requested'"
                  text type="success" size="small"
                  @click="handleApprove(row)"
                >
                  批准
                </el-button>
                <el-button
                  v-if="row.status === 'approved'"
                  text type="primary" size="small"
                  @click="handleDispatch(row)"
                >
                  派车
                </el-button>
                <el-button
                  v-if="row.status === 'dispatched'"
                  text type="success" size="small"
                  @click="handleComplete(row)"
                >
                  完成
                </el-button>
                <el-button text type="info" size="small" @click="viewDetail(row)">
                  详情
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-card>

        <el-card shadow="hover">
          <template #header>
            <span>规则配置与管理</span>
          </template>

          <RuleBuilder
            title="自动加车规则配置"
            :initial-conditions="ruleConditions"
            :initial-actions="ruleActions"
            :initial-priority="3"
            @save="handleSaveRule"
            @test="handleTestRule"
            @cancel="() => {}"
          />

          <el-divider />

          <div v-if="testResult" class="test-result">
            <h4>规则测试结果预览</h4>
            <el-alert
              :title="testResult.shouldAddBus ? '触发加车建议' : '未触发加车条件'"
              :type="testResult.shouldAddBus ? 'warning' : 'success'"
              show-icon
              :closable="false"
            >
              <p>{{ testResult.reason }}</p>
              <p v-if="testResult.recommendedCount > 0">
                建议增加车辆数：<strong>{{ testResult.recommendedCount }}</strong> 辆
              </p>
            </el-alert>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <ChartWidget
          title="加车优先级分布"
          :chart-option="priorityChartOption"
        />

        <el-card shadow="hover" style="margin-top: 20px;">
          <template #header>
            <span>实时预览 - 加车效果模拟</span>
          </template>

          <div class="simulation-panel">
            <el-form label-position="top" size="default">
              <el-form-item label="当前排队人数">
                <el-input-number v-model="simParams.queueCount" :min="0" :max="500" style="width: 100%" />
              </el-form-item>
              <el-form-item label="当前运力(人)">
                <el-input-number v-model="simParams.currentCapacity" :min="0" :max="300" style="width: 100%" />
              </el-form-item>
              <el-form-item label="拟增加容量(人)">
                <el-input-number v-model="simParams.addCapacity" :min="10" :max="200" style="width: 100%" />
              </el-form-item>
            </el-form>

            <div class="sim-result">
              <div class="sim-before">
                <span class="label">加车前满载率：</span>
                <el-progress
                  :percentage="beforeLoadRate"
                  :color="getLoadColor(beforeLoadRate)"
                  :stroke-width="12"
                />
              </div>
              <div class="sim-after">
                <span class="label">加车后满载率：</span>
                <el-progress
                  :percentage="afterLoadRate"
                  :color="getLoadColor(afterLoadRate)"
                  :stroke-width="12"
                />
              </div>
              <div class="improvement">
                <el-statistic
                  title="改善幅度"
                  :value="improvement"
                  suffix="%"
                  :value-style="{ color: improvement > 0 ? '#67c23a' : '#f56c6c', fontSize: '18px' }"
                />
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <DetailDrawer
      v-model:visible="detailDrawerVisible"
      :title="`加车详情 - ${currentRecord?.name}`"
      :data="currentRecord || {}"
      :fields="detailFields"
    >
      <template #actions>
        <el-button @click="detailDrawerVisible = false">关闭</el-button>
      </template>
    </DetailDrawer>

    <el-dialog v-model="requestDialogVisible" title="新增加车申请" width="650px" destroy-on-close>
      <el-form ref="formRef" :model="requestForm" :rules="formRules" label-width="120px">
        <el-form-item label="所属线路" prop="originalRouteId">
          <el-select v-model="requestForm.originalRouteId" placeholder="选择线路" style="width: 100%">
            <el-option
              v-for="r in routes"
              :key="r.id"
              :label="r.name"
              :value="r.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="加车原因" prop="reason">
          <el-input v-model="requestForm.reason" type="textarea" :rows="3" placeholder="请详细说明加车原因" />
        </el-form-item>
        <el-form-item label="增加容量" prop="addedCapacity">
          <el-input-number v-model="requestForm.addedCapacity" :min="10" :max="100" style="width: 100%" />
        </el-form-item>
        <el-form-item label="优先级" prop="priority">
          <el-select v-model="requestForm.priority" style="width: 100%">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="urgent" />
          </el-select>
        </el-form-item>
        <el-form-item label="计划发车时间" prop="scheduledDeparture">
          <el-date-picker
            v-model="requestForm.scheduledDeparture"
            type="datetime"
            placeholder="选择时间"
            format="YYYY-MM-DD HH:mm"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="requestDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRequest">提交申请</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus, Document, Clock, CircleCheck, UserFilled } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import MetricCard from '@/components/Common/MetricCard.vue'
import ChartWidget from '@/components/Common/ChartWidget.vue'
import StatusBadge from '@/components/Common/StatusBadge.vue'
import DetailDrawer from '@/components/Common/DetailDrawer.vue'
import RuleBuilder from '@/components/Common/RuleBuilder.vue'
import { useTempBusStore } from '@/stores/tempBus'
import { useBusRouteStore } from '@/stores/busRoute'
import { useAppStore } from '@/stores/app'

const tempBusStore = useTempBusStore()
const routeStore = useBusRouteStore()
const appStore = useAppStore()

const statusFilter = ref('')
const detailDrawerVisible = ref(false)
const requestDialogVisible = ref(false)
const formRef = ref<FormInstance>()
const currentRecord = ref<any>(null)
const testResult = ref<any>(null)

const simParams = reactive({
  queueCount: 185,
  currentCapacity: 45,
  addCapacity: 50
})

const ruleConditions = [
  { id: '1', field: 'queueCount', operator: 'gt', value: '150' },
  { id: '2', field: 'loadRate', operator: 'gte', value: '0.9' }
]

const ruleActions = {
  notifyDispatcher: true,
  autoCreateRequest: true,
  createException: false
}

const defaultRequestForm = {
  originalRouteId: '',
  reason: '',
  addedCapacity: 45,
  priority: 'medium',
  scheduledDeparture: ''
}

const requestForm = reactive({ ...defaultRequestForm })

const formRules: FormRules = {
  originalRouteId: [{ required: true, message: '请选择线路', trigger: 'change' }],
  reason: [
    { required: true, message: '请填写加车原因', trigger: 'blur' },
    { min: 5, max: 200, message: '长度在 5 到 200 个字符', trigger: 'blur' }
  ],
  addedCapacity: [{ required: true, message: '请输入增加容量', trigger: 'blur' }],
  priority: [{ required: true, message: '请选择优先级', trigger: 'change' }],
  scheduledDeparture: [{ required: true, message: '请选择计划发车时间', trigger: 'change' }]
}

const routes = computed(() => routeStore.routes)
const filteredRecords = computed(() => {
  if (!statusFilter.value) return tempBusStore.records
  return tempBusStore.records.filter(r => r.status === statusFilter.value)
})

const priorityChartOption = computed(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
  series: [{
    type: 'pie',
    radius: ['40%', '70%'],
    data: [
      { value: getPriorityCount('low'), name: '低优先级', itemStyle: { color: '#909399' } },
      { value: getPriorityCount('medium'), name: '中优先级', itemStyle: { color: '#409eff' } },
      { value: getPriorityCount('high'), name: '高优先级', itemStyle: { color: '#e6a23c' } },
      { value: getPriorityCount('urgent'), name: '紧急', itemStyle: { color: '#f56c6c' } }
    ]
  }]
}))

const beforeLoadRate = computed(() => {
  if (simParams.currentCapacity === 0) return 0
  return Math.min(100, Math.round((simParams.queueCount / simParams.currentCapacity) * 100))
})

const afterLoadRate = computed(() => {
  const totalCapacity = simParams.currentCapacity + simParams.addCapacity
  if (totalCapacity === 0) return 0
  return Math.min(100, Math.round((simParams.queueCount / totalCapacity) * 100))
})

const improvement = computed(() => beforeLoadRate.value - afterLoadRate.value)

const detailFields = [
  { key: 'tempBusCode', label: '申请编号' },
  { key: 'originalRouteId', label: '原线路ID' },
  { key: 'reason', label: '加车原因' },
  { key: 'addedCapacity', label: '增加容量' },
  { key: 'priority', label: '优先级' },
  { key: 'status', label: '状态', type: 'status' as const },
  { key: 'requestTime', label: '申请时间', type: 'datetime' as const },
  { key: 'scheduledDeparture', label: '计划发车', type: 'datetime' as const },
  { key: 'approvedBy', label: '审批人' },
  { key: 'actualDeparture', label: '实际发车', type: 'datetime' as const }
]

onMounted(async () => {
  await Promise.all([
    routeStore.fetchRoutes(),
    tempBusStore.fetchRecords()
  ])
})

function handleFilterChange() {
  // Filter is handled by computed property
}

function getRouteName(routeId: string): string {
  const route = routes.value.find(r => r.id === routeId)
  return route?.name || routeId
}

function getPriorityTag(priority: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, any> = { low: 'info', medium: '', high: 'warning', urgent: 'danger' }
  return map[priority] || ''
}

function getPriorityName(priority: string): string {
  const map: Record<string, string> = { low: '低', medium: '中', high: '高', urgent: '紧急' }
  return map[priority] || priority
}

function getPriorityCount(priority: string): number {
  return tempBusStore.records.filter(r => r.priority === priority).length
}

function getLoadColor(rate: number): string {
  if (rate >= 95) return '#f56c6c'
  if (rate >= 85) return '#e6a23c'
  if (rate >= 70) return '#409eff'
  return '#67c23a'
}

async function handleApprove(record: any) {
  try {
    await tempBusStore.approveRecord(record.id, '后勤主任')
    ElMessage.success('已批准')
    appStore.addOperation({ type: '审批', description: `批准了加车申请 ${record.tempBusCode}` })
    tempBusStore.fetchRecords()
  } catch (error) {
    ElMessage.error(`操作失败: ${error}`)
  }
}

async function handleDispatch(record: any) {
  try {
    await tempBusStore.dispatchRecord(record.id)
    ElMessage.success('已派车')
    appStore.addOperation({ type: '调度', description: `为 ${record.tempBusCode} 派发了车辆` })
    tempBusStore.fetchRecords()
  } catch (error) {
    ElMessage.error(`操作失败: ${error}`)
  }
}

async function handleComplete(record: any) {
  try {
    await tempBusStore.completeRecord(record.id)
    ElMessage.success('已完成')
    appStore.addOperation({ type: '完成', description: `${record.tempBusCode} 任务完成` })
    tempBusStore.fetchRecords()
  } catch (error) {
    ElMessage.error(`操作失败: ${error}`)
  }
}

function viewDetail(record: any) {
  currentRecord.value = record
  detailDrawerVisible.value = true
}

function handleRequest() {
  Object.assign(requestForm, defaultRequestForm)
  requestDialogVisible.value = true
}

async function submitRequest() {
  if (!formRef.value) return

  await formRef.validate(async (valid) => {
    if (!valid) return

    try {
      await tempBusStore.createRecord(requestForm)
      ElMessage.success('申请提交成功')
      requestDialogVisible.value = false
      tempBusStore.fetchRecords()

      appStore.addOperation({
        type: '创建',
        description: `提交了临时加车申请`
      })
    } catch (error) {
      ElMessage.error(`操作失败: ${error}`)
    }
  })
}

function handleSaveRule(conditions: any[], actions: any, priority: number) {
  console.log('Save rule:', { conditions, actions, priority })
  ElMessage.success('规则保存成功')
  appStore.addOperation({
    type: '配置',
    description: `保存了自动加车规则（优先级：${priority}）`
  })
}

function handleTestRule(conditions: any[], actions: any, priority: number) {
  testResult.value = tempBusStore.calculateRecommendation(
    simParams.queueCount,
    simParams.currentCapacity,
    15,
    0.87
  )

  appStore.addOperation({
    type: '测试',
    description: '测试了自动加车规则'
  })
}
</script>

<style scoped>
.temp-bus-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
}

.page-header h1 {
  font-size: 24px;
  color: #303133;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: #909399;
  margin: 0;
}

.metrics-row {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.simulation-panel {
  padding: 10px 0;
}

.sim-result {
  margin-top: 20px;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
}

.sim-before,
.sim-after {
  margin-bottom: 12px;
}

.label {
  font-size: 13px;
  color: #606266;
  display: block;
  margin-bottom: 6px;
}

.improvement {
  text-align: center;
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.test-result {
  margin-top: 20px;
}

.test-result h4 {
  margin-bottom: 12px;
  color: #303133;
}
</style>
