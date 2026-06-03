<template>
  <div class="rule-builder">
    <div class="rule-header">
      <h4>{{ title || '规则构建器' }}</h4>
      <el-button type="primary" size="small" @click="addCondition">
        添加条件
      </el-button>
    </div>

    <div class="rule-body">
      <div class="conditions-section">
        <div class="section-title">触发条件（满足以下全部条件时触发）</div>

        <div
          v-for="(condition, index) in localConditions"
          :key="condition.id"
          class="condition-row"
        >
          <el-select
            v-model="condition.field"
            placeholder="选择字段"
            size="default"
            style="width: 180px"
          >
            <el-option
              v-for="field in availableFields"
              :key="field.value"
              :label="field.label"
              :value="field.value"
            />
          </el-select>

          <el-select
            v-model="condition.operator"
            placeholder="运算符"
            size="default"
            style="width: 120px"
          >
            <el-option label="大于" value="gt" />
            <el-option label="大于等于" value="gte" />
            <el-option label="小于" value="lt" />
            <el-option label="小于等于" value="lte" />
            <el-option label="等于" value="eq" />
            <el-option label="不等于" value="neq" />
            <el-option label="包含" value="contains" />
          </el-select>

          <el-input
            v-model="condition.value"
            placeholder="值"
            size="default"
            style="flex: 1"
          />

          <el-button
            type="danger"
            :icon="Delete"
            circle
            size="small"
            @click="removeCondition(index)"
            :disabled="localConditions.length <= 1"
          />
        </div>
      </div>

      <div class="actions-section">
        <div class="section-title">执行动作</div>

        <div class="action-list">
          <el-checkbox v-model="localActions.notifyDispatcher">
            通知调度员
          </el-checkbox>
          <el-checkbox v-model="localActions.autoCreateRequest">
            自动创建加车申请
          </el-checkbox>
          <el-checkbox v-model="localActions.createException">
            创建异常事件
          </el-checkbox>
        </div>

        <div class="priority-setting">
          <label>优先级：</label>
          <el-rate v-model="localPriority" :max="5" show-text />
        </div>
      </div>
    </div>

    <div class="rule-footer">
      <el-button @click="$emit('cancel')">取消</el-button>
      <el-button type="primary" @click="handleSave">保存规则</el-button>
      <el-button type="success" @click="handleTest">测试规则</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

interface Condition {
  id: string
  field: string
  operator: string
  value: string | number
}

interface RuleActions {
  notifyDispatcher: boolean
  autoCreateRequest: boolean
  createException: boolean
}

const props = withDefaults(defineProps<{
  title?: string
  initialConditions?: Condition[]
  initialActions?: RuleActions
  initialPriority?: number
}>(), {
  initialConditions: () => [{ id: '1', field: '', operator: 'gt', value: '' }],
  initialActions: () => ({
    notifyDispatcher: false,
    autoCreateRequest: false,
    createException: false
  }),
  initialPriority: 3
})

const emit = defineEmits<{
  'save': [conditions: Condition[], actions: RuleActions, priority: number]
  'test': [conditions: Condition[], actions: RuleActions, priority: number]
  'cancel': []
}>()

const availableFields = [
  { label: '排队人数', value: 'queueCount' },
  { label: '车辆容量', value: 'vehicleCapacity' },
  { label: '满载率', value: 'loadRate' },
  { label: '候车时长', value: 'waitTime' },
  { label: '发车间隔', value: 'interval' }
]

const localConditions = ref<Condition[]>([
  ...props.initialConditions.map(c => ({ ...c }))
])

const localActions = ref<RuleActions>({ ...props.initialActions })
const localPriority = ref(props.initialPriority)

let conditionCounter = props.initialConditions.length

function addCondition() {
  conditionCounter++
  localConditions.value.push({
    id: String(conditionCounter),
    field: '',
    operator: 'gt',
    value: ''
  })
}

function removeCondition(index: number) {
  localConditions.value.splice(index, 1)
}

function handleSave() {
  const validConditions = localConditions.value.filter(
    c => c.field && c.operator && c.value !== ''
  )

  if (validConditions.length === 0) {
    ElMessage.warning('请至少添加一个有效条件')
    return
  }

  emit('save', localConditions.value, localActions.value, localPriority.value)
}

function handleTest() {
  emit('test', localConditions.value, localActions.value, localPriority.value)
  ElMessage.info('规则测试已触发，请查看预览结果')
}

watch([() => props.initialConditions, () => props.initialActions, () => props.initialPriority], () => {
  localConditions.value = [...props.initialConditions.map(c => ({ ...c }))]
  localActions.value = { ...props.initialActions }
  localPriority.value = props.initialPriority
})
</script>

<style scoped>
.rule-builder {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.rule-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.rule-header h4 {
  margin: 0;
  font-size: 16px;
  color: #303133;
}

.rule-body {
  margin-bottom: 20px;
}

.section-title {
  font-size: 14px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 3px solid #409eff;
}

.conditions-section {
  margin-bottom: 24px;
}

.condition-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
  padding: 8px;
  background: #fafafa;
  border-radius: 4px;
}

.actions-section {
  padding: 16px;
  background: #fafafa;
  border-radius: 4px;
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 16px;
}

.priority-setting {
  display: flex;
  align-items: center;
  gap: 8px;
  color: #606266;
  font-size: 14px;
}

.rule-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}
</style>
