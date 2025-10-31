<template>
  <div class="role-page art-full-height">
    <RoleSearch
      v-show="showSearchBar"
      v-model="searchForm"
      @search="handleSearch"
      @reset="resetSearchParams"
    ></RoleSearch>

    <ElCard
      class="art-table-card"
      shadow="never"
      :style="{ 'margin-top': showSearchBar ? '12px' : '0' }"
    >
      <ArtTableHeader
        v-model:columns="columnChecks"
        v-model:showSearchBar="showSearchBar"
        :loading="loading"
        @refresh="refreshData"
      />

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>
    </ElCard>

    <!-- 角色编辑弹窗 -->
    <RoleEditDialog
      v-model="dialogVisible"
      :dialog-type="dialogType"
      :cur-data="currentData"
      @success="refreshData"
    />
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { ButtonMoreItem } from '@/components/core/forms/art-button-more/index.vue'
  import { useTable } from '@/composables/useTable'
  import RoleSearch from './modules/role-search.vue'
  import RoleEditDialog from './modules/role-edit-dialog.vue'
  import { fetchGetPermissionList } from '@/api/permission'
  import { useDayjs } from '@/utils/hooks/useDayjs'
  import { ElText } from 'element-plus'
  import { useAuth } from "@/composables/useAuth"
  
  const { hasAuth } = useAuth()
  const { formatBaseTime } = useDayjs()
  defineOptions({ name: 'Permission' })

  // 搜索表单
  const searchForm = ref({
    name: undefined,
    code: undefined,
    desc: undefined,
    enable: undefined,
    daterange: undefined
  })

  const showSearchBar = ref(false)

  const dialogVisible = ref(false)
  const currentData = ref<any | undefined>(undefined)

  const {
    columns,
    columnChecks,
    data,
    loading,
    pagination,
    getData,
    searchParams,
    resetSearchParams,
    handleSizeChange,
    handleCurrentChange,
    refreshData
  } = useTable({
    // 核心配置
    core: {
      apiFn: fetchGetPermissionList,
      apiParams: {
        current: 1,
        size: 20
      },
      // 排除 apiParams 中的属性
      excludeParams: ['daterange'],
      columnsFactory: () => [
        {
          prop: 'name',
          label: '权限名称',
          minWidth: 120
        },
        {
          prop: 'code',
          label: '权限编码',
          minWidth: 140,
          formatter: (row: any) => h(ElText, { type: 'warning' }, () => row.code)
        },
        {
          prop: 'type',
          label: '权限类型',
          width: 120,
          formatter: (row: any) => {
            const configMap =  new Map();
            configMap.set('menu', { type: 'success', text: '菜单' })
            configMap.set('interface', { type: 'info', text: '接口' })
            configMap.set('button', { type: 'primary', text: '按钮' })
            const statusConfig = configMap.get(row.type)
            return h(
              ElTag,
              { type: statusConfig.type as 'success' | 'warning' | 'primary' },
              () => statusConfig.text
            )
          }
        },
        {
          prop: 'desc',
          label: '权限描述',
          minWidth: 150,
          showOverflowTooltip: true
        },
        {
          prop: 'enable',
          label: '权限状态',
          width: 100,
          formatter: (row: any) => {
            const statusConfig = row.enable
              ? { type: 'success', text: '启用' }
              : { type: 'warning', text: '禁用' }
            return h(
              ElTag,
              { type: statusConfig.type as 'success' | 'warning' },
              () => statusConfig.text
            )
          }
        },
        {
          prop: 'ctime',
          label: '创建日期',
          width: 180,
          sortable: true,
          formatter: (row: any) => formatBaseTime(row.ctime)
        },
        hasAuth('permission:edit') ? {
          prop: 'operation',
          label: '操作',
          width: 80,
          fixed: 'right',
          formatter: (row: any) =>
            h('div', [
              h(ArtButtonTable, {
                type: 'edit',
                onClick: () => showDialog('edit', row)
              }),
            ])
        }: {}
      ]
    }
  })

  const dialogType = ref<'add' | 'edit'>('add')

  const showDialog = (type: 'add' | 'edit', row?: any) => {
    dialogVisible.value = true
    dialogType.value = type
    currentData.value = row
  }

  /**
   * 搜索处理
   * @param params 搜索参数
   */
  const handleSearch = (params: Record<string, any>) => {
    // 处理日期区间参数，把 daterange 转换为 startTime 和 endTime
    const { daterange, ...filtersParams } = params
    const [startTime, endTime] = Array.isArray(daterange) ? daterange : [null, null]

    // 搜索参数赋值
    Object.assign(searchParams, { ...filtersParams, startTime, endTime })
    getData()
  }

  const buttonMoreClick = (item: ButtonMoreItem, row: any) => {
    switch (item.key) {
      case 'edit':
        showDialog('edit', row)
        break
    }
  }

</script>

<style lang="scss" scoped>
  .role-page {
    padding-bottom: 15px;
  }
</style>
