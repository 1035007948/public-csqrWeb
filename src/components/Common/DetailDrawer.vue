<template>
  <el-drawer
    :model-value="visible"
    :title="title"
    direction="rtl"
    size="600px"
    :destroy-on-close="true"
    @close="handleClose"
  >
    <div class="detail-drawer">
      <el-descriptions :column="1" border>
        <el-descriptions-item
          v-for="field in fields"
          :key="field.key"
          :label="field.label"
        >
          <template v-if="field.slot">
            <slot :name="field.slot" :data="data" :field="field" />
          </template>
          <StatusBadge
            v-else-if="field.type === 'status'"
            :status="data[field.key]"
            size="small"
          />
          <span v-else>{{ formatValue(data[field.key], field) }}</span>
        </el-descriptions-item>
      </el-descriptions>

      <div v-if="data.remarks" class="remarks-section">
        <h4>备注说明</h4>
        <p>{{ data.remarks }}</p>
      </div>

      <slot name="extra" :data="data" />

      <div class="drawer-actions">
        <slot name="actions" :data="data" />
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import StatusBadge from './StatusBadge.vue'

interface FieldConfig {
  key: string
  label: string
  type?: 'text' | 'status' | 'datetime' | 'number'
  slot?: string
  formatter?: (value: any) => string
}

const props = defineProps<{
  visible: boolean
  title: string
  data: Record<string, any>
  fields: FieldConfig[]
}>()

const emit = defineEmits<{
  'close': []
  'update:visible': [value: boolean]
}>()

function handleClose() {
  emit('update:visible', false)
  emit('close')
}

function formatValue(value: any, field: FieldConfig): string {
  if (!value && value !== 0) return '-'

  if (field.formatter) return field.formatter(value)

  if (field.type === 'datetime') {
    return new Date(value).toLocaleString('zh-CN')
  }

  if (field.type === 'number') {
    return typeof value === 'number' ? value.toLocaleString() : String(value)
  }

  return String(value)
}
</script>

<style scoped>
.detail-drawer {
  padding: 0 20px;
}

.remarks-section {
  margin-top: 24px;
  padding: 16px;
  background: #fafafa;
  border-radius: 4px;
}

.remarks-section h4 {
  margin-bottom: 8px;
  color: #606266;
  font-size: 14px;
}

.remarks-section p {
  color: #909399;
  line-height: 1.6;
  margin: 0;
}

.drawer-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}
</style>
