import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

export function fetchChangeStatus(userId: number, enabled: boolean) {
  return request.put({ url: `/roles/change-status/${userId}`, data: { enable: enabled } })
}

export function fetchCreateRole(data: any) {
  return request.post({ url: '/roles/', data })
}

export function fetchUpdateRole(roleId: number | null, data: any) {
  if (roleId == null) return
  return request.put({ url: `/roles/${roleId}`, data })
}

export function fetchUpdateRolePermission(roleId: number | null, data: any) {
  if (roleId == null) return
  return request.put({ url: `/roles/dispatch-permission/${roleId}`, data })
}

export function fetchRoleDetail(roleId: number | null) {
  if (roleId == null) return
  return request.get({ url: `/roles/${roleId}` })
}

export function fetchDeleteRole(roleId: number) {
  return request.del({ url: `/roles/${roleId}` })
}

export function fetchGetRoleList(params: Api.SystemManage.UserSearchParams) {
  return request.get<Api.SystemManage.UserList>({
    url: '/roles/list',
    params
  })
}

export function fetchGetAllRoleList() {
  return request.get<Api.SystemManage.RoleList>({ url: '/roles/all' })
}
