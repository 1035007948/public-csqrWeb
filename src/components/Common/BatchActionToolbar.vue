<template>
  <div class="batch-action-toolbar">
    <div class="selection-info">
      <el-checkbox
        :model-value="isAllSelected"
        :indeterminate="isPartialSelected"
        @change="handleSelectAll"
      >
        已选 {{ selectedIds.length }} 项
      </el-checkbox>
    </div>

    <div class="actions">
      <el-dropdown split-type="solid" @command="handleBatchAction">
        <el-button type="primary" :disabled="selectedIds.length === 0">
          批量操作
          <el-icon class="el-icon--right"><ArrowDown /></el-icon>
        </el-button>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="approve" :disabled="!canApprove">
              批量通过
            </el-dropdown-item>
            <el-dropdown-item command="reject" :disabled="!canReject">
              批量驳回
            </el-dropdown-item>
            <el-dropdown-item command="archive" :disabled="!canArchive">
              批量归档
            </el-dropdown-item>
            <el-dropdown-item command="delete" divided :disabled="!canDelete">
              <span style="color: #f56c6c">批量删除</span>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>

      <slot name="extra-actions" />
    </div>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="400px"
      destroy-on-close
    >
      <el-form v-if="currentAction === 'reject'" label-width="80px">
        <el-form-item label="驳回原因" required>
          <el-input
            v-model="reason"
            type="textarea"
            :rows="3"
            placeholder="请输入驳回原因"
          />
        </el-form-item>
      </el-form>
      <p v-else>{{ dialogMessage }}</p>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmAction">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ArrowDown } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'

const props = defineProps<{
  selectedIds: string[]
  totalItems: number
}>()

const emit = defineEmits<{
  'batch-action': [action: string, ids: string[], reason?: string]
  'select-all': []
  'clear-selection': []
}>()

const dialogVisible = ref(false)
const currentAction = ref('')
const reason = ref('')
const isAllSelected = computed(() =>
  props.selectedIds.length === props.totalItems && props.totalItems > 0
)
const isPartialSelected = computed(() =>
  props.selectedIds.length > 0 && props.selectedIds.length < props.totalItems
)

const canApprove = computed(() => props.selectedIds.length > 0)
const canReject = computed(() => props.selectedIds.length > 0)
const canArchive = computed(() => props.selectedIds.length > 0)
const canDelete = computed(() => props.selectedIds.length > 0)

const dialogTitle = computed(() => {
  const titles: Record<string, string> = {
    approve: '批量通过确认',
    reject: '批量驳回',
    archive: '批量归档确认',
    delete: '批量删除确认'
  }
  return titles[currentAction.value] || '操作确认'
})

const dialogMessage = computed(() => {
  const messages: Record<string, string> = {
    approve: `确定要将选中的 ${props.selectedIds.length} 项标记为已通过吗？`,
    reject: `确定要将选中的 ${props.selectedIds.length} 项驳回吗？请填写驳回原因。`,
    archive: `确定要将选中的 ${props.selectedIds.length} 项归档吗？`,
    delete: `确定要删除选中的 ${props.selectedIds.length} 项吗？此操作不可撤销！`
  }
  return messages[currentAction.value] || ''
})

function handleSelectAll(checked: boolean) {
  if (checked) {
    emit('select-all')
  } else {
    emit('clear-selection')
  }
}

async function handleBatchAction(command: string) {
  currentAction.value = command

  if (command === 'delete') {
    try {
      await ElMessageBox.confirm(
        dialogMessage.value,
        '危险操作',
        { confirmButtonText: '删除', cancelButtonText: '取消', type: 'warning' }
      )
      emit('batch-action', command, props.selectedIds)
    } catch {
      // cancelled
    }
    return
  }

  if (command === 'reject') {
    reason.value = ''
    dialogVisible.value = true
  } else {
    try {
      await ElMessageBox.confirm(dialogMessage.value, dialogTitle.value)
      emit('batch-action', command, props.selectedIds)
    } catch {
      // cancelled
    }
  }
}

function confirmAction() {
  if (currentAction.value === 'reject' && !reason.value.trim()) {
    ElMessage.warning('请填写驳回原因')
    return
  }

  emit('batch-action', currentAction.value, props.selectedIds, reason.value)
  dialogVisible.value = false
}
</script>

<style scoped>
.batch-action-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 12px 16px;
  border-radius: 4px;
  margin-bottom: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.selection-info {
  color: #606266;
  font-size: 14px;
}

.actions {
  display: flex;
  gap: 8px;
}
</style>
