import { ofetch } from 'ofetch'

/**
 * Small HTTP client on ofetch that keeps the parts of the @nuxtjs/axios API this app uses:
 * $get/$post/$patch/$put/$delete (resolve to the body), calling the client with a request config,
 * and onRequest/onError hooks. Errors are shaped like axios errors ({ config, response: { status, data } }).
 */
export function createHttpClient() {
  const requestHooks = []
  const errorHooks = []

  const responseTypeMap = {
    arraybuffer: 'arrayBuffer',
    blob: 'blob',
    text: 'text',
    json: 'json'
  }

  async function send(config) {
    config.headers = { ...(config.headers || {}) }
    for (const hook of requestHooks) {
      await hook(config)
    }

    try {
      const response = await ofetch.raw(config.url, {
        method: (config.method || 'GET').toUpperCase(),
        headers: config.headers,
        body: config.data,
        query: config.params,
        timeout: config.timeout,
        signal: config.signal,
        responseType: responseTypeMap[config.responseType] || undefined,
        retry: 0
      })
      return {
        data: response._data,
        status: response.status,
        statusText: response.statusText,
        headers: Object.fromEntries(response.headers.entries()),
        config
      }
    } catch (fetchError) {
      const error = new Error(fetchError.message)
      error.config = config
      error.isAxiosError = true
      if (fetchError.response) {
        error.response = {
          status: fetchError.response.status,
          statusText: fetchError.response.statusText,
          data: fetchError.data,
          headers: Object.fromEntries(fetchError.response.headers.entries())
        }
      }
      let result = Promise.reject(error)
      for (const hook of errorHooks) {
        result = result.catch((err) => hook(err))
      }
      return result
    }
  }

  const client = (config) => send({ ...config })

  client.request = client
  client.onRequest = (fn) => requestHooks.push(fn)
  client.onError = (fn) => errorHooks.push(fn)

  for (const method of ['get', 'delete', 'head']) {
    client[method] = (url, config = {}) => send({ ...config, method, url })
    client['$' + method] = (url, config = {}) => client[method](url, config).then((res) => res.data)
  }
  for (const method of ['post', 'put', 'patch']) {
    client[method] = (url, data, config = {}) => send({ ...config, method, url, data })
    client['$' + method] = (url, data, config = {}) => client[method](url, data, config).then((res) => res.data)
  }

  return client
}
