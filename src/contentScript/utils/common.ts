import Toastify from 'toastify-js'

export function copyToClipboard(text: string) {
  navigator.clipboard
    .writeText(text)
    .then(() => {
      Toastify({
        text: '复制成功',
        duration: 3000,
        gravity: 'top',
        position: 'center',
        backgroundColor: '#4faf47',
        className: 'toastify-custom',
      }).showToast()
    })
    .catch((err) => {
      Toastify({
        text: '复制失败',
        duration: 3000,
        gravity: 'top',
        position: 'center',
        backgroundColor: '#d33f33',
        className: 'toastify-custom',
      }).showToast()
    })
}
