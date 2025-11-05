import { wbs } from '../../utils/WhatsBotStatus'
import { request } from '../../utils/request'

const url = 'http://127.0.0.1:8000/api'
const baseUrl = 'http://127.0.0.1:8000'

/*
 * ==================================
 *  v2 api
 * ==================================
 * */
export async function getWaQrCode() {
  return await request.get(`${url}/qrcode`)
}

export async function setWaPhoneFilter(param: any, status: any) {
  return await request.get(`${url}/filter/${param}/${status}`)
}

export async function waSwitchAIReply() {
  return await request.get(`${url}/switch/ai_reply`)
}

export async function switchOnlineStatus(param: any) {
  return await request.get(`${url}/switch/online`, param)
}

// setOfflineMessage
export async function setOfflineMessage(data: any) {
  return await request.post(`${url}/offline/message`, data)
}

export async function getWaStatusReply() {
  return await request.get(`${url}/status/ai_reply`)
}

export async function postWaAdvertisement() {
  return await request.post(`${url}/advertisement`, {
    authorization: wbs.authorization,
    salesAgent: wbs.salesAgent,
  })
}

export async function putWaAdvertisement(params: any) {
  return await request.put(`${url}/advertisement`, params)
}

export async function postFeedback(params: any) {
  return await request.post(`${url}/feedback`, params)
}

export async function setFilterPhone(data: any) {
  return await request.post(`${url}/filter/phone`, data)
}

/*
 * ==================================
 *  script api
 * ==================================
 * */
export async function getLabelsAndChatsApi() {
  return await request.get(`${url}/labelsAndChats`)
}

export async function getLabelsApi() {
  return await request.get(`${url}/labels`)
}

export async function getChatListApi() {
  return await request.get(`${url}/chatList`)
}

export async function getContactsExportApi(param: any) {
  return await request.get(`${url}/contacts/export`, param)
}

/*
 * ==================================
 *  v1 api
 * ==================================
 * */
export async function getQrCode() {
  try {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 10000)
    const response = await fetch(`${baseUrl}/api/qrcode`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: controller.signal,
    })
    clearTimeout(timeoutId)
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    const data = await response.json()
    return data
  } catch (error) {
    console.log(error)
    return { status: 'error', message: 'request_failed', error: String(error) }
  }
}

// /api/switch/ai_reply
export async function switchAIReply(): Promise<any> {
  try {
    const response = await fetch(`${baseUrl}/api/switch/ai_reply`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    })
    if (!response.ok) throw new Error('request_failed')
    return await response.json()
  } catch (error) {
    console.log(error)
  }
}

export const getAdvertisement = async (): Promise<any> => {
  try {
    const response = await fetch(`${baseUrl}/api/advertisement`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        authorization: wbs.authorization,
        salesAgent: wbs.salesAgent,
      }),
    })
    if (!response.ok) {
      alert('Failed to get advertisement\n' + response.status + '' + response.statusText)
      throw new Error('Failed to get advertisement ' + response.status)
    } else {
      return await response.json()
    }
  } catch (err) {
    console.log(err)
  }
}

export const massSendingApi = async (data: any) => {
  const response = await fetch(`${baseUrl}/api/mass_sending`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  return response
}
export const massSendingApiUpload = async (data: any) => {
  const response = await fetch(`${baseUrl}/api/mass_sending`, {
    method: 'POST',
    body: data,
  })
  return response
}

/**
 * 通用文件下载函数
 * @param path 接口地址
 * @param params 查询参数对象，可选
 * @param filename 下载文件名，可选
 */
export async function downloadFile(path: string, params?: Record<string, any>, filename?: string) {
  try {
    // 构建带查询参数的 URL
    const query = params
      ? '?' + new URLSearchParams(params as Record<string, string>).toString()
      : ''

    const response = await fetch(url + path + query, {
      method: 'GET',
    })

    if (!response.ok) {
      throw new Error(`请求失败，状态码: ${response.status}`)
    }

    const blob = await response.blob()
    const downloadUrl = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = downloadUrl

    // 文件名处理：优先参数 filename，其次取响应头
    const contentDisposition = response.headers.get('Content-Disposition')
    if (!filename && contentDisposition) {
      const match = contentDisposition.match(/filename="?([^"]+)"?/)
      if (match && match[1]) filename = match[1]
    }
    link.download = filename || `file_${Date.now()}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(downloadUrl)
  } catch (err) {
    console.error('下载失败', err)
  }
}
