import { wbs } from '../../utils/WhatsBotStatus'
import { request } from '../../utils/request'

const url = 'http://127.0.0.1:8000/api'
const baseUrl = 'http://127.0.0.1:8000'

// 优化版本
export async function getWaQrCode() {
  return await request.get(`${url}/qrcode`)
}

export async function setWaPhoneFilter() {
  return await request.post(`${url}/filter/phone`, {
    phoneNumbers: wbs.phoneFilter.join(','),
  })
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

// ================================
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

// /api/filter/phone
export async function setPhoneFilter() {
  try {
    const response = await fetch(`${baseUrl}/api/filter/phone`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
      },
      body: JSON.stringify({
        phoneNumbers: wbs.phoneFilter.join(','),
      }),
    })
    if (!response.ok) {
      console.error('Failed to set phone filter\n' + response.status + '' + response.statusText)
      throw new Error('Failed to set phone filter ' + response.status)
    }
    await response.json()
    return true
  } catch (error) {
    console.error('Setup failed: Please check if the robot is started error: \t' + error)
    return false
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
