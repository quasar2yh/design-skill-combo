
(() => {
  const all = selector => Array.from(document.querySelectorAll(selector))
  const one = selector => document.querySelector(selector)
  const chart = one('.chart')
  const notes = one('.popover')
  const parts = all('.sankey .part')
  const values = all('.sankey [data-money]')
  const keys = all('.sankey.wide [role="img"][data-part]')
  const money = {}
  const name = {}
  for (const key of keys) {
    const id = key.dataset.part
    money[id] = Math.round(Number(key.querySelector('[data-money]').textContent) * 10)
    name[id] = key.getAttribute('aria-label').replace(/ [\d.]+억 원$/,'')
  }
  const regions = all('.district').map(row => [
    row.querySelector('.place').textContent,
    Math.round(parseFloat(row.querySelector('strong').textContent) * 10)
  ])
  const fixed = value => (value / 10).toFixed(1)
  const amount = id => fixed(money[id]) + '억 원'
  const share = (id,base = 'total') => (100 * money[id] / money[base]).toFixed(1) + '%'
  const regionSum = regions.reduce((sum,row) => sum + row[1],0)
  const diff = Math.abs(regionSum - money.total)
  one('#sum').firstChild.nodeValue = fixed(regionSum)
  one('#gap').firstChild.nodeValue = fixed(diff)
  if (diff) {
    one('.verdict').textContent = '결제 총액과 차이 발생'
    one('.balance').setAttribute('aria-label','지역 합계와 고객 결제 총액의 차이는 ' + fixed(diff) + '억 원입니다.')
  }
  const links = [
    ['total','food'],['total','tip'],['food','shop'],['food','broker'],
    ['tip','rider'],['tip','ops'],['broker','platform'],['ops','platform'],
    ['platform','pg'],['platform','promo'],['platform','server'],['platform','profit']
  ]
  const relatives = (id,backwards) => {
    const family = new Set([id])
    for (const item of family) {
      for (const pair of links) {
        const [from,to] = backwards ? [pair[1],pair[0]] : pair
        if (item === from) family.add(to)
      }
    }
    return family
  }
  const related = {}
  for (const id of Object.keys(money)) {
    related[id] = new Set([...relatives(id,true),...relatives(id,false)])
  }
  const details = id => {
    if (id === 'total') return ['고객 결제 총액 ' + amount(id),'음식값 ' + amount('food') + ' + 배달팁 ' + amount('tip')]
    if (id === 'platform') return ['플랫폼 몫 ' + amount(id),'중개 수수료 ' + amount('broker') + ' + 배달 운영비 ' + amount('ops')]
    const from = links.find(pair => pair[1] === id)[0]
    return [name[id] + ' ' + amount(id),name[from] + ' ' + amount(from) + '의 ' + share(id,from)]
  }
  let active = ''
  let touched = ''
  function clearSelection() {
    active = ''
    touched = ''
    notes.hidden = true
    parts.forEach(part => part.classList.remove('quiet','active'))
  }
  function show(id,x,y) {
    if (active !== id) {
      active = id
      for (const part of parts) {
        part.classList.toggle('quiet',!related[id].has(part.dataset.part))
        part.classList.toggle('active',part.dataset.part === id)
      }
      const [title,hint] = details(id)
      notes.querySelector('b').textContent = title
      notes.querySelector('span').textContent = hint
      notes.hidden = false
    }
    const h = notes.offsetHeight
    const w = notes.offsetWidth
    const left = Math.min(window.innerWidth - w - 12,Math.max(12,x - w / 2))
    const top = y > h + 34 ? y - h - 22 : y + 26
    notes.style.left = left + 'px'
    notes.style.top = top + 'px'
  }
  chart.addEventListener('pointermove',event => {
    if (event.pointerType !== 'mouse') return
    const part = event.target.closest('[data-part]')
    if (part) show(part.dataset.part,event.clientX,event.clientY)
    else if (active) clearSelection()
  })
  chart.addEventListener('pointerleave',event => {
    if (event.pointerType === 'mouse') clearSelection()
  })
  document.addEventListener('pointerdown',event => {
    const part = event.target.closest('.sankey [data-part]')
    if (!part || (event.pointerType !== 'mouse' && part.dataset.part === touched)) {
      clearSelection()
    } else if (event.pointerType !== 'mouse') {
      touched = part.dataset.part
      show(touched,event.clientX,event.clientY)
    }
  })
  chart.addEventListener('focusin',event => {
    const part = event.target.closest('[data-part]')
    if (!part || !part.matches(':focus-visible')) return
    const rect = part.getBoundingClientRect()
    show(part.dataset.part,rect.left + rect.width / 2,rect.top + rect.height / 2)
  })
  chart.addEventListener('focusout',event => {
    if (!touched) clearSelection()
  })
  document.addEventListener('keydown',event => {
    if (event.key === 'Escape') clearSelection()
  })
  window.addEventListener('resize',clearSelection)
  window.addEventListener('scroll',clearSelection,{passive:true})
  const caption = one('.takeaway')
  const opening = caption.innerHTML
  const buttons = all('[data-mode]')
  function display(mode) {
    clearSelection()
    const ratio = mode === 'share'
    chart.classList.toggle('share-mode',ratio)
    buttons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mode === mode)))
    for (const label of values) {
      const id = label.dataset.money
      if (id === 'total') continue
      label.textContent = ratio ? share(id) : fixed(money[id])
      label.closest('[data-part]').setAttribute('aria-label',name[id] + ' ' + amount(id) + (ratio ? ', 전체의 ' + share(id) : ''))
    }
    caption.innerHTML = ratio ? '고객 결제 총액 <strong>52.0억 원</strong>에서 각 항목이 차지하는 비중입니다.' : opening
  }
  buttons.forEach(button => button.addEventListener('click',() => display(button.dataset.mode)))
  one('.mode').hidden = false
  const download = one('.csv')
  download.addEventListener('click',() => {
    const rows = [
      ['정산월','구분','기준','항목','금액(억 원)'],
      ['2026-11','총액','고객',name.total,fixed(money.total)]
    ]
    for (const [source,destination] of links) {
      if (destination !== 'platform') {
        rows.push(['2026-11','정산 흐름',name[source],name[destination],fixed(money[destination])])
      }
      if (destination === 'ops') {
        rows.push(['2026-11','소계','중개 수수료 + 배달 운영비',name.platform,fixed(money.platform)])
      }
    }
    for (const [place,value] of regions) rows.push(['2026-11','지역별 결제',name.total,place,fixed(value)])
    rows.push(['2026-11','지역 합계',name.total,'5개 지역 합계',fixed(regionSum)])
    const content = rows.map(row => row.join(',')).join('\r\n')
    const data = new Blob(['\uFEFF',content],{type:'text/csv;charset=utf-8'})
    const url = URL.createObjectURL(data)
    const a = document.createElement('a')
    a.href = url
    a.download = '한끼배달_2026-11_정산.csv'
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => URL.revokeObjectURL(url),3000)
  })
  download.hidden = false
})()
