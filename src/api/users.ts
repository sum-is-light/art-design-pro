import request from '@/utils/http'
import { AppRouteRecord } from '@/types/router'

export function changeStatusUserAPI(userId: number, enabled: boolean) {
  return request.put({ url: `/users/change-status/${userId}`, data: { enable: enabled } })
}

export function createUserAPI(data: any) {
  return request.post({ url: '/users/', data })
}

export function updateUserAPI(userId: number | null, data: any) {
  if (userId == null) return
  return request.put({ url: `/users/${userId}`, data })
}

export function deleteUserAPI(userId: number) {
  return request.del({ url: `/users/${userId}` })
}

export function fetchUserInfoByIdAPI(userId: number | null) {
  if (userId == null) return
  return request.get({ url: `/users/${userId}` })
}

export function dispatchUserRoleAPI(userId: number | null, rid: any ) {
  if (userId == null || rid == null) return
  return request.post({ url: `/users/dispatch/${userId}`, data: { rid } })
}

export function updateSelfAPI(data: any) {
  return request.post({ url: '/users/update', data })
}

export function updateSelfPWDAPI(data: any) {
  return request.post({ url: '/users/change-pwd', data })
}

export function uploadAvatarFile(form: any) {
  return request.post({
    url: '/users/upload-avatar',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}
