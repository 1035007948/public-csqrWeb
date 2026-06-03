<template>
  <div class="import-preview-table">
    <el-alert
      v-if="result.errorCount > 0"
      :title="`发现 ${result.errorCount} 个错误，${result.successCount} 条记录可导入`"
      type="warning"
      show-icon
      :closable="false"
      style="margin-bottom: 16px"
    >
      <template #default>
        <div style="max-height: 150px; overflow-y: auto;">
          <div
            v-for="(error, index) in result.errors.slice(0, 10)"
            :key="index"
            style="margin: 4px 0; font-size: 13px;"
          >
            第{{ error.row }}行 - {{ error.field }}: {{ error.message }}
          </div>
          <div v-if="result.errors.length > 10" style="color: #909399;">
            还有 {{ result.errors.length - 10 }} 个错误...
          </div>
        </div>
      </template>
    </el-alert>

    <el-alert
      v-else
      :title="`验证通过，共 ${result.successCount} 条记录待导入`"
      type="success"
      show-icon
      :closable="false"
      style="margin-bottom: 16px"
    />

    <el-table
      :data="previewData"
      border
      stripe
      size="small"
      max-height="400"
      style="width: 100%"
    >
      <el-table-column type="index" label="#" width="50" />
      <el-table-column
        v-for="column in columns"
        :key="column.key"
        :prop="column.key"
        :label="column.label"
        :min-width="column.width || 120"
        show-overflow-tooltip
      >
        <template #default="{ row }">
          <span :class="{ 'error-row': hasError(row.__rowIndex__) }">
            {{ row[column.key] || '-' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="80" fixed="right">
        <template #default="{ row }">
          <el-tag
            :type="hasError(row.__rowIndex__) ? 'danger' : 'success'"
            size="small"
          >
            {{ hasError(row.__rowIndex__) ? '错误' : '正常' }}
          </el-tag>
        </template>
      </el-table-column>
    </el-table>

    <div class="table-footer">
      <el-button @click="$emit('cancel')">取消</el-button>
      <el-button
        type="primary"
        :disabled="result.successCount === 0"
        @click="handleConfirm"
      >
        确认导入 ({{ result.successCount }} 条)
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import type { ImportResult } from '@/types'

interface ColumnConfig {
  key: string
  label: string
  width?: number
}

const props = defineProps<{
  result: ImportResult
  columns: ColumnConfig[]
}>()

const emit = defineEmits<{
  'confirm': [data: any[]]
  'cancel': []
}>()

const previewData = computed(() => {
  return props.result.data.map((item, index) => ({
    ...item,
    __rowIndex__: index + 2
  }))
})

function hasError(rowIndex: number): boolean {
  return props.result.errors.some(e => e.row === rowIndex)
}

function handleConfirm() {
  emit('confirm', props.result.data)
}
</script>

<style scoped>
.import-preview-table {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
}

.error-row {
  color: #f56c6c;
  text-decoration: line-through;
}

.table-footer {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
