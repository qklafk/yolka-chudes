const $ = id => document.getElementById(id)
const dialog = $('modal')
const treePanel = $('tree-panel')
const fullscreenButton = $('fullscreen-button')
const storageKey = 'yolka-chudes-' + year
const firstDay = Date.parse(year + '-12-01T00:00:00+05:00')
const dayLength = 86_400_000
const dayOfCalendar = (now = Date.now()) => 1 + Math.floor((now - firstDay) / dayLength)
const dateLabel = day => day + ' декабря'
const positions = [
  [320, 119], [286, 172], [353, 172],
  [254, 226], [320, 226], [385, 226],
  [221, 280], [287, 280], [353, 280], [419, 280],
  [188, 336], [254, 336], [320, 336], [386, 336], [452, 336],
  [169, 391], [245, 391], [320, 391], [395, 391], [471, 391],
  [212, 448], [284, 448], [356, 448], [428, 448],
  [83, 521], [162, 527], [241, 521], [320, 530], [399, 521], [478, 527], [557, 521],
]

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    return new Set(Array.isArray(saved) ? saved.filter(day => Number.isInteger(day) && day >= 1 && day <= tasks.length) : [])
  } catch {
    return null
  }
}

let completed = readProgress() ?? new Set()
let visibleDay
let openDay = 0

const buttons = positions.map(([x, y], index) => {
  const day = index + 1
  const button = document.createElement('button')
  button.type = 'button'
  button.style.left = x / 640 * 100 + '%'
  button.style.top = y / 576 * 100 + '%'
  button.setAttribute('aria-haspopup', 'dialog')
  button.addEventListener('click', () => showTask(day))
  $('ornaments').append(button)
  return button
})

function render() {
  visibleDay = dayOfCalendar()
  buttons.forEach((button, index) => {
    const day = index + 1
    const unlocked = day <= visibleDay
    const today = day === visibleDay
    const done = unlocked && completed.has(day)
    button.className = ['ornament', day > 24 && 'gift', !unlocked && 'locked', today && 'today', done && 'done'].filter(Boolean).join(' ')
    button.textContent = done ? '✓' : day
    const status = done ? ' — выполнено' : today ? ' — сегодня' : unlocked ? ' — доступно' : ' — скоро'
    button.setAttribute('aria-label', dateLabel(day) + status)
    if (today) button.setAttribute('aria-current', 'date')
    else button.removeAttribute('aria-current')
  })

  const current = visibleDay >= 1 && visibleDay <= tasks.length
  $('daily-label').textContent = current ? 'Задание дня' : 'Адвент-календарь'
  $('daily-date').textContent = current ? dateLabel(visibleDay) : 'Декабрь ' + year
  $('daily-title').textContent = current ? tasks[visibleDay - 1][1] : visibleDay < 1 ? 'Скоро начнём!' : 'Все игрушки открыты!'
  $('daily-copy').textContent = current
    ? completed.has(visibleDay) ? 'Звёздочка уже в твоей копилке.' : 'Твоё задание уже ждёт тебя.'
    : visibleDay < 1 ? 'Первая игрушка откроется 1 декабря.' : 'Выбирай любую игрушку или подарок и возвращайся к заданиям.'
  $('daily-button').hidden = !current
  $('daily-button-text').textContent = completed.has(visibleDay) ? 'Посмотреть задание' : 'Открыть задание'

  const count = [...completed].filter(day => day <= visibleDay).length
  $('progress').value = count
  $('progress-count').textContent = count + ' из ' + tasks.length
  $('progress-copy').textContent = count === tasks.length ? 'Ты собрал все звёздочки!' : 'Отмечай задания, чтобы собирать звёздочки.'
  const earned = rewards.filter(reward => reward.day <= visibleDay && completed.has(reward.day)).length
  $('bonus-summary').textContent = earned ? 'Открыто ' + earned + ' из ' + rewards.length : 'Три сюрприза от учителя'
}

function showTask(day) {
  if (!tasks[day - 1]) return
  if (visibleDay !== dayOfCalendar()) render()
  openDay = day
  const unlocked = day <= visibleDay
  const done = unlocked && completed.has(day)
  const [category, title, copy, icon] = tasks[day - 1]
  $('modal-icon').textContent = unlocked ? icon : '🔒'
  $('modal-label').textContent = dateLabel(day) + (unlocked ? ' · ' + category : '')
  $('modal-title').textContent = unlocked ? title : 'Игрушка ещё закрыта'
  $('modal-copy').textContent = unlocked ? copy : 'Задание откроется ' + (day === visibleDay + 1 ? 'завтра.' : dateLabel(day) + '.')
  $('bonus-list').hidden = true
  $('modal-action').hidden = !unlocked
  $('modal-action').textContent = done ? 'Снять отметку о выполнении' : 'Я выполнил задание!'
  if (!dialog.open) dialog.showModal()
}

function showBonuses() {
  if (visibleDay !== dayOfCalendar()) render()
  openDay = 0
  $('modal-icon').textContent = '🎁'
  $('modal-label').textContent = 'Сюрпризы для класса'
  $('modal-title').textContent = 'Бонусы от учителя'
  $('modal-copy').textContent = 'Отмечай задания в особые дни. Когда бонус откроется, покажи его учителю.'
  const list = $('bonus-list')
  list.replaceChildren()
  for (const reward of rewards) {
    const earned = reward.day <= visibleDay && completed.has(reward.day)
    const item = document.createElement('li')
    const symbol = document.createElement('span')
    symbol.setAttribute('aria-hidden', 'true')
    symbol.textContent = earned ? reward.icon : '🔒'
    const info = document.createElement('div')
    const heading = document.createElement('strong')
    heading.textContent = earned ? reward.title : dateLabel(reward.day)
    const detail = document.createElement('p')
    detail.textContent = earned ? reward.detail : 'Выполни задание этого дня, чтобы открыть сюрприз.'
    info.append(heading, detail)
    item.append(symbol, info)
    list.append(item)
  }
  list.hidden = false
  $('modal-action').hidden = true
  if (!dialog.open) dialog.showModal()
}

$('daily-button').addEventListener('click', () => showTask(dayOfCalendar()))
$('bonuses').addEventListener('click', showBonuses)
function updateFullscreenButton() {
  const expanded = document.fullscreenElement === treePanel || treePanel.classList.contains('tree-expanded')
  $('fullscreen-label').textContent = expanded ? 'Выйти из режима' : 'На весь экран'
  $('fullscreen-icon').textContent = expanded ? '×' : '⛶'
}

function expandTreeInPage(expand) {
  treePanel.classList.toggle('tree-expanded', expand)
  document.body.classList.toggle('tree-expanded-mode', expand)
  updateFullscreenButton()
}

fullscreenButton.addEventListener('click', async () => {
  if (document.fullscreenElement === treePanel) {
    await document.exitFullscreen()
    return
  }
  if (treePanel.classList.contains('tree-expanded')) {
    expandTreeInPage(false)
    return
  }
  try {
    await treePanel.requestFullscreen()
  } catch {
    expandTreeInPage(true)
  }
})
document.addEventListener('fullscreenchange', updateFullscreenButton)
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !dialog.open && treePanel.classList.contains('tree-expanded')) {
    expandTreeInPage(false)
    fullscreenButton.focus()
  }
})
$('modal-action').addEventListener('click', () => {
  if (!openDay || openDay > dayOfCalendar()) return
  completed = readProgress() ?? completed
  if (!completed.delete(openDay)) completed.add(openDay)
  try {
    localStorage.setItem(storageKey, JSON.stringify([...completed]))
  } catch {
    // Keep progress in memory if the browser blocks storage.
  }
  render()
  dialog.close()
})
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return
  const bounds = dialog.getBoundingClientRect()
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close()
})
window.addEventListener('storage', event => {
  if (event.key !== storageKey && event.key !== null) return
  completed = readProgress() ?? completed
  refresh(true)
})

function refresh(force = false) {
  if (!force && visibleDay === dayOfCalendar()) return
  render()
  if (dialog.open) {
    if (openDay) showTask(openDay)
    else showBonuses()
  }
}
window.addEventListener('focus', () => refresh())
document.addEventListener('visibilitychange', () => refresh())
setInterval(refresh, 1000)
render()
