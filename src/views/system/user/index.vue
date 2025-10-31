<!-- 用户管理 -->
<!-- art-full-height 自动计算出页面剩余高度 -->
<!-- art-table-card 一个符合系统样式的 class，同时自动撑满剩余高度 -->
<!-- 更多 useTable 使用示例请移步至 功能示例 下面的 高级表格示例或者查看官方文档 -->
<!-- useTable 文档：https://www.artd.pro/docs/zh/guide/hooks/use-table.html -->
<template>
  <div class="user-page art-full-height">
    <!-- 搜索栏 -->
    <UserSearch v-model="searchForm" @search="handleSearch" @reset="resetSearchParams"></UserSearch>

    <ElCard class="art-table-card" shadow="never">
      <!-- 表格头部 -->
      <ArtTableHeader v-model:columns="columnChecks" :loading="loading" @refresh="refreshData">
        <template #left>
          <ElSpace wrap>
            <ElButton @click="showDialog('add')" v-ripple v-if="hasAuth('user:add')">新增用户</ElButton>
          </ElSpace>
        </template>
      </ArtTableHeader>

      <!-- 表格 -->
      <ArtTable
        :loading="loading"
        :data="data"
        :columns="columns"
        :pagination="pagination"
        @selection-change="handleSelectionChange"
        @pagination:size-change="handleSizeChange"
        @pagination:current-change="handleCurrentChange"
      >
      </ArtTable>

      <!-- 用户弹窗 -->
      <UserDialog
        v-model:visible="dialogVisible"
        :type="dialogType"
        :user-data="currentUserData"
        @submit="handleDialogSubmit"
      />
      
      <!-- 用户弹窗 -->
      <UserDispatchRoleDialog
        v-model:visible="dispatchRoleDialogVisible"
        :user-data="currentUserData"
        @submit="handleDialogSubmit"
      />
    </ElCard>
  </div>
</template>

<script setup lang="ts">
  import ArtButtonTable from '@/components/core/forms/art-button-table/index.vue'
  import { useTable } from '@/composables/useTable'
  import { fetchGetUserList } from '@/api/system-manage'
  import UserSearch from './modules/user-search.vue'
  import UserDialog from './modules/user-dialog.vue'
  import UserDispatchRoleDialog from './modules/dispatch-role-dialog.vue'
  import { useDayjs } from '@/utils/hooks/useDayjs'
  import { deleteUserAPI } from '@/api/users'
  import { useAuth } from "@/composables/useAuth"
  
  const { hasAuth } = useAuth()
  defineOptions({ name: 'User' })
// 解构 Hook 中的方法
  const { formatBaseTime } = useDayjs();
  type UserListItem = Api.SystemManage.UserListItem

  // 弹窗相关
  const dialogType = ref<Form.DialogType>('add')
  const dialogVisible = ref(false)
  const dispatchRoleDialogVisible = ref(false)
  const currentUserData = ref<Partial<UserListItem>>({})

  // 选中行
  const selectedRows = ref<UserListItem[]>([])

  // 搜索表单
  const searchForm = ref({
    name: undefined,
    gender: undefined,
    phone: undefined,
    email: undefined
  })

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
      apiFn: fetchGetUserList,
      columnsFactory: () => [
        { type: 'selection' }, // 勾选列
        {
          prop: 'avatar',
          label: '用户名',
          width: 280,
          formatter: (row) => {
            return h('div', { class: 'user', style: 'display: flex; align-items: center' }, [
              h(ElImage, {
                class: 'avatar',
                src: row.avatar,
                previewSrcList: [row.avatar],
                // 图片预览是否插入至 body 元素上，用于解决表格内部图片预览样式异常
                previewTeleported: true
              }),
              h('div', {}, [
                h('p', { class: 'user-name' }, row.name),
                h('p', { class: 'email' }, row.email)
              ])
            ])
          }
        },
        { prop: 'nickname', label: '昵称' },
        {
          prop: 'gender',
          label: '性别',
          sortable: true,
          // checked: false, // 隐藏列
          formatter: (row) => row.gender
        },
        { prop: 'phone', label: '手机号', width: 140 },
        {
          prop: 'ctime',
          label: '创建日期',
          sortable: true,
          width: 160,
          formatter: (row) => formatBaseTime(row.ctime)
        },
        {
          prop: 'utime',
          label: '更新日期',
          sortable: true,
          width: 160,
          formatter: (row) => formatBaseTime(row.utime)
        },
        {
          prop: 'operation',
          label: '操作',
          width: ['user:dispatch-role', 'user:edit', 'user:del'].map(hasAuth).filter((v => v == true)).length * 60,
          fixed: 'right', // 固定列
          formatter: (row) =>
            h('div', [
              hasAuth('user:dispatch-role') ? h(ArtButtonTable, {
                type: 'view',
                icon: '&#xe7d5;',
                onClick: () => showDispatchRoleDialog(row)
              }): '',
              hasAuth('user:edit') ? h(ArtButtonTable, {
                type: 'edit',
                onClick: () => showDialog('edit', row)
              }): '',
              hasAuth('user:del') ? h(ArtButtonTable, {
                type: 'delete',
                onClick: () => deleteUser(row)
              }): ''
            ])
        }
      ]
    }
  })

  /**
   * 搜索处理
   * @param params 参数
   */
  const handleSearch = (params: Record<string, any>) => {
    console.log(params)
    // 搜索参数赋值
    Object.assign(searchParams, params)
    getData()
  }

  /**
   * 显示用户弹窗
   */
  const showDialog = (type: Form.DialogType, row?: UserListItem): void => {
    console.log('打开弹窗:', { type, row })
    dialogType.value = type
    currentUserData.value = row || {}
    nextTick(() => {
      dialogVisible.value = true
    })
  }


  /**
   * 显示分配角色的弹窗
   */
  const showDispatchRoleDialog = (row?: UserListItem): void => {
    console.log('打开弹窗:', { row })
    currentUserData.value = row || {}
    nextTick(() => {
      dispatchRoleDialogVisible.value = true
    })
  }

  /**
   * 删除用户
   */
  const deleteUser = (row: UserListItem): void => {
    if(!hasAuth('user:del')) {
      ElMessage.warning('没有权限')
      return
    }
    console.log('删除用户:', row)
    ElMessageBox.confirm(`确定要注销该用户吗？`, '注销用户', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'error'
    }).then(async () => {
      await deleteUserAPI(row.id)
      ElMessage.success('注销成功')
      refreshData()
    })
  }

  /**
   * 处理弹窗提交事件
   */
  const handleDialogSubmit = async () => {
    try {
      dialogVisible.value = false
      currentUserData.value = {}
      refreshData()
    } catch (error) {
      console.error('提交失败:', error)
    }
  }

  /**
   * 处理表格行选择变化
   */
  const handleSelectionChange = (selection: UserListItem[]): void => {
    selectedRows.value = selection
    console.log('选中行数据:', selectedRows.value)
  }
</script>

<style lang="scss" scoped>
  .user-page {
    :deep(.user) {
      .avatar {
        width: 40px;
        height: 40px;
        margin-left: 0;
        border-radius: 6px;
      }

      > div {
        margin-left: 10px;

        .user-name {
          font-weight: 500;
          color: var(--art-text-gray-800);
        }
      }
    }
  }
</style>
