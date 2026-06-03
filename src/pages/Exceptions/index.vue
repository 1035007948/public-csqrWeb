<template>
  <div class="exceptions-page">
    <div class="page-header">
      <div>
        <h1>排队超容量异常分诊队列</h1>
        <p class="subtitle">监控、诊断和处理所有异常事件，确保及时响应</p>
      </div>
      <el-button type="primary" @click="handleCreateException">
        <el-icon><Plus /></el-icon>
        创建异常记录
      </el-button>
    </div>

    <el-row :gutter="16" class="metrics-row">
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="异常总数"
          :value="exceptionStore.totalEvents"
          icon="Warning"
          :trend="12.5"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="待处理"
          :value="exceptionStore.openEvents"
          icon="Clock"
          tooltip="需要立即处理的开放异常"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="严重/紧急"
          :value="exceptionStore.criticalEvents"
          icon="WarningFilled"
          subtitle="需要升级处理的异常"
        />
      </el-col>
      <el-col :xs="24" :sm="6">
        <MetricCard
          title="今日已解决"
          :value="exceptionStore.resolvedToday"
          icon="CircleCheck"
          :trend="-8.3"
        />
      </elCol>
    </el-row>

    <AdvancedFilterBar
      v-model="exceptionStore.filter"
      @filter="handleFilter"
      @reset="handleReset"
    />

    <el-row :gutter="16">
      <el-col :xs="24" :lg="16">
        <el-card shadow="hover">
          <template #header>
            <div class="card-header">
              <span>异常事件队列</span>
              <el-radio-group v-model="severityFilter" size="small" @change="handleSeverityFilter">
                <el-radio-button value="">全部</el-radio-button>
                <el-radio-button value="critical">紧急</el-radio-button>
                <el-radio-button value="high">高</el-radio-button>
                <el-radio-button value="medium">中</el-radio-button>
                <el-radio-button value="low">低</el-radio-button>
              </el-radio-group>
            </div>
          </template>

          <el-table
            :data="filteredEvents"
            v-loading="exceptionStore.loading"
            stripe
            :row-class-name="getRowClassName"
          >
            <el-table-column prop="exceptionCode" label="编号" width="120" />
            <el-table-column prop="name" label="异常名称" min-width="180" show-overflow-tooltip />
            <el-table-column prop="eventType" label="类型" width="120">
              <template #default="{ row }">
                <el-tag :type="getTypeTag(row.eventType)" size="small">
                  {{ getTypeName(row.eventType) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="severity" label="严重程度" width="90" align="center">
              <template #default="{ row }">
                <el-tag
                  :type="getSeverityTag(row.severity)"
                  size="small"
                  effect="dark"
                >
                  {{ getSeverityName(row.severity) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="triggerField" label="触发字段" width="110" />
            <el-table-column label="阈值/实际值" width="140" align="center">
              <template #default="{ row }">
                <span>{{ row.threshold }} / </span>
                <strong :class="{ 'exceeded': row.actualValue > row.threshold }">
                  {{ row.actualValue }}
                </strong>
              </template>
            </el-table-column>
            <el-table-column prop="assignee" label="处理人" width="100" />
            <el-table-column prop="deadline" label="截止时间" width="160" />
            <el-table-column prop="status" label="状态" width="100" align="center">
              <template #default="{ row }">
                <StatusBadge :status="row.status" size="small" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="{ row }">
                <el-button
                  v-if="row.status !== 'resolved' && row.status !== 'escalated'"
                  text type="success" size="small"
                  @click="handleResolve(row)"
                >
                  解决
                </el-button>
                <el-button
                  v-if="row.status === 'open'"
                  text type="warning" size="small"
                  @click="handleEscalate(row)"
                >
                  升级
                </el-button>
                <el-button text type="primary" size="small" @click="viewTimeline(row)">
                  时间线
                </el-button>
              </template>
            </el-table-column>
          </el-table        </el-card>
      </el-col>

      <el-col :xs="24" :lg="8">
        <ChartWidget
          title="异常类型分布"
          :chart-option="eventTypeChartOption"
        />

        <el-card shadow="hover" style="margin-top: 20px;">
          <template #header>
            <span>异常处理SLA</span>
          </template>

          <div class="sla-stats">
            <div class="sla-item">
              <div class="sla-label">平均响应时间</div>
              <div class="sla-value good">2.3 小时</div>
            </div>
            <div class="sla-item">
              <div class="sla-label">平均解决时间</div>
              <div class="sla-value warning">6.8 小时</div>
            </div>
            <div class="sla-item">
              <div class="sla-label">SLA达成率</div>
              <div class="sla-value good">87.5%</div>
            </div>
            <div class="sla-item">
              <div class="sla-label">升级处理占比</div>
              <div class="sla-value danger">15.2%</div>
            </div>
          </div>
        </el-card>

        <el-card shadow="hover" style="margin-top: 20px;">
          <template #header>
            <span>快速诊断工具</span>
          </template>

          <div class="diagnostic-tool">
            <el-form label-position="top" size="default">
              <el-form-item label="排队人数">
                <el-input-number v-model="diagParams.queueCount" :min="0" :max="500" style="width: 100%" />
              </el-form-item>
              <el-form-item label="站点容量">
                <el-input-number v-model="diagParams.capacity" :min="10" :max="300" style="width: 100%" />
              </el-form-item>
              <el-form-item label="超载阈值(%)">
                <el-slider v-model="diagParams.threshold" :min="50" :max="100" :format-tooltip="(val: number) => `${val}%`" />
              </el-form-item>
            </el-form>

            <el-button type="primary" style="width: 100%; margin-top: 12px" @click="runDiagnostic">
              运行诊断
            </el-button>

            <div v-if="diagnosticResult" class="diag-result" :class="diagnosticResult.isOverCapacity ? 'warning' : 'success'">
              <div class="result-title">
                {{ diagnosticResult.isOverCapacity ? '⚠️ 超载预警' : '✅ 容量正常' }}
              </div>
              <div class="result-detail">
                当前使用率：<strong>{{ diagnosticResult.percentage.toFixed(1) }}%</strong><br/>
                {{ diagnosticResult.isOverCapacity
                  ? `超出容量 ${diagnosticResult.excessCount} 人，需立即处理！`
                  : '在安全范围内运行' }}
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-dialog v-model="timelineVisible" title="异常处理时间线" width="700px">
      <EvidenceTimeline :items="exceptionTimelineItems" />
    </el-dialog>

    <el-dialog v-model="resolveDialogVisible" title="解决异常" width="550px" destroy-on-close>
      <el-form label-width="100px">
        <el-form-item label="异常编号">
          <el-input :value="currentException?.exceptionCode" disabled />
        </el-form-item>
        <el-form-item label="解决方案">
          <el-input v-model="resolutionText" type="textarea" :rows="4" placeholder="请详细描述解决方案和处理结果" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resolveDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmResolve">确认解决</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="createDialogVisible" title="创建异常记录" width="600px" destroy-on-close>
      <el-form refcreateFormRef" :model="exceptionForm" :rules="exceptionRules" label-width="120px">
        <el-form-item label="异常类型" prop="eventType">
          <el-select v-model="exceptionForm.eventType" style="width: 100%">
            <el-option label="超容量" value="over_capacity" />
            <el-option label="长时间候车" value="long_wait" />
            <el-option label="车辆故障" value="vehicle_breakdown" />
            <el-option label="发车延误" value="schedule_delay" />
            <el-option label="数据不一致" value="data_inconsistency" />
          </el-select>
        </el-form-item>
        <el-form-item label="严重程度" prop="severity">
          <el-select v-model="exceptionForm.severity" style="width: 100%">
            <el-option label="低" value="low" />
            <el-option label="中" value="medium" />
            <el-option label="高" value="high" />
            <el-option label="紧急" value="critical" />
          </el-select>
        </el-form-item>
        <el-form-item label="关联实体" prop="sourceEntityId">
          <el-input v-model="exceptionForm.sourceEntityId" placeholder="输入实体ID" />
        </el-form-item>
        <el-form-item label="触发字段" prop="triggerField">
          <el-input v-model="exceptionForm.triggerField" placeholder="如：queueCount, loadRate等" />
        </el-form-item>
        <el-form-item label="阈值" prop="threshold">
          <el-input-number v-model="exceptionForm.threshold" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="实际值" prop="actualValue">
          <el-input-number v-model="exceptionForm.actualValue" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="处理人" prop="assignee">
          <el-input v-model="exceptionForm.assignee" placeholder="指定负责人" />
        </el-form-item>
        <el-form-item label="处理时限" prop="deadline">
          <el-date-picker
            v-model="exceptionForm.deadline"
            type="datetime"
            placeholder="选择时限"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitException">创建</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus, Warning, Clock, WarningFilled, CircleCheck } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import MetricCard from '@/components/Common/MetricCard.vue'
import ChartWidget from '@/components/Common/ChartWidget.vue'
import StatusBadge from '@/components/Common/StatusBadge.vue'
import AdvancedFilterBar from '@/components/Common/AdvancedFilterBar.vue'
import EvidenceTimeline from '@/components/Common/EvidenceTimeline.vue'
import { useExceptionStore } from '@/stores/exception'
import { useAppStore } from '@/stores/app'

const exceptionStore = useExceptionStore()
const appStore = useAppStore()

const severityFilter = ref('')
const timelineVisible = ref(false)
const resolveDialogVisible = ref(false)
const createDialogVisible = ref(false)
const createFormRef = ref<FormInstance>()
const currentException = ref<any>(null)
const resolutionText = ref('')
const diagnosticResult = ref<any>(null)

const diagParams = reactive({
  queueCount: 185,
  capacity: 150,
  threshold: 90
})

const defaultExceptionForm = {
  eventType: 'over_capacity',
  severity: 'medium',
  sourceEntityId: '',
  sourceEntity: '',
  triggerField: '',
  threshold: 0,
  actualValue: 0,
  assignee: '',
  deadline: ''
}

const exceptionForm = reactive({ ...defaultExceptionForm })

const exceptionRules: FormRules = {
  eventType: [{ required: true, message: '请选择异常类型', trigger: 'change' }],
  severity: [{ required: true, message: '请选择严重程度', trigger: 'change' }],
  sourceEntityId: [{ required: true, message: '请输入关联实体ID', trigger: 'blur' }],
  triggerField: [{ required: true, message: '请输入触发字段', trigger: 'blur' }],
  assignee: [{ required: true, message: '请指定处理人', trigger: 'blur' }],
  deadline: [{ required: true, message: '请设置处理时限', trigger: 'change' }]
}

const filteredEvents = computed(() => {
  let events = exceptionStore.events
  if (severityFilter.value) {
    events = events.filter(e => e.severity === severityFilter.value)
  }
  return events
})

const eventTypeChartOption = computed(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
  series: [{
    type: 'pie',
    radius: ['35%', '65%'],
    data: [
      { value: getTypeCount('over_capacity'), name: '超容量', itemStyle: { color: '#f56c6c' } },
      { value: getTypeCount('long_wait'), name: '长时间候车', itemStyle: { color: '#e6a23c' } },
      { value: getTypeCount('schedule_delay'), name: '发车延误', itemStyle: { color: '#409eff' } },
      { value: getTypeCount('data_inconsistency'), name: '数据不一致', itemStyle: { color: '#909399' } },
      { value: getTypeCount('vehicle_breakdown'), name: '车辆故障', itemStyle: { color: '#67c23a' } }
    ]
  }]
}))

const exceptionTimelineItems = computed(() => [
  {
    timestamp: currentException.value?.createdAt || '',
    title: '异常发现',
    description: `检测到${getTypeName(currentException.value?.eventType)}异常`,
    type: 'danger' as const,
    operator: '系统自动'
  },
  {
    timestamp: new Date(new Date(currentException.value?.createdAt).getTime() + 600000).toISOString().slice(0, 19).replace('T', ' '),
    title: '自动通知',
    description: `已通知处理人：${currentException.value?.assignee}`,
    type: 'warning' as const,
    operator: '系统自动'
  },
  {
    timestamp: new Date(new Date(currentException.value?.createdAt).getTime() + 3600000).toISOString().slice(0, 19).replace('T', ' '),
    title: '人工确认',
    description: '处理人已确认异常并开始处理',
    type: 'primary' as const,
    operator: currentException.value?.assignee || ''
  }
])

onMounted(() => {
  exceptionStore.fetchEvents()
})

function handleFilter() {
  exceptionStore.fetchEvents()
}

function handleReset() {
  exceptionStore.updateFilter({})
  exceptionStore.fetchEvents()
}

function handleSeverityFilter() {
  // Handled by computed property
}

function getRowClassName({ row }: { row: any }): string {
  if (row.status === 'open') return 'row-open'
  if (row.severity === 'critical') return 'row-critical'
  return ''
}

function getTypeTag(type: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, any> = {
    over_capacity: 'danger',
    long_wait: 'warning',
    vehicle_breakdown: 'danger',
    schedule_delay: 'warning',
    data_inconsistency: 'info'
  }
  return map[type] || 'info'
}

function getTypeName(type: string): string {
  const map: Record<string, string> = {
    over_capacity: '超容量',
    long_wait: '长时间候车',
    vehicle_breakdown: '车辆故障',
    schedule_delay: '发车延误',
    data_inconsistency: '数据不一致'
  }
  return map[type] || type
}

function getTypeCount(type: string): number {
  return exceptionStore.events.filter(e => e.eventType === type).length
}

function getSeverityTag(severity: string): '' | 'success' | 'warning' | 'danger' | 'info' {
  const map: Record<string, any> = { low: 'info', medium: 'warning', high: 'danger', critical: 'danger' }
  return map[severity] || 'info'
}

function getSeverityName(severity: string): string {
  const map: Record<string, string> = { low: '低', medium: '中', high: '高', critical: '紧急' }
  return map[severity] || severity
}

function runDiagnostic() {
  diagnosticResult.value = exceptionStore.checkOverCapacity(
    diagParams.queueCount,
    diagParams.capacity,
    diagParams.threshold / 100
  )

  appStore.addOperation({
    type: '诊断',
    description: '执行了超容量诊断检查'
  })

  if (diagnosticResult.value.isOverCapacity) {
    ElMessage.warning(`检测到超载情况！使用率已达 ${diagnosticResult.value.percentage.toFixed(1)}%`)
  } else {
    ElMessage.success('容量在正常范围内')
  }
}

function viewTimeline(exception: any) {
  currentException.value = exception
  timelineVisible.value = true
}

async function handleResolve(exception: any) {
  currentException.value = exception
  resolutionText.value = ''
  resolveDialogVisible.value = true
}

async function confirmResolve() {
  if (!resolutionText.value.trim()) {
    ElMessage.warning('请填写解决方案')
    return
  }

  try {
    await exceptionStore.resolveException(currentException.value.id, resolutionText.value)
    ElMessage.success('异常已标记为已解决')
    resolveDialogVisible.value = false
    exceptionStore.fetchEvents()

    appStore.addOperation({
      type: '解决',
      description: `解决了异常 ${currentException.value.exceptionCode}`
    })
  } catch (error) {
    ElMessage.error(`操作失败: ${error}`)
  }
}

async function handleEscalate(exception: any) {
  try {
    await ElMessageBox.confirm(
      '确定要将此异常升级吗？升级后将通知上级管理人员。',
      '确认升级',
      { confirmButtonText: '确认升级', cancelButtonText: '取消', type: 'warning' }
    )

    await exceptionStore.updateEvent(exception.id, { status: 'escalated' })
    ElMessage.success('异常已升级')
    exceptionStore.fetchEvents()

    appStore.addOperation({
      type: '升级',
      description: `将异常 ${exception.exceptionCode} 升级处理`
    })
  } catch {
    // cancelled
  }
}

function handleCreateException() {
  Object.assign(exceptionForm, defaultExceptionForm)
  createDialogVisible.value = true
}

async function submitException() {
  if (!createFormRef.value) return

  await createFormRef.validate(async (valid) => {
    if (!valid) return

    try {
      await exceptionStore.createException(exceptionForm)
      ElMessage.success('异常记录创建成功')
      createDialogVisible.value = false
      exceptionStore.fetchEvents()

      appStore.addOperation({
        type: '创建',
        description: '创建了新的异常记录'
      })
    } catch (error) {
      ElMessage.error(`操作失败: ${error}`)
    }
  })
}
</script>

<style scoped>
.exceptions-page {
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

.sla-stats {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.sla-item {
  padding: 12px;
  background: #fafafa;
  border-radius: 6px;
}

.sla-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 6px;
}

.sla-value {
  font-size: 20px;
  font-weight: 600;
}

.sla-value.good { color: #67c23a; }
.sla-value.warning { color: #e6a23c; }
.sla-value.danger { color: #f56c6c; }

.diagnostic-tool {
  padding: 10px 0;
}

.diag-result {
  margin-top: 20px;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid;
}

.diag-result.warning {
  background: #fdf6ec;
  border-color: #e6a23c;
}

.diag-result.success {
  background: #f0f9eb;
  border-color: #67c23a;
}

.result-title {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.result-detail {
  color: #606266;
  line-height: 1.6;
}

.exceeded {
  color: #f56c6c;
  font-weight: bold;
}

:deep(.row-open) {
  background-color: #fef0f0 !important;
}

:deep(.row-critical) {
  background-color: #fdf6ec !important;
}
</style>
