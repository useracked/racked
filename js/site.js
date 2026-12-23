// Racked product site: small, dependency-free behaviour.
(() => {
  const body = document.body
  const $ = (s, el = document) => el.querySelector(s)
  const $$ = (s, el = document) => [...el.querySelectorAll(s)]
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const saveData = Boolean(navigator.connection && navigator.connection.saveData)

  // ---- Contact links. Set data-whatsapp and data-email on <body>. ----
  const whatsapp = (body.dataset.whatsapp || '').replace(/\D/g, '')
  const email = (body.dataset.email || '').trim()
  const message = 'Hi! I’d like a demo of Racked for my gym.'
  $$('[data-demo]').forEach((a) => {
    if (whatsapp) {
      a.href = `https://wa.me/${whatsapp}?text=${encodeURIComponent(message)}`
      a.target = '_blank'
      a.rel = 'noopener'
    } else if (email) {
      a.href = `mailto:${email}?subject=${encodeURIComponent('Racked demo')}&body=${encodeURIComponent(message)}`
    }
  })
  $$('[data-email-link]').forEach((a) => {
    if (email) a.href = `mailto:${email}?subject=${encodeURIComponent('Racked')}`
    else a.hidden = true
  })
  if (!whatsapp && !email) $('[data-contact-missing]')?.removeAttribute('hidden')

  const year = $('[data-year]')
  if (year) year.textContent = String(new Date().getFullYear())

  // ---- Past the hero, the nav's glass deepens. ----
  const nav = $('.nav')
  const hero = $('.hero')
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > (hero ? hero.offsetHeight - 70 : 8))
  onScroll()
  addEventListener('scroll', onScroll, { passive: true })

  // ---- Glass catches the light where the pointer is. ----
  if (!reduceMotion && matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      const g = e.target.closest && e.target.closest('.glass')
      if (!g) return
      const r = g.getBoundingClientRect()
      g.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`)
      g.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`)
    }, { passive: true })
  }

  // ---- Sections rise in once as they arrive. ----
  const rise = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('is-in')
        rise.unobserve(e.target)
      }
    },
    { rootMargin: '0px 0px -8% 0px' }
  )
  $$('[data-rise]').forEach((el) => rise.observe(el))

  // ---- Videos load only near the screen and play only while visible. ----
  const load = (video) => {
    if (video.dataset.loaded) return
    $$('source[data-src]', video).forEach((s) => (s.src = s.dataset.src))
    video.dataset.loaded = '1'
    video.load()
  }
  if (!reduceMotion && !saveData) {
    const players = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            load(e.target)
            e.target.play().catch(() => {})
          } else if (!e.target.paused) e.target.pause()
        }
      },
      { rootMargin: '200px 0px', threshold: 0.15 }
    )
    $$('video[data-autoplay]').forEach((v) => players.observe(v))
  }

  // ---- The tour is folded away: opening it (or the hero's button) plays it. ----
  const tourBox = $('[data-tour]')
  if (tourBox) {
    const video = $('video', tourBox)
    tourBox.addEventListener('toggle', () => {
      if (tourBox.open) { load(video); video.play().catch(() => {}) } else video.pause()
    })
    $$('[data-open-tour]').forEach((a) => a.addEventListener('click', (e) => {
      e.preventDefault()
      tourBox.open = true
      tourBox.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' })
    }))
  }

  // ---- Prices: monthly or yearly, in rupees, dollars, pounds or euros. ----
  // Monthly prices per plan. Yearly is ten months' price (two months free).
  // Change the figures here; the page's rupee text only shows before this runs.
  const PRICES = {
    LKR: { symbol: 'Rs. ', solo: 2900, starter: 4900, studio: 7900, pro: 12900 },
    USD: { symbol: '$', solo: 12, starter: 19, studio: 29, pro: 49 },
    GBP: { symbol: '£', solo: 9, starter: 15, studio: 23, pro: 39 },
    EUR: { symbol: '€', solo: 11, starter: 18, studio: 27, pro: 45 }
  }
  // A first guess from the visitor's time zone; the switch changes it.
  const zone = (Intl.DateTimeFormat().resolvedOptions().timeZone || '')
  let currency = zone === 'Asia/Colombo' ? 'LKR' : zone === 'Europe/London' ? 'GBP' : zone.startsWith('Europe/') ? 'EUR' : 'USD'
  let period = 'monthly'
  const money = (n) => n.toLocaleString('en-US')
  const renderPrices = () => {
    const table = PRICES[currency]
    $$('[data-plan]').forEach((plan) => {
      const monthly = table[plan.dataset.plan]
      const yearly = monthly * 10
      $('.cur', plan).textContent = table.symbol.trim()
      $('.amount', plan).textContent = money(period === 'yearly' ? Math.round(yearly / 12) : monthly)
      $('.billed', plan).textContent = period === 'yearly' ? `${table.symbol}${money(yearly)} billed yearly` : 'Billed monthly'
    })
    $$('[data-billing]').forEach((x) => { x.classList.toggle('is-on', x.dataset.billing === period); x.setAttribute('aria-pressed', String(x.dataset.billing === period)) })
    $$('[data-currency]').forEach((x) => { x.classList.toggle('is-on', x.dataset.currency === currency); x.setAttribute('aria-pressed', String(x.dataset.currency === currency)) })
  }
  $$('[data-billing]').forEach((b) => b.addEventListener('click', () => { period = b.dataset.billing; renderPrices() }))
  $$('[data-currency]').forEach((b) => b.addEventListener('click', () => { currency = b.dataset.currency; renderPrices() }))
  if ($('[data-plan]')) renderPrices()

  // ---- A day at the desk: tabs swap the screenshot. While the section is on screen
  //      they move on by themselves every few seconds, until someone picks one. ----
  const tabsEl = $('[data-tabs]')
  if (tabsEl) {
    const tabs = $$('.tab', tabsEl)
    const panel = $('.tab-panel', tabsEl)
    const imgs = $$('.tab-imgs img', tabsEl)
    const STEP = 6000
    let current = 0
    let auto = !reduceMotion
    let visible = false
    let started = 0
    let paused = false

    const select = (i, focus = false) => {
      current = (i + tabs.length) % tabs.length
      tabs.forEach((t, k) => {
        const on = k === current
        t.setAttribute('aria-selected', String(on))
        t.tabIndex = on ? 0 : -1
        $('.tab-bar i', t).style.transform = 'scaleX(0)'
      })
      const tab = tabs[current]
      imgs.forEach((img) => img.classList.toggle('is-on', img.dataset.key === tab.dataset.img))
      panel.setAttribute('aria-labelledby', tab.id)
      panel.dataset.text = $('.tab-text', tab).textContent
      if (focus) tab.focus()
      // On narrow screens the tabs are a sideways strip: bring this one into view
      // by scrolling the strip only. (scrollIntoView would move the whole page.)
      const strip = tab.parentElement
      if (strip.scrollWidth > strip.clientWidth) {
        const left = tab.offsetLeft - strip.offsetLeft
        if (left < strip.scrollLeft || left + tab.offsetWidth > strip.scrollLeft + strip.clientWidth) {
          strip.scrollTo({ left: left - 16, behavior: reduceMotion ? 'auto' : 'smooth' })
        }
      }
      started = performance.now()
    }
    const stopAuto = () => {
      auto = false
      tabs.forEach((t) => ($('.tab-bar i', t).style.transform = 'scaleX(0)'))
    }

    tabs.forEach((t, i) => t.addEventListener('click', () => { stopAuto(); select(i) }))
    tabsEl.addEventListener('keydown', (e) => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]
      if (!k || !e.target.classList.contains('tab')) return
      e.preventDefault()
      stopAuto()
      select(current + k, true)
    })
    tabsEl.addEventListener('pointerenter', () => (paused = true))
    tabsEl.addEventListener('pointerleave', () => { paused = false; started = performance.now() - elapsed })

    let elapsed = 0
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) started = performance.now() - elapsed
    }, { threshold: 0.35 }).observe(tabsEl)

    const tick = (now) => {
      if (auto && visible && !paused) {
        elapsed = now - started
        $('.tab-bar i', tabs[current]).style.transform = `scaleX(${Math.min(1, elapsed / STEP)})`
        if (elapsed >= STEP) { elapsed = 0; select(current + 1) }
      }
      if (auto) requestAnimationFrame(tick)
    }
    select(0)
    if (auto) requestAnimationFrame(tick)
  }

  // ---- Features: a horizontal track of panels. ----
  // Wide screens (motion allowed): the section pins and the page's scroll
  // slides the track sideways. Otherwise: a row to swipe, with arrow buttons.
  const feat = $('[data-features]')
  if (feat) {
    const stage = $('.features-stage', feat)
    const track = $('.track', feat)
    const panels = $$('.panel', track)
    const index = $('[data-feature-index]', feat)
    const bar = $('.features-progress span', feat)
    const prev = $('[data-feature-prev]', feat)
    const next = $('[data-feature-next]', feat)
    const wide = matchMedia('(min-width: 901px)')
    const last = panels.length - 1
    let pinned = false
    let distance = 0

    // Panels off to the side of a moving track would load late: fetch them early.
    new IntersectionObserver(([e], obs) => {
      if (!e.isIntersecting) return
      $$('img', track).forEach((i) => (i.loading = 'eager'))
      obs.disconnect()
    }, { rootMargin: '1500px 0px' }).observe(feat)

    const clamp = (v) => Math.min(1, Math.max(0, v))
    const progress = () => {
      if (pinned) return clamp(-stage.getBoundingClientRect().top / (stage.offsetHeight - innerHeight))
      const max = track.scrollWidth - track.clientWidth
      return max > 0 ? clamp(track.scrollLeft / max) : 0
    }
    // Where panel i sits in the swipeable row: lined up with the page's left edge.
    const rowLeft = (i) => track.scrollLeft + panels[i].getBoundingClientRect().left - track.getBoundingClientRect().left - parseFloat(getComputedStyle(track).paddingLeft)
    const current = () => {
      if (pinned) return Math.round(progress() * last)
      let best = 0
      panels.forEach((_, i) => { if (Math.abs(rowLeft(i) - track.scrollLeft) < Math.abs(rowLeft(best) - track.scrollLeft)) best = i })
      return best
    }
    const update = () => {
      const p = progress()
      if (pinned) track.style.transform = `translate3d(${-p * distance}px, 0, 0)`
      const i = current()
      bar.style.transform = `scaleX(${p})`
      index.textContent = String(i + 1).padStart(2, '0')
      prev.disabled = p <= 0.001
      next.disabled = p >= 0.999
    }
    const layout = () => {
      pinned = wide.matches && !reduceMotion
      feat.classList.toggle('is-pinned', pinned)
      track.style.transform = ''
      stage.style.height = ''
      if (pinned) {
        // Far enough for the last panel to end where the first one starts.
        const end = panels[last].getBoundingClientRect().right - track.getBoundingClientRect().left
        distance = Math.max(0, end + parseFloat(getComputedStyle(track).paddingRight) - track.clientWidth)
        stage.style.height = `${innerHeight + distance}px`
      }
      update()
    }
    const go = (step) => {
      const i = Math.min(last, Math.max(0, current() + step))
      const behavior = reduceMotion ? 'auto' : 'smooth'
      if (pinned) {
        const top = stage.getBoundingClientRect().top + scrollY
        scrollTo({ top: top + (i / last) * (stage.offsetHeight - innerHeight), behavior })
      } else {
        track.scrollTo({ left: rowLeft(i), behavior })
      }
    }
    prev.addEventListener('click', () => go(-1))
    next.addEventListener('click', () => go(1))

    let queued = false
    const onScroll = () => {
      if (queued) return
      queued = true
      requestAnimationFrame(() => { queued = false; update() })
    }
    addEventListener('scroll', onScroll, { passive: true })
    track.addEventListener('scroll', onScroll, { passive: true })
    addEventListener('resize', layout)
    wide.addEventListener('change', layout)
    addEventListener('load', layout)
    layout()
  }
})()
