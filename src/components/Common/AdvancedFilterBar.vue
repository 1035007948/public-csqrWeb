<template>
  <div class="advanced-filter-bar">
    <el-form :inline="true" :model="modelValue" class="filter-form">
      <el-form-item label="关键词">
        <el-input
          v-model="modelValue.keyword"
          placeholder="搜索名称/编号"
          clearable
          @clear="handleFilter"
          @keyup.enter="handleFilter"
        />
      </el-form-item>

      <el-form-item label="状态">
        <el-select
          v-model="modelValue.status"
          multiple
          collapse-tags
          placeholder="选择状态"
          clearable
          style="width: 200px"
          @change="handleFilter"
        >
          <el-option label="草稿" value="draft" />
          <el-option label="待复核" value="pending_review" />
          <el-option label="待补充" value="pending_supplement" />
          <el-option label="已确认" value="confirmed" />
          <el-option label="已归档" value="archived" />
          <el-option label="已驳回" value="rejected" />
        </el-select>
      </el-form-item>

      <slot name="extra-filters" />

      <el-form-item v-if="showDateRange" label="时间范围">
        <el-date-picker
          v-model="dateRange"
          type="datetimerange"
          range-separator="至"
          start-placeholder="开始时间"
          end-placeholder="结束时间"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
          @change="handleDateChange"
        />
      </el-form-item>

      <el-form-item>
        <el-button type="primary" @click="handleFilter">
          <el-icon><Search /></el-icon>
          搜索
        </el-button>
        <el-button @click="handleReset">
          <el-icon><RefreshLeft /></el-icon>
          重置
        </el-button>
      </el-form-item>
    </el-form>

    <div class="active-filters" v-if="hasActiveFilters">
      <el-tag
        v-for="(value, key) in activeFilters"
        :key="key"
        closable
        size="small"
        @close="removeFilter(key as keyof FilterState)"
      >
        {{ getFilterLabel(key) }}: {{ getFilterValue(key, value) }}
      </el-tag>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search, RefreshLeft } from '@element-plus/icons-vue'
import type { FilterState } from '@/types'

const props = withDefaults(defineProps<{
  modelValue: FilterState
  showDateRange?: boolean
}>(), {
  showDateRange: false
})

const emit = defineEmits<{
  'update:modelValue': [value: FilterState]
  'filter': []
  'reset': []
}>()

const dateRange = ref<[string, string] | null>(null)

const hasActiveFilters = computed(() => {
  return props.modelValue.keyword ||
         (props.modelValue.status && props.modelValue.status.length > 0) ||
         props.modelValue.dateRange
})

const activeFilters = computed(() => {
  const filters: Record<string, any> = {}
  if (props.modelValue.keyword) filters['keyword'] = props.modelValue.keyword
  if (props.modelValue.status?.length) filters['status'] = props.modelValue.status
  if (props.modelValue.dateRange) filters['dateRange'] = props.modelValue.dateRange
  return filters
})

function handleFilter() {
  emit('filter')
}

function handleReset() {
  dateRange.value = null
  emit('update:modelValue', {})
  emit('reset')
}

function handleDateChange(val: [string, string] | null) {
  emit('update:modelValue', {
    ...props.modelValue,
    dateRange: val || undefined
  })
  emit('filter')
}

function removeFilter(key: keyof FilterState) {
  const newFilters = { ...props.modelValue }
  delete newFilters[key]
  emit('update:modelValue', newFilters)
  if (key === 'dateRange') dateRange.value = null
  emit('filter')
}

function getFilterLabel(key: string): string {
  const labels: Record<string, string> = {
    keyword: '关键词',
    status: '状态',
    dateRange: '时间范围'
  }
  return labels[key] || key
}

function getFilterValue(key: string, value: any): string {
  if (Array.isArray(value)) return value.join(', ')
  return String(value)
}
</script>

<style scoped>
.advanced-filter-bar {
  background: #fff;
  padding: 16px;
  border-radius: 4px;
  margin-bottom: 16px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.filter-form {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.active-filters {
  margin-top: 12px;
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
</style>
