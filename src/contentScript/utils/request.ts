import Toastify from 'toastify-js'
interface Result {
  status: any
  message: string
  data: any
}

interface RetryConfig {
  retries: number
  minTimeout: number
  maxTimeout: number
}

interface RequestConfig {
  retry?: boolean
  retryConfig?: Partial<RetryConfig>
  timeout?: number
}

const defaultRetryConfig: RetryConfig = {
  retries: 3,
  minTimeout: 1000,
  maxTimeout: 30000,
}

class HttpRequest {
  private baseURL: string
  private defaultConfig: RequestConfig

  constructor(baseURL: string = '', defaultConfig: RequestConfig = {}) {
    this.baseURL = baseURL
    this.defaultConfig = {
      retry: true,
      retryConfig: { ...defaultRetryConfig },
      timeout: 30000,
      ...defaultConfig,
    }
  }

  // 延迟函数
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
  }

  // 重试机制
  private async withRetry<T>(fn: () => Promise<T>, retryConfig: RetryConfig): Promise<T> {
    let lastError: Error

    for (let attempt = 0; attempt <= retryConfig.retries; attempt++) {
      try {
        return await fn()
      } catch (error) {
        lastError = error as Error

        // 如果是最后一次尝试，直接抛出错误
        if (attempt === retryConfig.retries) {
          break
        }

        // 计算退避时间（指数退避）
        const timeout = Math.min(
          retryConfig.minTimeout * Math.pow(2, attempt),
          retryConfig.maxTimeout,
        )

        console.warn(`请求失败，第 ${attempt + 1} 次重试，等待 ${timeout}ms`, error)
        await this.delay(timeout)
      }
    }

    throw lastError!
  }

  // 超时控制
  private async withTimeout<T>(promise: Promise<T>, timeout: number): Promise<T> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(`请求超时 (${timeout}ms)`)), timeout)
    })

    return Promise.race([promise, timeoutPromise])
  }

  // 处理响应
  private async handleResponse(response: Response): Promise<Result> {
    if (!response.ok) {
      Toastify({
        text: response.statusText,
        duration: 3000,
        gravity: 'top',
        position: 'center',
        backgroundColor: 'linear-gradient(to right, #ff5f6d, #ffc371)',
      })
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const result: Result = await response.json()

    // 可以根据需要在这里处理特定的业务逻辑状态码
    if (response.status !== 200) {
      Toastify({
        text: result.message,
        duration: 3000,
        gravity: 'top',
        position: 'center',
        backgroundColor: 'linear-gradient(to right, #ff5f6d, #ffc371)',
      })
      throw new Error(result.message || '请求失败')
    }

    return result
  }

  // 通用请求方法
  private async request(
    url: string,
    options: RequestInit,
    config: RequestConfig = {},
  ): Promise<Result> {
    const mergedConfig = { ...this.defaultConfig, ...config }
    const fullUrl = this.baseURL + url

    const requestFn = async (): Promise<Result> => {
      const fetchPromise = fetch(fullUrl, options)

      // 应用超时控制
      const response = mergedConfig.timeout
        ? await this.withTimeout(fetchPromise, mergedConfig.timeout)
        : await fetchPromise

      return await this.handleResponse(response)
    }

    // 应用重试机制
    if (mergedConfig.retry) {
      const retryConfig = { ...defaultRetryConfig, ...mergedConfig.retryConfig }
      return await this.withRetry(requestFn, retryConfig)
    }

    return await requestFn()
  }

  async get(url: string, params: any = {}, config?: RequestConfig): Promise<Result> {
    const queryString = new URLSearchParams(params).toString()
    const fullUrl = queryString ? `${url}?${queryString}` : url

    return this.request(
      fullUrl,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
      },
      config,
    )
  }

  async post(url: string, params: any = {}, config?: RequestConfig): Promise<Result> {
    return this.request(
      url,
      {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      },
      config,
    )
  }

  async put(url: string, params: any = {}, config?: RequestConfig): Promise<Result> {
    return this.request(
      url,
      {
        method: 'PUT',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
      },
      config,
    )
  }

  async delete(url: string, params: any = {}, config?: RequestConfig): Promise<Result> {
    const queryString = new URLSearchParams(params).toString()
    const fullUrl = queryString ? `${url}?${queryString}` : url

    return this.request(
      fullUrl,
      {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
        },
      },
      config,
    )
  }
}

const request = new HttpRequest()

// 也可以创建带有基础 URL 和自定义配置的实例
// const http = new HttpRequest('https://api.example.com', {
//   timeout: 10000,
//   retryConfig: {
//     retries: 5,
//     minTimeout: 2000,
//   }
// });

export { HttpRequest, request }
export type { Result, RetryConfig, RequestConfig }
