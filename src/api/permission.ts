import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

export function fetchChangeStatus(permissionId: number, enabled: boolean) {
  return request.put({ url: `/permissions/change-status/${permissionId}`, data: { enable: enabled } })
}

export function fetchCreatePermission(data: any) {
  return request.post({ url: '/permissions/', data })
}

export function fetchUpdatePermission(permissionId: number | null, data: any) {
  if (permissionId == null) return
  return request.put({ url: `/permissions/${permissionId}`, data })
}

export function fetchDeletePermission(permissionId: number) {
  return request.del({ url: `/permissions/${permissionId}` })
}

export function fetchGetPermissionList(params: any) {
  return request.get<any[]>({
    url: '/permissions/list',
    params
  })
}

export function fetchGetAllPermissionList() {
  return request.get<any[]>({ url: '/permissions/all' })
}

export function fetchGetAllGroupPermissionList() {
  return request.get({ url: '/permissions/group-all' })
}
