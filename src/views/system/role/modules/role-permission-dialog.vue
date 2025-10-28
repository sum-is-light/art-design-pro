<template>
  <ElDialog
    v-model="visible"
    title="权限管理"
    width="520px"
    align-center
    class="el-dialog-border"
    @close="handleClose"
  >
    <ElScrollbar height="70vh">
      <!-- 遍历权限类型（menu/interface/button） -->
      <div v-for="type in permissionTypes" :key="type" class="permission-group">
        <div class="permission-type-title">
          {{ type === 'menu' ? '菜单' : type === 'interface' ? '接口' : '按钮' }}
        </div>
        <ElTree
          :ref="(ref: any) => groupTreeRef[type] = ref"
          :data="processedMenuList(type)"
          show-checkbox
          node-key="id"
          :default-expand-all="isExpandAll"
          @check="handleTreeCheck"
        >
          <template #default="{ data }">
            <div style="display: flex; align-items: center">
              {{ data.name }}【{{ data.code }}】
            </div>
          </template>
        </ElTree>
      </div>
    </ElScrollbar>
    <template #footer>
      <div class="dialog-footer">
        <ElButton @click="toggleSelectAll" style="margin-left: 8px">
          {{ isSelectAll ? '取消全选' : '全部选择' }}
        </ElButton>
        <ElButton type="primary" @click="savePermission">保存</ElButton>
      </div>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
import { useMenuStore } from '@/store/modules/menu'
import { fetchGetAllGroupPermissionList } from '@/api/permission'
// 导入保存权限的接口（假设存在）
// import { fetchSaveRolePermission } from '@/api/permission'
import { storeToRefs } from 'pinia'
import { ElMessage, ElTree } from 'element-plus'
import { computed, ref, watch, onMounted } from 'vue'
import { fetchRoleDetail, fetchUpdateRolePermission } from '@/api/roles'

// 类型定义
type PermissionType = 'menu' | 'interface' | 'button'

interface TreeItem {
  id: number
  name: string
  code: string
  children?: TreeItem[]
}

interface GroupDict {
  menu: TreeItem[]
  interface: TreeItem[]
  button: TreeItem[]
}

type RoleListItem = Api.SystemManage.RoleListItem & {
  permissions?: {
    menu: number[]
    interface: number[]
    button: number[]
  }
}

interface Props {
  modelValue: boolean
  roleData?: RoleListItem
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}

// Props & Emits
const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  roleData: undefined
})

const emit = defineEmits<Emits>()

// 状态管理
const groupTreeRef = ref<Record<PermissionType, InstanceType<typeof ElTree> | null>>({
  menu: null,
  interface: null,
  button: null
})
const isExpandAll = ref(true)
const isSelectAll = ref(false)
const groupDict = ref<GroupDict>({ menu: [], interface: [], button: [] })
const permissionTypes: PermissionType[] = ['menu', 'interface', 'button'] // 明确权限类型

// 弹窗显示状态双向绑定
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

/**
 * 处理菜单数据，返回对应类型的树形结构
 */
const processedMenuList = (type: PermissionType): TreeItem[] => {
  return groupDict.value[type] || []
}

/**
 * 递归获取所有节点的ID（包括子节点）
 */
const getAllNodeKeys = (nodes: TreeItem[]): number[] => {
  const keys: number[] = []
  const traverse = (nodeList: TreeItem[]) => {
    nodeList.forEach(node => {
      keys.push(node.id)
      if (node.children && node.children.length > 0) {
        traverse(node.children)
      }
    })
  }
  traverse(nodes)
  return keys
}

/**
 * 监听弹窗打开，初始化权限数据
 */
watch(
  () => props.modelValue,
  async (newVal) => {
    if (newVal && props.roleData) {
      try {
        // 获取所有权限列表
        const data = await fetchGetAllGroupPermissionList()
        groupDict.value = data as GroupDict

        // 初始化选中状态（根据角色已有权限）
        let roleId = props.roleData.id
        const roleDetail = await fetchRoleDetail(roleId) as any
        const permissions = roleDetail.permission
        console.log(permissions)
        if (permissions) {
          permissionTypes.forEach(type => {
            const tree = groupTreeRef.value[type]
            if (tree && permissions[type]) {
              tree.setCheckedKeys(permissions[type].map((p: any) =>p.id))
            }
          })
        }

        // 初始化后检查全选状态
        handleTreeCheck()
      } catch (error) {
        console.error('获取权限列表失败:', error)
        ElMessage.error('加载权限数据失败，请重试')
      }
    }
  }
)

/**
 * 关闭弹窗并重置状态
 */
const handleClose = () => {
  visible.value = false
  // 清空所有选中状态
  permissionTypes.forEach(type => {
    groupTreeRef.value[type]?.setCheckedKeys([])
  })
  isSelectAll.value = false
}

/**
 * 保存权限配置
 */
const savePermission = async () => {
  if (!props.roleData) return

  try {
    // 收集各类型选中的权限ID
    const permissionData = {
      roleId: props.roleData.id,
      menu: groupTreeRef.value.menu?.getCheckedKeys() || [],
      interface: groupTreeRef.value.interface?.getCheckedKeys() || [],
      button: groupTreeRef.value.button?.getCheckedKeys() || []
    }

    // 调用保存接口
    let allPermissionIds : number[] = []
    permissionData.menu.forEach((pid: any) => allPermissionIds.push(pid))
    permissionData.interface.forEach((pid: any) => allPermissionIds.push(pid))
    permissionData.button.forEach((pid: any) => allPermissionIds.push(pid))
    await fetchUpdateRolePermission(permissionData.roleId, { permission_ids: allPermissionIds })
    ElMessage.success('权限保存成功')
    emit('success')
    handleClose()
  } catch (error) {
    console.error('保存权限失败:', error)
    ElMessage.error('保存权限失败，请重试')
  }
}

/**
 * 切换全选/取消全选
 */
const toggleSelectAll = () => {
  permissionTypes.forEach(type => {
    const tree = groupTreeRef.value[type]
    const nodes = groupDict.value[type]
    if (!tree || !nodes) return

    const allKeys = getAllNodeKeys(nodes)
    tree.setCheckedKeys(isSelectAll.value ? [] : allKeys)
  })
  isSelectAll.value = !isSelectAll.value
}

/**
 * 处理树节点选中状态变化，更新全选按钮状态
 */
const handleTreeCheck = () => {
  let allChecked = true

  permissionTypes.forEach(type => {
    const tree = groupTreeRef.value[type]
    const nodes = groupDict.value[type]
    if (!tree || !nodes) {
      allChecked = false
      return
    }

    const allKeys = getAllNodeKeys(nodes)
    const checkedKeys = tree.getCheckedKeys()

    // 检查当前类型的所有节点是否都被选中
    if (checkedKeys.length !== allKeys.length) {
      allChecked = false
      return
    }
    // 检查每个节点ID是否都在选中列表中（避免顺序问题）
    allKeys.forEach(key => {
      if (!checkedKeys.includes(key)) {
        allChecked = false
      }
    })
  })

  isSelectAll.value = allChecked
}

</script>

<style lang="scss" scoped>
.permission-group {
  margin-bottom: 20px;
  &:last-child {
    margin-bottom: 0;
  }
}

.permission-type-title {
  font-weight: 600;
  margin-bottom: 10px;
  color: #333;
}

.dialog-footer {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}
</style>
