import { request } from '../../utils/request'

const url = 'http://127.0.0.1:9000'

export async function getActivationCodeApply(param: any) {
  return await request.get(`${url}/bot/activation/apply/${param}`)
}
export async function postActivationCodeApply(data: any) {
  return await request.post(`${url}/bot/activation/apply`, data)
}
