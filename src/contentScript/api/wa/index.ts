import { wbs } from '../../utils/WhatsBotStatus'

const baseUrl = 'http://127.0.0.1:8000'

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
export async function switchAIReply() {
  try {
    fetch(`${baseUrl}/api/switch/ai_reply`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    })
      .then((response) => {
        return response.json()
      })
      .then((data) => {
        if (data.status === 'ok') {
          console.log(data.message)
          wbs.setReplyMode(data.message)
        }
      })
  } catch (error) {
    console.log(error)
  }
}

// /api/filter/phone
export async function setPhoneFilter() {
  try {
    fetch(`${baseUrl}/api/filter/phone`, {
      method: 'POSt',
      headers: {
        Accept: 'application/json',
      },
      body: JSON.stringify({
        phoneNumbers: wbs.phoneFilter.join(','),
      }),
    })
      .then((response) => {
        return response.json()
      })
      .then((data) => {
        console.log(data)
      })
  } catch (error) {
    console.log(error)
  }
}
