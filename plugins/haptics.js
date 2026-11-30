import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'
import { legacyContext, legacyInject, setGlobals } from '~/utils/nuxtCompat'

const globals = {}

const hapticsImpactHeavy = async () => {
  await Haptics.impact({ style: ImpactStyle.Heavy })
}
globals.$hapticsImpactHeavy = hapticsImpactHeavy

const hapticsImpactMedium = async () => {
  await Haptics.impact({ style: ImpactStyle.Medium })
}
globals.$hapticsImpactMedium = hapticsImpactMedium

const hapticsImpactLight = async () => {
  await Haptics.impact({ style: ImpactStyle.Light })
}
globals.$hapticsImpactLight = hapticsImpactLight

const hapticsVibrate = async () => {
  await Haptics.vibrate()
}
globals.$hapticsVibrate = hapticsVibrate

const hapticsNotificationSuccess = async () => {
  await Haptics.notification({ type: NotificationType.Success })
}
globals.$hapticsNotificationSuccess = hapticsNotificationSuccess

const hapticsNotificationWarning = async () => {
  await Haptics.notification({ type: NotificationType.Warning })
}
globals.$hapticsNotificationWarning = hapticsNotificationWarning

const hapticsNotificationError = async () => {
  await Haptics.notification({ type: NotificationType.Error })
}
globals.$hapticsNotificationError = hapticsNotificationError

const hapticsSelectionStart = async () => {
  await Haptics.selectionStart()
}
globals.$hapticsSelectionStart = hapticsSelectionStart

const hapticsSelectionChanged = async () => {
  await Haptics.selectionChanged()
}
globals.$hapticsSelectionChanged = hapticsSelectionChanged

const hapticsSelectionEnd = async () => {
  await Haptics.selectionEnd()
}
globals.$hapticsSelectionEnd = hapticsSelectionEnd

export default defineNuxtPlugin((nuxtApp) => {
  const { store } = legacyContext(nuxtApp)
  const inject = legacyInject(nuxtApp)
  setGlobals(nuxtApp, globals)
  inject('hapticsImpact', () => {
    const hapticFeedback = store.state.globals.hapticFeedback
    if (hapticFeedback === 'OFF') return
    if (hapticFeedback === 'LIGHT') return hapticsImpactLight()
    if (hapticFeedback === 'MEDIUM') return hapticsImpactMedium()
    return hapticsImpactHeavy()
  })
})
