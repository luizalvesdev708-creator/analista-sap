import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import './App.css'

type ModuleKey = 'overview' | 'MM' | 'SD' | 'FI' | 'CO'

const modules = {
  MM: {
    title: 'Gestão de Materiais',
    subtitle: 'Procurement & Inventory',
    color: '#0a6ed1',
    icon: 'box',
    level: 'Em desenvolvimento',
    description:
      'Estudo dos processos de compras, gestão de fornecedores, estoque, recebimento e avaliação de materiais no SAP S/4HANA Cloud.',
    topics: ['Solicitação de compra', 'Pedido de compra', 'Recebimento', 'Gestão de estoque', 'Determinação de preço'],
    scenario: 'Criar uma solicitação de compra, converter em pedido, realizar entrada de mercadoria e acompanhar o documento financeiro.',
  },
  SD: {
    title: 'Vendas e Distribuição',
    subtitle: 'Order-to-Cash',
    color: '#e9730c',
    icon: 'cart',
    level: 'Em desenvolvimento',
    description:
      'Estudo do ciclo comercial completo: clientes, pedidos, entrega, faturamento, contas a receber e integração com outras áreas.',
    topics: ['Cadastro de cliente', 'Pedido de vendas', 'Disponibilidade', 'Entrega', 'Faturamento'],
    scenario: 'Processar um pedido de vendas do início ao fim, incluindo verificação de estoque, entrega e faturamento.',
  },
  FI: {
    title: 'Financeiro',
    subtitle: 'Financial Accounting',
    color: '#107e3e',
    icon: 'ledger',
    level: 'Em desenvolvimento',
    description:
      'Estudo da contabilização financeira, razão geral, contas a pagar e receber, lançamentos e demonstrações no ambiente cloud.',
    topics: ['Razão geral', 'Contas a pagar', 'Contas a receber', 'Lançamentos', 'Reconciliação'],
    scenario: 'Analisar o impacto de uma entrada de mercadoria e de uma fatura no razão e na posição financeira.',
  },
  CO: {
    title: 'Controladoria',
    subtitle: 'Controlling',
    color: '#9b3b96',
    icon: 'chart',
    level: 'Em desenvolvimento',
    description:
      'Estudo de centros de custo, centros de lucro, rateios, ordens internas e análise de custos para apoio à gestão.',
    topics: ['Centro de custo', 'Centro de lucro', 'Ordens internas', 'Rateio', 'Análise de custos'],
    scenario: 'Classificar custos em centros responsáveis e analisar a origem e o destino das despesas.',
  },
} as const

const credentials = [
  { title: 'Exploring SAP Business AI Platform Architecture', institution: 'SAP Learning', meta: 'Advanced Level · dez/2026', type: 'SAP' },
  { title: 'Implementing SAP Self-Billing Cockpit', institution: 'SAP Learning', meta: 'Beginner Level · dez/2026', type: 'SAP' },
  { title: 'Getting Started with SAP', institution: 'SAP Learning', meta: 'Beginner Level · dez/2026', type: 'SAP' },
  { title: 'Oracle Explorer SQL', institution: 'Oracle University', meta: 'Digital Badge', type: 'Dados' },
  { title: 'LGPD / Segurança de Dados', institution: 'Intuix / Intuitex', meta: 'Formação', type: 'Dados' },
  { title: 'Análise de Risco Financeiro', institution: 'Santander Academy', meta: 'Formação', type: 'Finanças' },
  { title: 'Análise Técnica para Investidores e Analistas Quant', institution: 'Udemy', meta: 'Formação', type: 'Finanças' },
  { title: 'Infraestrutura de TI e Redes', institution: 'FIAP (Porto Digital)', meta: 'Formação', type: 'TI' },
  { title: 'Programas e Bootcamps', institution: 'Academia QA (Accenture) · Programa Start Capgemini · DIO Bootcamp', meta: 'Experiência de aprendizagem', type: 'Programa' },
] as const

const certificateDb = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('sap-portfolio-certificates', 1)
    request.onupgradeneeded = () => request.result.createObjectStore('images')
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

const saveCertificateImage = async (key: string, blob: Blob) => {
  const db = await certificateDb()
  await new Promise<void>((resolve, reject) => {
    const request = db.transaction('images', 'readwrite').objectStore('images').put(blob, key)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
  db.close()
}

const loadCertificateImages = async () => {
  const db = await certificateDb()
  const images = await new Promise<Record<string, Blob>>((resolve, reject) => {
    const transaction = db.transaction('images', 'readonly')
    const store = transaction.objectStore('images')
    const result: Record<string, Blob> = {}
    const cursorRequest = store.openCursor()
    cursorRequest.onsuccess = () => {
      const cursor = cursorRequest.result
      if (!cursor) {
        resolve(result)
        return
      }
      result[String(cursor.key)] = cursor.value as Blob
      cursor.continue()
    }
    cursorRequest.onerror = () => reject(cursorRequest.error)
  })
  db.close()
  return images
}

const removeCertificateImage = async (key: string) => {
  const db = await certificateDb()
  await new Promise<void>((resolve, reject) => {
    const request = db.transaction('images', 'readwrite').objectStore('images').delete(key)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
  })
  db.close()
}

const Icon = ({ name, size = 20 }: { name: string; size?: number }) => {
  const paths: Record<string, React.ReactNode> = {
    menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>,
    box: <><path d="m4 7 8-4 8 4-8 4-8-4Z" /><path d="m4 7 8 4 8-4v10l-8 4-8-4V7Z" /><path d="M12 11v10" /></>,
    cart: <><circle cx="9" cy="20" r="1" /><circle cx="19" cy="20" r="1" /><path d="M3 4h2l2.4 11h11l2-8H6" /></>,
    ledger: <><path d="M4 3h16v18H4z" /><path d="M8 7h8M8 11h8M8 15h5" /></>,
    chart: <><path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V4h8v3M3 12h18M10 12v2h4v-2" /></>,
    cap: <><path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6" /></>,
    chevron: <><path d="m9 18 6-6-6-6" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
    linkedin: <><path d="M6 9v9M6 5v.01M10 18v-5a4 4 0 0 1 8 0v5M10 9v9" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function App() {
  const [active, setActive] = useState<ModuleKey>('overview')
  const [search, setSearch] = useState('')
  const [sidebar, setSidebar] = useState(false)
  const [notice, setNotice] = useState(false)
  const [certificateImages, setCertificateImages] = useState<Record<string, string>>({})
  const [certificateError, setCertificateError] = useState('')
  const certificateUrls = useRef<string[]>([])
  const [contactSent, setContactSent] = useState(false)

  useEffect(() => {
    let active = true
    loadCertificateImages().then((images) => {
      if (!active) return
      const urls = Object.fromEntries(
        Object.entries(images).map(([key, blob]) => [key, URL.createObjectURL(blob)]),
      )
      certificateUrls.current = Object.values(urls)
      setCertificateImages(urls)
    }).catch(() => {
      setCertificateError('Não foi possível carregar as imagens salvas neste navegador.')
    })
    return () => {
      active = false
      certificateUrls.current.forEach(URL.revokeObjectURL)
    }
  }, [])

  const filteredModules = useMemo(() => {
    const term = search.toLowerCase()
    return (Object.keys(modules) as Array<keyof typeof modules>).filter((key) =>
      `${key} ${modules[key].title} ${modules[key].subtitle} ${modules[key].topics.join(' ')}`.toLowerCase().includes(term),
    )
  }, [search])

  const openModule = (key: ModuleKey) => {
    setActive(key)
    setSidebar(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const addCertificateImage = async (key: string, file?: File) => {
    if (!file) return
    try {
      await saveCertificateImage(key, file)
      setCertificateImages((current) => {
        if (current[key]) URL.revokeObjectURL(current[key])
        return { ...current, [key]: URL.createObjectURL(file) }
      })
      setCertificateError('')
    } catch {
      setCertificateError('Não foi possível salvar esta imagem. Tente outro arquivo ou navegador.')
    }
  }

  const deleteCertificateImage = async (key: string) => {
    try {
      await removeCertificateImage(key)
      setCertificateImages((current) => {
        if (current[key]) URL.revokeObjectURL(current[key])
        const next = { ...current }
        delete next[key]
        return next
      })
      setCertificateError('')
    } catch {
      setCertificateError('Não foi possível remover esta imagem.')
    }

  }

  const sendWhatsApp = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const subject = String(form.get('subject') ?? '').trim()
    const message = String(form.get('message') ?? '').trim()
    const text = [
      'Olá! Vim através do seu portfolio SAP.',
      '',
      `Nome: ${name}`,
      `E-mail: ${email}`,
      `Assunto: ${subject}`,
      '',
      message,
    ].join('\n')
    window.open(`https://wa.me/5581997357533?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
    setContactSent(true)
  }

  const selected = active === 'overview' ? null : modules[active]

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="icon-btn menu-btn" onClick={() => setSidebar(!sidebar)} aria-label="Abrir menu"><Icon name="menu" /></button>
        <button className="brand" onClick={() => openModule('overview')} aria-label="Ir para visão geral">
          <span className="brand-mark">SAP</span>
          <span className="brand-name">S/4HANA <b>CLOUD</b></span>
        </button>
        <div className="topbar-divider" />
        <span className="product-name">Portfolio Analytics</span>
        <div className="topbar-actions">
          <label className="top-search">
            <Icon name="search" size={18} />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Pesquisar módulos..." />
          </label>
          <button className="icon-btn" onClick={() => setNotice(!notice)} aria-label="Notificações"><Icon name="bell" /><span className="dot" /></button>
          <button className="avatar" onClick={() => openModule('overview')} aria-label="Perfil">LF</button>
        </div>
      </header>

      {notice && <div className="notice-popover"><b>Portfolio em evolução</b><span>Novos cenários e aprendizados serão adicionados continuamente.</span></div>}

      <aside className={`sidebar ${sidebar ? 'open' : ''}`}>
        <nav>
          <button className={active === 'overview' ? 'active' : ''} onClick={() => openModule('overview')}><Icon name="home" /><span>Visão geral</span></button>
          <button onClick={() => openModule('overview')}><Icon name="grid" /><span>Meu espaço</span></button>
          <div className="nav-label">MÓDULOS SAP</div>
          {(Object.keys(modules) as Array<keyof typeof modules>).map((key) => (
            <button key={key} className={active === key ? 'active' : ''} onClick={() => openModule(key)}>
              <span className="module-dot" style={{ background: modules[key].color }} />
              <span>{key} · {modules[key].title}</span>
            </button>
          ))}
          <div className="nav-label">PORTFOLIO</div>
          <button onClick={() => document.getElementById('journey')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="briefcase" /><span>Experiência</span></button>
          <button onClick={() => document.getElementById('learning')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="cap" /><span>Aprendizagem</span></button>
          <button onClick={() => document.getElementById('credentials')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="check" /><span>Certificações</span></button>
        </nav>
        <div className="sidebar-footer"><span className="status-dot" /> Sistema de estudo ativo</div>
      </aside>
      {sidebar && <button className="scrim" onClick={() => setSidebar(false)} aria-label="Fechar menu" />}

      <main className="main">
        {active === 'overview' ? (
          <>
            <section className="hero-panel">
              <div className="hero-copy">
                <span className="eyebrow">LUIZ FERNANDO ALVES · PORTFOLIO PROFISSIONAL</span>
                <h1>Qualidade de Software,<br /><span>automação e visão SAP.</span></h1>
                <p>QA e estudante de Análise e Desenvolvimento de Sistemas, com experiência em testes manuais e automatizados, validação de APIs REST, bancos SQL e foco crescente na carreira SAP.</p>
                <div className="hero-actions">
                  <button className="primary" onClick={() => openModule('MM')}>Explorar módulos <Icon name="arrow" size={17} /></button>
                  <button className="secondary" onClick={() => document.getElementById('learning')?.scrollIntoView({ behavior: 'smooth' })}><Icon name="cap" size={17} /> Ver aprendizagem</button>
                </div>
              </div>
              <div className="hero-system">
                <div className="system-header"><span /><span /><span /><b>S/4HANA Cloud</b></div>
                <div className="system-body">
                  <div className="system-sidebar"><i /><i /><i /><i /></div>
                  <div className="system-content">
                    <div className="system-title">Meu espaço</div>
                    <div className="system-tiles">
                      <span style={{ '--tile': '#0a6ed1' } as React.CSSProperties}><Icon name="box" />MM</span>
                      <span style={{ '--tile': '#e9730c' } as React.CSSProperties}><Icon name="cart" />SD</span>
                      <span style={{ '--tile': '#107e3e' } as React.CSSProperties}><Icon name="ledger" />FI</span>
                      <span style={{ '--tile': '#9b3b96' } as React.CSSProperties}><Icon name="chart" />CO</span>
                    </div>
                    <div className="system-line" /><div className="system-line short" />
                  </div>
                </div>
              </div>
            </section>

            <section id="profile" className="profile-section">
              <div className="profile-summary">
                <span className="eyebrow">RESUMO PROFISSIONAL</span>
                <h2>Qualidade de Software (QA) • Automação de Testes • Validação de Dados</h2>
                <p>Estudante do 3º período de Análise e Desenvolvimento de Sistemas (ADS) na Universidade Estácio de Sá, conclusão prevista para 2028, atuando atualmente como estagiário na Corretora de Seguros Performe Corretora. Experiência prática em garantia de qualidade de software, priorizando testes manuais, automatizados — incluindo testes automatizados com IA generativa — validação de APIs REST e bancos de dados SQL.</p>
                <p>Conhecimentos sólidos em cloud, Playwright, Selenium e Cypress, com estudo contínuo em testes mobile (Appium e Android Studio) e objetivo de crescer na carreira SAP para o futuro.</p>
              </div>
              <div className="profile-contact">
                <span className="profile-avatar">LF</span>
                <b>Luiz Fernando Alves</b>
                <span>Paulista, PE · Região Metropolitana do Recife</span>
                <a href="tel:+5581997357533">(81) 99735-7533</a>
                <a href="mailto:luizfernandolg51@gmail.com">luizfernandolg51@gmail.com</a>
              </div>
              <div className="profile-academic">
                <span className="eyebrow">FORMAÇÃO ACADÊMICA</span>
                <h3>Graduação em Análise e Desenvolvimento de Sistemas</h3>
                <p>Universidade Estácio de Sá · Polo Janga – Paulista</p>
                <span>Cursando o 3º período · Conclusão prevista: 2028</span>
              </div>
              <div className="profile-skills">
                <span className="eyebrow">COMPETÊNCIAS TÉCNICAS</span>
                <div><b>Automação & Testes</b><span>Playwright, Selenium, Cypress, Cucumber (BDD), Pytest, testes automatizados com IA generativa, scripts automatizados</span></div>
                <div><b>IA & Cloud</b><span>Conhecimento em Cloud, Engenharia de Prompts</span></div>
                <div><b>APIs & Desempenho</b><span>Postman, Insomnia, testes HTTP/HTTPS, carga, funcionais, regressão e exploratórios</span></div>
                <div><b>Mobile em estudo</b><span>Appium, Android Studio</span></div>
                <div><b>Linguagens</b><span>Python, JavaScript</span></div>
                <div><b>Banco de Dados</b><span>SQL, PostgreSQL, MySQL, Oracle SQL, SQLite</span></div>
              </div>
            </section>

            <section className="section-head">
              <div><span className="eyebrow">ÁREA DE CONHECIMENTO</span><h2>Meu espaço SAP</h2></div>
              <span className="updated">Atualizado em 30 dez 2026</span>
            </section>

            <section className="module-grid">
              {filteredModules.length ? filteredModules.map((key) => (
                <button className="module-card" key={key} onClick={() => openModule(key)}>
                  <span className="card-accent" style={{ background: modules[key].color }} />
                  <span className="card-icon" style={{ color: modules[key].color, background: `${modules[key].color}12` }}><Icon name={modules[key].icon} size={25} /></span>
                  <span className="card-content"><small>{key} · {modules[key].subtitle}</small><b>{modules[key].title}</b><span>{modules[key].description}</span></span>
                  <span className="card-arrow"><Icon name="chevron" /></span>
                </button>
              )) : <div className="empty">Nenhum módulo encontrado para “{search}”.</div>}
            </section>

            <section id="journey" className="journey">
              <div className="experience-head">
                <div><span className="eyebrow">EXPERIÊNCIA PROFISSIONAL</span><h2>Qualidade, dados e processos</h2></div>
                <p>Experiência prática em qualidade de software, validação de dados, automação e apoio operacional.</p>
              </div>
              <div className="experience-grid">
                <article>
                  <div className="experience-meta"><span>2026</span><b>Assistente de Qualidade de Software / Analista de Testes</b></div>
                  <h3>Projeto Censo Previdenciário · Dotal Consultoria</h3>
                  <p>Atuação no projeto do Censo Previdenciário de Jucurutu (PREVI Jucurutu 2026), executando testes funcionais, regressão, exploratórios e carga.</p>
                  <ul><li>Campanha automatizada de carga HTTP GET com Playwright, Selenium e Cypress.</li><li>Validação cadastral, regras previdenciárias e consistência SQL.</li><li>Monitoramento de interface, desempenho e erros HTTP/HTTPS.</li></ul>
                </article>
                <article>
                  <div className="experience-meta"><span>Atual</span><b>Estagiário</b></div>
                  <h3>Corretora de Seguros Performe Corretora · Performe Investimentos</h3>
                  <p>Apoio às rotinas operacionais e demandas tecnológicas da corretora, priorizando organização de processos, validação de dados e garantia de qualidade.</p>
                </article>
                <article>
                  <div className="experience-meta"><span>2026</span><b>Freelancer de Testes e QA</b></div>
                  <h3>Projetos independentes</h3>
                  <p>Execução de testes de carga, regressão, exploratórios e validação de banco de dados em sistemas cadastrais e financeiros utilizando Playwright, Python e JavaScript.</p>
                </article>
              </div>
            </section>

            <section id="learning" className="learning">
              <div><span className="eyebrow">APRENDIZAGEM CONTÍNUA</span><h2>Conhecimento em construção</h2></div>
              <div className="learning-grid">
                <article><Icon name="cap" /><b>SAP S/4HANA Cloud</b><span>Modelo cloud, experiência Fiori e processos inteligentes.</span></article>
                <article><Icon name="grid" /><b>Integração de módulos</b><span>Entendimento do fluxo entre logística, vendas e finanças.</span></article>
                <article><Icon name="chart" /><b>Análise de processos</b><span>Identificação de pontos de controle, dados e decisões.</span></article>
              </div>
            </section>

            <section id="credentials" className="credentials">
              <div className="credentials-head">
                <div><span className="eyebrow">FORMAÇÃO E RECONHECIMENTOS</span><h2>Certificações e aprendizagem</h2></div>
                <p>Conhecimentos complementares que fortalecem minha visão de processos, dados, finanças, tecnologia e transformação digital.</p>
              </div>
              {certificateError && <div className="certificate-error" role="alert">{certificateError}</div>}
              <div className="credential-grid">
                {credentials.map((credential) => (
                  <article className="credential-card" key={credential.title}>
                    <div className="credential-top"><span>{credential.type}</span><Icon name="cap" size={18} /></div>
                    <b>{credential.title}</b>
                    <span className="credential-institution">{credential.institution}</span>
                    <small>{credential.meta}</small>
                    <div className="certificate-image">
                      {certificateImages[credential.title] ? (
                        <>
                          <img src={certificateImages[credential.title]} alt={`Certificado: ${credential.title}`} />
                          <button type="button" onClick={() => deleteCertificateImage(credential.title)}>Remover imagem</button>
                        </>
                      ) : (
                        <label>
                          <input type="file" accept="image/*" onChange={(event) => addCertificateImage(credential.title, event.target.files?.[0])} />
                          <Icon name="grid" size={16} />
                          Adicionar imagem do certificado
                        </label>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <section id="contact" className="contact-section">
              <div className="contact-copy">
                <span className="eyebrow">VAMOS CONVERSAR</span>
                <h2>Entre em contato pelo WhatsApp</h2>
                <p>Preencha o formulário e envie sua mensagem diretamente para meu WhatsApp. Os dados serão adicionados automaticamente à conversa.</p>
                <div className="contact-number"><Icon name="mail" size={18} /><span>WhatsApp · +55 81 99735-7533</span></div>
              </div>
              <form className="contact-form" onSubmit={sendWhatsApp}>
                <div className="form-row">
                  <label>Nome<input name="name" type="text" required placeholder="Seu nome" /></label>
                  <label>E-mail<input name="email" type="email" required placeholder="seu@email.com" /></label>
                </div>
                <label>Assunto<input name="subject" type="text" required placeholder="Sobre o que deseja conversar?" /></label>
                <label>Mensagem<textarea name="message" required rows={5} placeholder="Escreva sua mensagem..." /></label>
                <button type="submit" className="whatsapp-button"><Icon name="arrow" size={18} /> Enviar pelo WhatsApp</button>
                {contactSent && <span className="contact-success" role="status">O WhatsApp foi aberto com sua mensagem.</span>}
              </form>
            </section>
          </>
        ) : (
          <section className="detail-page">
            <button className="back" onClick={() => openModule('overview')}>← Voltar ao meu espaço</button>
            <div className="detail-hero" style={{ '--module': selected?.color } as React.CSSProperties}>
              <div className="detail-icon"><Icon name={selected?.icon || 'grid'} size={34} /></div>
              <div><span className="eyebrow">{active} · {selected?.subtitle}</span><h1>{selected?.title}</h1><p>{selected?.description}</p></div>
              <span className="level"><span />{selected?.level}</span>
            </div>
            <div className="detail-layout">
              <div className="detail-main">
                <h2>Principais tópicos de estudo</h2>
                <div className="topic-list">{selected?.topics.map((topic) => <div key={topic}><Icon name="check" size={18} /><span>{topic}</span></div>)}</div>
                <h2>Cenário prático</h2>
                <div className="scenario"><span>CASO DE ESTUDO</span><b>{selected?.scenario}</b><p>Objetivo: entender documentos, organizações, dados mestre, etapas de aprovação e impactos nos módulos integrados.</p></div>
              </div>
              <aside className="detail-aside">
                <h3>Competências</h3>
                <div className="skill-bars">
                  <div><span>Conceitos SAP</span><i><b style={{ width: '72%' }} /></i></div>
                  <div><span>Processos</span><i><b style={{ width: '58%' }} /></i></div>
                  <div><span>Integração</span><i><b style={{ width: '48%' }} /></i></div>
                  <div><span>Análise</span><i><b style={{ width: '66%' }} /></i></div>
                </div>
                <div className="aside-note"><Icon name="briefcase" /><b>Em evolução</b><span>Este portfolio acompanha minha jornada de aprendizagem e será atualizado com novos cenários.</span></div>
              </aside>
            </div>
          </section>
        )}
        <footer><span>Portfolio SAP · Analista em formação</span><span>Construído com React + TypeScript</span></footer>
      </main>
    </div>
  )
}

export default App
