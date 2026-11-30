import { reactive } from 'vue'
import { Capacitor } from '@capacitor/core'
import { AbsDownloader, AbsFileSystem } from '@/plugins/capacitor'
import enUsStrings from '../strings/en-us.json'
import { eventBus } from '~/utils/eventBus'
import { setGlobals } from '~/utils/nuxtCompat'

const globals = {}
let vueGlobals = null
const stringFiles = import.meta.glob('../strings/*.json')

const defaultCode = 'en-us'
let $localStore = null

const languageCodeMap = {
  be: { label: 'Беларуская', dateFnsLocale: 'be' },
  bn: { label: 'বাংলা', dateFnsLocale: 'bn' },
  bg: { label: 'Български', dateFnsLocale: 'bg' },
  ca: { label: 'Català', dateFnsLocale: 'ca' },
  cs: { label: 'Čeština', dateFnsLocale: 'cs' },
  da: { label: 'Dansk', dateFnsLocale: 'da' },
  de: { label: 'Deutsch', dateFnsLocale: 'de' },
  'en-us': { label: 'English', dateFnsLocale: 'enUS' },
  es: { label: 'Español', dateFnsLocale: 'es' },
  fi: { label: 'Suomi', dateFnsLocale: 'fi' },
  fr: { label: 'Français', dateFnsLocale: 'fr' },
  hr: { label: 'Hrvatski', dateFnsLocale: 'hr' },
  it: { label: 'Italiano', dateFnsLocale: 'it' },
  lt: { label: 'Lietuvių', dateFnsLocale: 'lt' },
  hu: { label: 'Magyar', dateFnsLocale: 'hu' },
  nl: { label: 'Nederlands', dateFnsLocale: 'nl' },
  no: { label: 'Norsk', dateFnsLocale: 'no' },
  pl: { label: 'Polski', dateFnsLocale: 'pl' },
  'pt-br': { label: 'Português (Brasil)', dateFnsLocale: 'ptBR' },
  ru: { label: 'Русский', dateFnsLocale: 'ru' },
  sl: { label: 'Slovenščina', dateFnsLocale: 'sl' },
  sv: { label: 'Svenska', dateFnsLocale: 'sv' },
  tr: { label: 'Türkçe', dateFnsLocale: 'tr' },
  uk: { label: 'Українська', dateFnsLocale: 'uk' },
  'vi-vn': { label: 'Tiếng Việt', dateFnsLocale: 'vi' },
  'zh-cn': { label: '简体中文 (Simplified Chinese)', dateFnsLocale: 'zhCN' }
}

function supplant(str, subs) {
  // source: http://crockford.com/javascript/remedial.html
  return str.replace(/{([^{}]*)}/g, function (a, b) {
    var r = subs[b]
    return typeof r === 'string' || typeof r === 'number' ? r : a
  })
}

function syncDownloadNotificationStrings() {
  if (Capacitor.getPlatform() !== 'android') return
  AbsDownloader.setDownloadNotificationStrings({
    preparing: globals.$strings.MessagePreparingDownloads,
    downloadingFile: globals.$strings.MessageDownloadingFile,
    waitingForStorage: globals.$strings.MessageWaitingForAvailableStorage,
    downloads: globals.$strings.HeaderDownloads,
    cancel: globals.$strings.ButtonCancel
  }).catch((error) => console.warn('Failed to update download notification strings', error))
  AbsFileSystem.setFolderPickerStrings({
    writeAccessRequired: globals.$strings.MessageStorageWriteAccessRequired,
    allow: globals.$strings.ButtonAllow,
    cancel: globals.$strings.ButtonCancel,
    accessDenied: globals.$strings.MessageStorageAccessDenied,
    permissionDenied: globals.$strings.MessageStoragePermissionDenied
  }).catch((error) => console.warn('Failed to update folder picker strings', error))
}

globals.$languageCodeOptions = Object.keys(languageCodeMap).map((code) => {
  return {
    text: languageCodeMap[code].label,
    value: code
  }
})

globals.$languageCodes = reactive({
  default: defaultCode,
  current: defaultCode,
  local: null,
  server: null
})

globals.$strings = reactive({ ...enUsStrings })

globals.$getString = (key, subs) => {
  if (!globals.$strings[key]) return ''
  if (subs && Array.isArray(subs) && subs.length) {
    return supplant(globals.$strings[key], subs)
  }
  return globals.$strings[key]
}

globals.$formatNumber = (num) => {
  return Intl.NumberFormat(globals.$languageCodes.current).format(num)
}

var translations = {
  [defaultCode]: enUsStrings
}

function loadTranslationStrings(code) {
  return new Promise((resolve) => {
    const load = stringFiles[`../strings/${code}.json`]
    if (!load) return resolve(null)
    load()
      .then((fileContents) => {
        resolve(fileContents.default)
      })
      .catch((error) => {
        console.error('Failed to load i18n strings', code, error)
        resolve(null)
      })
  })
}

async function loadi18n(code) {
  if (!code) return false
  if (globals.$languageCodes.current == code) {
    // already set
    return false
  }

  const strings = translations[code] || (await loadTranslationStrings(code))
  if (!strings) {
    console.warn(`Invalid lang code ${code}`)
    return false
  }

  translations[code] = strings
  globals.$languageCodes.current = code
  $localStore.setLanguage(code)

  for (const key in globals.$strings) {
    globals.$strings[key] = strings[key] || translations[defaultCode][key]
  }

  vueGlobals.$setDateFnsLocale(languageCodeMap[code].dateFnsLocale)
  syncDownloadNotificationStrings()

  eventBus.$emit('change-lang', code)
  return true
}

globals.$setLanguageCode = loadi18n

// Set the servers default language code, does not override users local language code
globals.$setServerLanguageCode = (code) => {
  if (!code) return

  if (!languageCodeMap[code]) {
    console.warn('invalid server language in', code)
  } else {
    globals.$languageCodes.server = code
    if (!globals.$languageCodes.local && code !== defaultCode) {
      loadi18n(code)
    }
  }
}

// Initialize with language code in localStorage if valid
async function initialize() {
  const localLanguage = await $localStore.getLanguage()
  if (!localLanguage) return

  if (!languageCodeMap[localLanguage]) {
    console.warn('Invalid local language code', localLanguage)
    $localStore.setLanguage(defaultCode)
  } else {
    globals.$languageCodes.local = localLanguage
    loadi18n(localLanguage)
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  $localStore = nuxtApp.$localStore
  vueGlobals = nuxtApp.vueApp.config.globalProperties
  setGlobals(nuxtApp, globals)
  initialize().finally(syncDownloadNotificationStrings)
})
