<template>
  <div class="queue-prediction-page">
    <div class="page-header">
      <div>
        <h1>预测站点排队交互工作区</h1>
        <p class="subtitle">基于历史数据预测各站点的排队情况，支持实时调整和异常预警</p>
      </div>
      <el-button type="primary" @click="handleCreateRecord">
        <el-icon><Plus /></el-icon>
        新增排队记录
      </el-button>
    </div>

    <el-row :gutter="16" class="prediction-controls">
      <el-col :xs="24" :sm="8">
        <el-select v-model="selectedRoute" placeholder="选择线路" style="width: 100%">
          <el-option
            v-for="route in routes"
            :key="route.id"
            :label="route.name"
            :value="route.id"
          />
        </el-select>
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-select v-model="selectedStation" placeholder="选择站点" style="width: 100%">
          <el-option
            v-for="station in stations"
            :key="station.id"
            :label="station.name"
            :value="station.id"
          />
        </el-select>
      </el-col>
      <el-col :xs="24" :sm="8">
        <el-date-picker
          v-model="selectedDate"
          type="datetime"
          placeholder="选择时间"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
          style="width: 100%"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16" class="metrics-row">
      <el-col :xs="24" :sm="8">
        <MetricCard
          title="总记录数"
          :value="queueStore.totalRecords"
          icon="Document"
        />
      </el-col>
      <el-col :xs="24" :sm="8">
        <MetricCard
          title="高峰时段记录"
          :value="queueStore.peakHourRecords"
          icon="Sunrise"
          subtitle="标记为高峰期的记录"
        />
      </el-col>
      <el-col :xs="24" :sm="8">
        <MetricCard
          title="平均排队人数"
          :value="queueStore.averageQueueCount"
          icon="DataLine"
          :trend="3.5"
        />
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="14">
        <ChartWidget
          title="排队人数趋势与预测"
          :chart-option="predictionChartOption"
        />
      </el-col>
      <el-col :xs="24" :lg="10">
        <el-card shadow="hover" class="prediction-panel">
          <template #header>
            <div class="panel-header">
              <span>加车建议计算器</span>
            </div>
          </template>

          <div class="calculator">
            <el-form label-position="top" size="large">
              <el-form-item label="当前排队人数">
                <el-input-number
                  v-model="calcParams.queueCount"
                  :min="0"
                  :max="500"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="车辆容量">
                <el-input-number
                  v-model="calcParams.vehicleCapacity"
                  :min="10"
                  :max="100"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="发车间隔(分钟)">
                <el-input-number
                  v-model="calcParams.intervalMinutes"
                  :min="5"
                  :max="60"
                  style="width: 100%"
                />
              </el-form-item>
              <el-form-item label="历史满载率(%)">
                <el-slider
                  v-model="calcParams.historicalLoadRate"
                  :min="0"
                  :max="100"
                  :format-tooltip="(val: number) => `${val}%`"
                />
              </el-form-item>
            </el-form>

            <el-button
              type="primary"
              size="large"
              style="width: 100%; margin-top: 16px"
              @click="calculateRecommendation"
            >
              计算加车建议
            </el-button>

            <div v-if="recommendationResult" class="result-box" :class="recommendationResult.shouldAddBus ? 'warning' : 'success'">
              <div class="result-title">
                {{ recommendationResult.shouldAddBus ? '⚠️ 建议加车' : '✅ 无需加车' }}
              </div>
              <div class="result-detail">{{ recommendationResult.reason }}</div>
              <div v-if="recommendationResult.shouldAddBus" class="result-action">
                <el-tag type="danger" size="large">建议增加 {{ recommendationResult.recommendedCount }} 辆车</el-tag>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px;">
      <template #header>
        <div class="card-header">
          <span>排队记录列表</span>
          <el-tag type="info">共 {{ queueStore.records.length }} 条记录</el-tag>
        </div>
      </template>

      <el-table :data="queueStore.records" v-loading="queueStore.loading" stripe>
        <el-table-column prop="recordCode" label="记录编号" width="130" />
        <el-table-column prop="stationName" label="站点" width="140" />
        <el-table-column prop="routeName" label="线路" width="160" />
        <el-table-column prop="queueCount" label="排队人数" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.queueCount > 150 ? 'danger' : row.queueCount > 80 ? 'warning' : 'info'" size="small">
              {{ row.queueCount }} 人
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="timestamp" label="记录时间" width="170" sortable />
        <el-table-column prop="peakHour" label="高峰期" width="80" align="center">
          <template #default="{ row }">
            <el-tag v-if="row.peakHour" type="danger" size="small" effect="dark">是</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="predictedCount" label="预测值" width="90" align="center" />
        <el-table-column prop="actualCount" label="实际值" width="90" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <StatusBadge :status="row.status" size="small" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button text type="primary" size="small" @click="viewTimeline(row)">
              时间线
            </el-button>
            <el-button text type="warning" size="small" @click="editRecord(row)">
              编辑
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="timelineVisible" title="排队证据时间线" width="700px">
      <EvidenceTimeline :items="timelineItems" />
    </el-dialog>

    <el-dialog v-model="recordDialogVisible" title="新增排队记录" width="600px" destroy-on-close>
      <el-form ref="recordFormRef" :model="recordForm" :rules="recordRules" label-width="120px">
        <el-form-item label="候车站点" prop="stationId">
          <el-select v-model="recordForm.stationId" placeholder="选择站点" style="width: 100%">
            <el-option
              v-for="s in stations"
              :key="s.id"
              :label="s.name"
              :value="s.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="班车线路" prop="routeId">
          <el-select v-model="recordForm.routeId" placeholder="选择线路" style="width: 100%">
            <el-option
              v-for="r in routes"
              :key="r.id"
              :label="r.name"
              :value="r.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="排队人数" prop="queueCount">
          <el-input-number v-model="recordForm.queueCount" :min="0" :max="500" style="width: 100%" />
        </el-form-item>
        <el-form-item label="记录时间" prop="timestamp">
          <el-date-picker
            v-model="recordForm.timestamp"
            type="datetime"
            placeholder="选择时间"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="是否高峰期">
          <el-switch v-model="recordForm.peakHour" />
        </el-form-item>
        <el-form-item label="预测人数">
          <el-input-number v-model="recordForm.predictedCount" :min="0" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="recordDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitRecord">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { Plus, Document, Sunrise, DataLine } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import MetricCard from '@/components/Common/MetricCard.vue'
import ChartWidget from '@/components/Common/ChartWidget.vue'
import StatusBadge from '@/components/Common/StatusBadge.vue'
import EvidenceTimeline from '@/components/Common/EvidenceTimeline.vue'
import { useQueueStore } from '@/stores/queue'
import { useTempBusStore } from '@/stores/tempBus'
import { useBusRouteStore } from '@/stores/busRoute'
import { useStationStore } from '@/stores/station'
import { useAppStore } from '@/stores/app'

const queueStore = useQueueStore()
const tempBusStore = useTempBusStore()
const routeStore = useBusRouteStore()
const stationStore = useStationStore()
const appStore = useAppStore()

const selectedRoute = ref('')
const selectedStation = ref('')
const selectedDate = ref('')
const timelineVisible = ref(false)
const recordDialogVisible = ref(false)
const recordFormRef = ref<FormInstance>()
const recommendationResult = ref<any>(null)

const calcParams = reactive({
  queueCount: 98,
  vehicleCapacity: 45,
  intervalMinutes: 15,
  historicalLoadRate: 87
})

const defaultRecordForm = {
  stationId: '',
  routeId: '',
  queueCount: 0,
  timestamp: '',
  peakHour: false,
  predictedCount: 0
}

const recordForm = reactive({ ...defaultRecordForm })

const recordRules: FormRules = {
  stationId: [{ required: true, message: '请选择站点', trigger: 'change' }],
  routeId: [{ required: true, message: '请选择线路', trigger: 'change' }],
  queueCount: [{ required: true, message: '请输入排队人数', trigger: 'blur' }],
  timestamp: [{ required: true, message: '请选择时间', trigger: 'change' }]
}

const routes = computed(() => routeStore.routes)
const stations = computed(() => stationStore.stations)

const predictionChartOption = computed(() => ({
  tooltip: { trigger: 'axis' },
  legend: { data: ['实际排队', '预测排队', '容量上限'] },
  xAxis: {
    type: 'category',
    data: ['07:00', '08:00', '09:00', '10:00', '11:00', '12:00',
           '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'],
    axisLabel: { rotate: 45 }
  },
  yAxis: { type: 'value', name: '人数' },
  series: [
    {
      name: '实际排队',
      type: 'bar',
      data: [65, 132, 95, 68, 72, 88, 75, 62, 58, 78, 145, 185],
      itemStyle: { color: '#409eff' }
    },
    {
      name: '预测排队',
      type: 'line',
      data: [70, 125, 100, 70, 75, 85, 78, 65, 62, 82, 138, 175],
      smooth: true,
      lineStyle: { color: '#e6a23c', width: 3 },
      itemStyle: { color: '#e6a23c' }
    },
    {
      name: '容量上限',
      type: 'line',
      data: [150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150, 150],
      lineStyle: { type: 'dashed', color: '#f56c6c' }
    }
  ]
}))

const timelineItems = computed(() => [
  {
    timestamp: '2024-01-20 07:55:00',
    title: '数据采集开始',
    description: '志愿者小王到达北门公交站，开始统计排队人数',
    type: 'primary' as const,
    operator: '志愿者小王'
  },
  {
    timestamp: '2024-01-20 08:00:00',
    title: '首次记录',
    description: `记录到排队人数为 ${calcParams.queueCount} 人`,
    evidence: `现场照片 IMG_001.jpg`,
    type: 'success' as const,
    operator: '志愿者小王'
  },
  {
    timestamp: '2024-01-20 08:05:00',
    title: '系统自动校验',
    description: '完成一致性校验：线路、站点、人数字段完整',
    type: 'info' as const,
    operator: '系统自动'
  },
  {
    timestamp: '2024-01-20 08:10:00',
    title: '数据提交确认',
    description: '排队记录已保存并同步至工作台',
    type: 'success' as const,
    operator: '志愿者小王'
  }
])

onMounted(async () => {
  await Promise.all([
    routeStore.fetchRoutes(),
    stationStore.fetchStations(),
    queueStore.fetchRecords()
  ])
})

function calculateRecommendation() {
  recommendationResult.value = tempBusStore.calculateRecommendation(
    calcParams.queueCount,
    calcParams.vehicleCapacity,
    calcParams.intervalMinutes,
    calcParams.historicalLoadRate / 100
  )

  appStore.addOperation({
    type: '规则计算',
    description: `执行了加车建议计算：${recommendationResult.value.shouldAddBus ? '建议加车' : '无需加车'}`
  })
}

function viewTimeline(record: any) {
  timelineVisible.value = true
}

function handleCreateRecord() {
  Object.assign(recordForm, defaultRecordForm)
  recordDialogVisible.value = true
}

async function submitRecord() {
  if (!recordFormRef.value) return

  await recordFormRef.validate(async (valid) => {
    if (!valid) return

    try {
      const validation = queueStore.validateRecord(recordForm)

      if (!validation.valid) {
        ElMessage.warning(`数据校验未通过：${validation.errors.join('; ')}`)
        recordForm.status = 'draft'
      }

      await queueStore.createRecord({
        ...recordForm,
        actualCount: recordForm.queueCount,
        stationName: stations.value.find(s => s.id === recordForm.stationId)?.name || '',
        routeName: routes.value.find(r => r.id === recordForm.routeId)?.name || ''
      })

      ElMessage.success(validation.valid ? '记录创建成功' : '已保存为草稿')
      recordDialogVisible.value = false
      queueStore.fetchRecords()

      appStore.addOperation({
        type: '创建',
        description: `新增了排队记录`
      })
    } catch (error) {
      ElMessage.error(`操作失败: ${error}`)
    }
  })
}

function editRecord(record: any) {
  console.log('Edit record:', record)
}
</script>

<style scoped>
.queue-prediction-page {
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

.prediction-controls {
  margin-bottom: 20px;
}

.metrics-row {
  margin-bottom: 20px;
}

.prediction-panel {
  height: 100%;
}

.panel-header {
  font-weight: 600;
  color: #303133;
}

.calculator {
  padding: 10px 0;
}

.result-box {
  margin-top: 20px;
  padding: 16px;
  border-radius: 8px;
  border-left: 4px solid;
}

.result-box.warning {
  background: #fdf6ec;
  border-color: #e6a23c;
}

.result-box.success {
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
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
