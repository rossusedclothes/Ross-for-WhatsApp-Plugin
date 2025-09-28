const baseUrl = "http://127.0.0.1:8000"

async function getQrCode() {
    try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 10000)

        const response = await fetch(`${baseUrl}/api/qrcode`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            signal: controller.signal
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

// 导出API函数
export { getQrCode }