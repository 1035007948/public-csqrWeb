<template>
  <div class="data-management-page">
    <div class="page-header">
      <h1>数据管理与导入导出</h1>
      <p class="subtitle">批量导入预检、字段映射、本地备份与JSON/CSV导出</p>
    </div>

    <el-row :gutter="16">
      <el-col :xs="24" :lg="12">
        <el-card shadow="hover">
          <template #header>
            <span>📥 数据导入</span>
          </template>

          <el-upload
            drag
            accept=".csv,.json"
            :auto-upload="false"
            :show-file-list="true"
            :limit="1"
            @change="handleFileChange"
          >
            <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
            <div class="el-upload__text">
              将 CSV 或 JSON 文件拖到此处，或<em>点击上传</em>
            </div>
            <template #tip>
              <div class="el-upload__tip">
                支持 .csv 和 .json 格式，文件大小不超过 5MB
              </div>
            </template>
          </el-upload>

          <div v-if="importStep === 'preview'" class="import-preview">
            <h4>导入预览与字段映射</h4>

            <el-form label-width="120px" size="default">
              <el-form-item label="目标实体类型">
                <el-select v-model="importConfig.targetEntity" placeholder="选择要导入的数据类型" style="width: 100%">
                  <el-option label="班车线路" value="routes" />
                  <el-option label="候车站点" value="stations" />
                  <el-option label="排队记录" value="queue" />
                  <el-option label="临时加车" value="tempBus" />
                </el-select>
              </el-form-item>
              <el-form-item label="编码格式">
                <el-select v-model="importConfig.encoding" style="width: 100%">
                  <el-option label="UTF-8" value="utf-8" />
                  <el-option label="GBK" value="gbk" />
                </el-select>
              </el-form-item>
            </el-form>

            <ImportPreviewTable
              v-if="importResult"
              :result="importResult"
              :columns="previewColumns"
              @confirm="handleConfirmImport"
              @cancel="cancelImport"
            />
          </div>

          <div v-if="importStep === 'complete'" class="import-complete">
            <el-result
              icon="success"
              title="导入成功"
              :sub-title="`成功导入 ${importResult?.successCount} 条记录`"
            >
              <template #extra>
                <el-button type="primary" @click="resetImport">继续导入</el-button>
              </template>
            </el-result>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :lg="12">
        <el-card shadow="hover" style="margin-bottom: 20px;">
          <template #header>
            <span>📤 数据导出</span>
          </template>

          <div class="export-section">
            <el-form label-position="top" size="large">
              <el-form-item label="导出格式">
                <el-radio-group v-model="exportFormat">
                  <el-radio value="json">JSON 格式</el-radio>
                  <el-radio value="csv">CSV 格式</el-radio>
                </el-radio-group>
              </el-form-item>

              <el-form-item label="导出内容">
                <el-checkbox-group v-model="exportEntities">
                  <el-checkbox value="routes">班车线路</el-checkbox>
                  <el-checkbox value="stations">候车站点</el-checkbox>
                  <el-checkbox value="queue">排队记录</el-checkbox>
                  <el-checkbox value="tempBus">临时加车</el-checkbox>
                  <el-checkbox value="exceptions">异常事件</el-checkbox>
                  <el-checkbox value="all">全部数据</el-checkbox>
                </el-checkbox-group>
              </el-form-item>
            </el-form>

            <el-button
              type="primary"
              size="large"
              style="width: 100%; margin-top: 16px"
              @click="handleExport"
              :loading="exporting"
            >
              <el-icon><Download /></el-icon>
              开始导出
            </el-button>
          </div>
        </el-card>

        <el-card shadow="hover">
          <template #header>
            <span>💾 本地数据管理</span>
          </template>

          <div class="data-management-actions">
            <el-button type="warning" @click="handleBackup">
              <el-icon><FolderOpened /></el-icon>
              备份全部数据
            </el-button>
            <el-button @click="handleExportJSON">
              <el-icon><Document /></el-icon>
              导出 JSON
            </el-button>
            <el-divider />
            <el-alert
              title="危险操作"
              description="重置将清空所有本地数据并恢复到初始状态，此操作不可撤销！"
              type="error"
              :closable="false"
              show-icon
              style="margin-bottom: 16px"
            />
            <el-popconfirm
              title="确定要重置所有数据吗？这将删除所有自定义数据并恢复初始Seed数据。"
              confirm-button-text="确定重置"
              cancel-button-text="取消"
              confirm-button-type="danger"
              @confirm="handleResetData"
            >
              <template #reference>
                <el-button type="danger" plain>
                  <el-icon><RefreshRight /></el-icon>
                  重置所有数据
                </el-button>
              </template>
            </el-popconfirm>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card shadow="hover" style="margin-top: 20px;">
      <template #header>
        <span>📊 数据统计概览</span>
      </template>

      <el-row :gutter="16">
        <el-col :xs="12" :sm="6" v-for="stat in dataStats" :key="stat.label">
          <div class="stat-item">
            <div class="stat-value">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </el-col>
      </el-row>
    </el-card>

    <ShortcutHelp />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { UploadFilled, Download, FolderOpened, Document, RefreshRight } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ImportPreviewTable from '@/components/Common/ImportPreviewTable.vue'
import ShortcutHelp from '@/components/Common/ShortcutHelp.vue'
import { dataService } from '@/services'
import { useAppStore } from '@/stores/app'
import { initializeSeedData } from '@/data/seed'

const appStore = useAppStore()

const importStep = ref<'upload' | 'preview' | 'complete'>('upload')
const importResult = ref<any>(null)
const exportFormat = ref('json')
const exportEntities = ref<string[]>(['all'])
const exporting = ref(false)

const importConfig = reactive({
  targetEntity: '',
  encoding: 'utf-8'
})

const previewColumns = computed(() => {
  if (!importResult.value?.data?.length) return []
  return Object.keys(importResult.value.data[0]).map(key => ({
    key,
    label: key
  }))
})

const dataStats = computed(() => [
  { label: '班车线路', value: '5 条' },
  { label: '候车站点', value: '5 个' },
  { label: '排队记录', value: '5 条' },
  { label: '临时加车', value: '4 条' },
  { label: '异常事件', value: '4 个' },
  { label: '发车时刻', value: '3 条' },
  { label: '反馈记录', value: '3 条' },
  { label: '规则配置', value: '3 个' }
])

async function handleFileChange(uploadFile: any) {
  if (!uploadFile.raw) return

  try {
    const reader = new FileReader()
    reader.onload = (e) => {
      const content = e.target?.result as string

      if (uploadFile.name.endsWith('.json')) {
        handleJsonImport(content)
      } else if (uploadFile.name.endsWith('.csv')) {
        handleCsvImport(content)
      } else {
        ElMessage.error('不支持的文件格式')
      }
    }

    if (uploadFile.name.endsWith('.csv')) {
      reader.readAsText(uploadFile.raw, importConfig.encoding as any)
    } else {
      reader.readAsText(uploadFile.raw)
    }
  } catch (error) {
    ElMessage.error(`读取文件失败: ${error}`)
  }
}

function handleCsvImport(content: string) {
  importResult.value = dataService.parseCSV(content)

  if (importResult.value.successCount > 0) {
    importStep.value = 'preview'
    appStore.addOperation({
      type: '导入',
      description: `上传了CSV文件，检测到${importResult.value.successCount}条有效记录`
    })
  } else {
    ElMessage.error('未检测到有效数据，请检查文件格式')
  }
}

function handleJsonImport(content: string) {
  try {
    const data = JSON.parse(content)
    importResult.value = {
      success: true,
      totalRows: Object.values(data).flat().length,
      successCount: Object.values(data).flat().length,
      errorCount: 0,
      errors: [],
      data: Object.values(data).flat()
    }
    importStep.value = 'preview'
    appStore.addOperation({
      type: '导入',
      description: `上传了JSON文件`
    })
  } catch (error) {
    ElMessage.error('JSON格式错误，请检查文件内容')
  }
}

async function handleConfirmImport(data: any[]) {
  try {
    await dataService.importAllData({ [importConfig.targetEntity]: data })
    importStep.value = 'complete'
    ElMessage.success(`成功导入 ${data.length} 条记录`)
    appStore.addOperation({
      type: '导入完成',
      description: `成功导入了${data.length}条${importConfig.targetEntity}数据`
    })
  } catch (error) {
    ElMessage.error(`导入失败: ${error}`)
  }
}

function cancelImport() {
  resetImport()
}

function resetImport() {
  importStep.value = 'upload'
  importResult.value = null
  importConfig.targetEntity = ''
}

async function handleExport() {
  exporting.value = true

  try {
    let content = ''
    let filename = ''
    let mimeType = ''

    if (exportFormat.value === 'json') {
      content = await dataService.exportJSON()
      filename = `campus-bus-export-${Date.now()}.json`
      mimeType = 'application/json'
    } else {
      const entity = exportEntities.value.find(e => e !== 'all') || 'routes'
      content = await dataService.exportCSV(entity)
      filename = `campus-bus-${entity}-export-${Date.now()}.csv`
      mimeType = 'text/csv'
    }

    if (content) {
      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)

      ElMessage.success('导出成功')
      appStore.addOperation({
        type: '导出',
        description: `导出了${exportFormat.value.toUpperCase()}格式的数据`
      })
    } else {
      ElMessage.warning('没有可导出的数据')
    }
  } catch (error) {
    ElMessage.error(`导出失败: ${error}`)
  } finally {
    exporting.value = false
  }
}

async function handleBackup() {
  try {
    const json = await dataService.exportJSON()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `campus-bus-backup-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)

    ElMessage.success('数据备份成功')
    appStore.addOperation({
      type: '备份',
      description: '完成了全量数据备份'
    })
  } catch (error) {
    ElMessage.error(`备份失败: ${error}`)
  }
}

async function handleExportJSON() {
  await handleBackup()
}

async function handleResetData() {
  try {
    await dataService.resetAllData()
    await initializeSeedData()

    ElMessage.success('数据已重置，已恢复初始Seed数据')
    appStore.addOperation({
      type: '重置',
      description: '执行了数据重置操作'
    })

    setTimeout(() => {
      window.location.reload()
    }, 1500)
  } catch (error) {
    ElMessage.error(`重置失败: ${error}`)
  }
}
</script>

<style scoped>
.data-management-page {
  padding: 20px;
  background: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 24px;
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

.import-preview {
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #ebeef5;
}

.import-preview h4 {
  margin-bottom: 16px;
  color: #303133;
}

.import-complete {
  padding: 20px 0;
}

.export-section {
  padding: 10px 0;
}

.data-management-actions {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.stat-item {
  text-align: center;
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  margin-bottom: 12px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
  color: #409eff;
  margin-bottom: 4px;
}

.stat-label {
  font-size: 13px;
  color: #909399;
}
</style>
