import { ref } from 'vue'

const message = ref<string>('')
const visible = ref<boolean>(false)

let timer: ReturnType<typeof setTimeout> | null = null

export function useToast() {

  function toast(msg: string, duration: number = 3000): void {
    message.value = msg
    visible.value = true

    if (timer) {
      clearTimeout(timer)
    }

    timer = setTimeout(() => {
      visible.value = false
    }, duration)
  }

  return {
    message,
    visible,
    toast
  }
}