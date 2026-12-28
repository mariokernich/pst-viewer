import { app } from 'electron'
import type { LanguageSetting } from '../shared/types'
import { settings } from './store'

const de = {
  appName: 'PST Viewer',
  file: 'Ablage',
  fileWin: 'Datei',
  open: 'Öffnen …',
  openFolder: 'Ordner öffnen …',
  openRecent: 'Zuletzt geöffnet',
  clearRecent: 'Liste leeren',
  noRecent: 'Keine Einträge',
  closeFile: 'Datei schließen',
  edit: 'Bearbeiten',
  find: 'Suchen',
  filters: 'Suchfilter',
  view: 'Darstellung',
  toggleSidebar: 'Seitenleiste ein-/ausblenden',
  showHeaders: 'Internet-Kopfzeilen anzeigen',
  appearance: 'Erscheinungsbild',
  appearanceSystem: 'Wie System',
  appearanceLight: 'Hell',
  appearanceDark: 'Dunkel',
  language: 'Sprache',
  languageSystem: 'Wie System',
  window: 'Fenster',
  help: 'Hilfe',
  searchHelp: 'Suchsyntax',
  openDialogTitle: 'E-Mail-Datei öffnen',
  openFolderDialogTitle: 'Ordner mit E-Mails öffnen',
  openDialogButton: 'Öffnen',
  grantAccessTitle: 'Zugriff erlauben',
  grantAccessMessage: 'Bitte bestätigen Sie die Datei, damit PST Viewer sie erneut öffnen darf.',
  mailFilter: 'E-Mail-Dateien (PST, MSG, EML, MBOX)',
  allFiles: 'Alle Dateien',
  saveAttachmentTitle: 'Anhang speichern',
  saveAllTitle: 'Ordner für Anhänge wählen',
  saveAllButton: 'Hier speichern',
  about: 'Über PST Viewer',
  openLink: 'Link im Browser öffnen',
  copyLink: 'Link kopieren',
  openLinkQuestion: 'Diesen Link im Browser öffnen?',
  cancel: 'Abbrechen',
  exportPdf: 'Als PDF exportieren …',
  exportEml: 'Als E-Mail-Datei (.eml) exportieren …',
  exportText: 'Als Text exportieren …',
  print: 'Drucken …',
  exportPdfTitle: 'Als PDF exportieren',
  exportEmlTitle: 'Als E-Mail-Datei exportieren',
  exportTextTitle: 'Als Text exportieren',
  pdfFilter: 'PDF-Dokument',
  emlFilter: 'E-Mail-Nachricht',
  textFilter: 'Textdatei',
  checkForUpdates: 'Nach Updates suchen …',
  autoCheckUpdates: 'Automatisch nach Updates suchen',
  restartToUpdate: 'Neu starten und Update installieren',
  updateReady: 'Version {version} ist bereit',
  updateReadyDetail: 'PST Viewer wird neu gestartet, um das Update zu installieren. Sonst wird es beim nächsten Beenden installiert.',
  restartNow: 'Jetzt neu starten',
  later: 'Später',
  upToDate: 'PST Viewer ist auf dem neuesten Stand',
  upToDateDetail: 'Version {version} ist die aktuelle Version.',
  updateFailed: 'Suche nach Updates fehlgeschlagen',
  updateFailedDetail: 'GitHub ist gerade nicht erreichbar. Bitte versuchen Sie es später noch einmal.',
  website: 'Webseite und Hilfe',
  sourceCode: 'Quellcode auf GitHub',
  reportProblem: 'Problem melden',
  rateApp: 'PST Viewer im App Store bewerten …'
}

type Strings = typeof de

const en: Strings = {
  appName: 'PST Viewer',
  file: 'File',
  fileWin: 'File',
  open: 'Open…',
  openFolder: 'Open Folder…',
  openRecent: 'Open Recent',
  clearRecent: 'Clear Menu',
  noRecent: 'No Recent Files',
  closeFile: 'Close File',
  edit: 'Edit',
  find: 'Find',
  filters: 'Search Filters',
  view: 'View',
  toggleSidebar: 'Toggle Sidebar',
  showHeaders: 'Show Internet Headers',
  appearance: 'Appearance',
  appearanceSystem: 'System',
  appearanceLight: 'Light',
  appearanceDark: 'Dark',
  language: 'Language',
  languageSystem: 'System',
  window: 'Window',
  help: 'Help',
  searchHelp: 'Search Syntax',
  openDialogTitle: 'Open Mail File',
  openFolderDialogTitle: 'Open Folder with Emails',
  openDialogButton: 'Open',
  grantAccessTitle: 'Allow Access',
  grantAccessMessage: 'Please confirm the file so that PST Viewer may open it again.',
  mailFilter: 'Mail Files (PST, MSG, EML, MBOX)',
  allFiles: 'All Files',
  saveAttachmentTitle: 'Save Attachment',
  saveAllTitle: 'Choose a Folder for the Attachments',
  saveAllButton: 'Save Here',
  about: 'About PST Viewer',
  openLink: 'Open Link in Browser',
  copyLink: 'Copy Link',
  openLinkQuestion: 'Open this link in your browser?',
  cancel: 'Cancel',
  exportPdf: 'Export as PDF…',
  exportEml: 'Export as Email File (.eml)…',
  exportText: 'Export as Text…',
  print: 'Print…',
  exportPdfTitle: 'Export as PDF',
  exportEmlTitle: 'Export as Email File',
  exportTextTitle: 'Export as Text',
  pdfFilter: 'PDF Document',
  emlFilter: 'Email Message',
  textFilter: 'Text File',
  checkForUpdates: 'Check for Updates…',
  autoCheckUpdates: 'Check for Updates Automatically',
  restartToUpdate: 'Restart to Install Update',
  updateReady: 'Version {version} is ready',
  updateReadyDetail: 'PST Viewer restarts to install the update. Otherwise it is installed the next time you quit.',
  restartNow: 'Restart Now',
  later: 'Later',
  upToDate: 'PST Viewer is up to date',
  upToDateDetail: 'Version {version} is the latest version.',
  updateFailed: 'Couldn’t check for updates',
  updateFailedDetail: 'GitHub can’t be reached right now. Try again later.',
  website: 'Website and Help',
  sourceCode: 'Source Code on GitHub',
  reportProblem: 'Report a Problem',
  rateApp: 'Rate PST Viewer in the App Store…'
}

function systemLocale(): string {
  return app.getPreferredSystemLanguages()[0] ?? app.getLocale()
}

export function languageSetting(): LanguageSetting {
  return settings().get('language') ?? 'system'
}

export function setLanguageSetting(language: LanguageSetting): void {
  settings().set('language', language)
}

/** UI language: the user's choice, or the system language if supported. */
export function uiLocale(): 'de' | 'en' {
  const setting = languageSetting()
  if (setting !== 'system') return setting
  return systemLocale().toLowerCase().startsWith('de') ? 'de' : 'en'
}

/** Locale for dates and numbers, keeping regional conventions (e.g. en-DE). */
export function formatLocale(): string {
  const system = systemLocale()
  return system.toLowerCase().startsWith(uiLocale()) ? system : uiLocale()
}

export function t(): Strings {
  return uiLocale() === 'de' ? de : en
}
