import type { WorkExperience } from '../types/content'

export const workExperiences: WorkExperience[] = [
  {
    id: 6,
    company: 'Nathlabs',
    role: {
      en: 'AI Engineer',
      pt: 'Engenheiro de IA',
    },
    period: { en: 'Oct 2026 – Present', pt: 'Out 2026 – Atualmente' },
    location: { en: 'Farroupilha, RS, Brazil', pt: 'Farroupilha, RS, Brasil' },
    workMode: 'remote',
    description: {
      en: [
        'Rebuilt in Go the software that sends a furniture factory’s production data to the company’s new ERP, capturing every label printed on the Windows 7 PCs beside the machines. Now in bench testing',
        'Joined a codebase written fast with AI. Sorted 179 branches and 59 open pull requests, settled 34 conflicts between contract and code, unified each program’s two versions and wrote docs for AI agents',
        'Build the multi-tenant ERP’s back end in NestJS and PostgreSQL, including factory device approval and revocation, an audit trail and row-level security tests',
        'Built a Python CLI that runs each pull request past several AI reviewers, as the team’s AI-written code outpaces human review. Reviewed 367 and merged 193 in thirteen repositories since October',
        'Designed the factory software’s AWS key management in CloudFormation, with signing keys that never leave KMS. Built the ERP’s test app with Cognito sign-in and a CodeBuild spec for ECR',
      ],
      pt: [
        'Reconstruí em Go o software que leva os dados de produção de uma fábrica de móveis ao novo ERP e captura cada etiqueta impressa nos PCs com Windows 7 das máquinas. Em testes de bancada',
        'Assumi um código gerado rápido com IA. Triei 179 branches e 59 pull requests abertos, resolvi 34 conflitos entre contrato e código, unifiquei cada programa duplicado e documentei tudo para agentes de IA',
        'Desenvolvo o back-end do ERP multiempresa em NestJS e PostgreSQL, incluindo aprovação e revogação de aparelhos da fábrica, trilha de auditoria e testes de row-level security',
        'Criei uma CLI em Python que envia cada pull request a vários revisores de IA, pois o código gerado com IA supera a revisão humana. Revisei 367 e integrei 193 em treze repositórios desde outubro',
        'Projetei em CloudFormation a gestão de chaves do software da fábrica na AWS, com chaves que nunca saem do KMS. Criei o app de teste do ERP com login Cognito e buildspec do CodeBuild para o ECR',
      ],
    },
    technologies: ['Go', 'Python', 'TypeScript', 'NestJS', 'PostgreSQL', 'AWS', 'AI Agents'],
  },
  {
    id: 1,
    company: 'Grupo RBS',
    role: {
      en: 'Full-Stack Developer II',
      pt: 'Desenvolvedor Full-Stack Pleno',
    },
    period: { en: 'Nov 2023 – Jul 2026', pt: 'Nov 2023 – Jul 2026' },
    location: { en: 'Porto Alegre, RS, Brazil', pt: 'Porto Alegre, RS, Brasil' },
    workMode: 'in-person',
    description: {
      en: [
        'Built ‘Painel da Reconstrução’, a public dashboard tracking R$129B in Rio Grande do Sul’s 2024 flood recovery. It won the Prêmio RBS de Jornalismo, Esporte e Entretenimento and the Prêmio Jayme Sirotsky',
        'Replaced the newsroom’s paid poll service with ‘Enquetes GZH’, a live poll system editors run themselves. It collected 760k votes across 71 polls, with 144k on a single Big Brother Brasil 26 eviction poll',
        'Designed the architecture and built ‘Radar Legislativo’, an analytics site on how Brazil’s federal deputies vote. A nightly job loads the Câmara’s open data into PostgreSQL and AI drafts summaries that editors approve. Finished, but RBS never launched it. NestJS, Redis, Docker, Kubernetes on GCP',
        'Shipped 250+ interactive news pieces for GZH on news deadlines, taking requests directly from editors',
        'Built for Lab IA 2026 the MVP of a chatbot that answers editors’ and product managers’ questions about article audience, with two Azure OpenAI agents writing the BigQuery SQL',
      ],
      pt: [
        'Desenvolvi o ‘Painel da Reconstrução’, que acompanhou R$ 129 bilhões na recuperação das enchentes de 2024 no RS. Venceu o Prêmio RBS de Jornalismo, Esporte e Entretenimento e o Prêmio Jayme Sirotsky',
        'Substituí o serviço pago de enquetes da redação pelo ‘Enquetes GZH’, sistema ao vivo que os próprios editores operam. Foram 760 mil votos em 71 enquetes, 144 mil em um único Paredão do BBB 26',
        'Projetei e desenvolvi o ‘Radar Legislativo’, site de análise das votações dos deputados federais. Uma rotina noturna carrega os dados abertos da Câmara no PostgreSQL e a IA redige resumos que editores aprovam. Ficou pronto, mas a RBS nunca o lançou. NestJS, Redis, Docker, Kubernetes no GCP',
        'Entreguei mais de 250 peças interativas para o GZH nos prazos da redação, a pedido direto dos editores',
        'Desenvolvi para o Lab IA 2026 o MVP de um chatbot que responde a perguntas da redação e do time de produto sobre audiência, com dois agentes no Azure OpenAI gerando o SQL do BigQuery',
      ],
    },
    technologies: [
      'React',
      'TypeScript',
      'Firebase',
      'NestJS',
      'PostgreSQL',
      'Next.js',
      'Data Visualization',
    ],
    highlight: {
      en: 'Won the Prêmio RBS de Jornalismo, Esporte e Entretenimento and the Prêmio Jayme Sirotsky',
      pt: 'Venceu o Prêmio RBS de Jornalismo, Esporte e Entretenimento e o Prêmio Jayme Sirotsky',
    },
  },
  {
    id: 2,
    company: 'Flow Autobody',
    role: {
      en: 'Full-Stack Developer',
      pt: 'Desenvolvedor Full-Stack',
    },
    period: { en: 'Nov 2022 – Oct 2023', pt: 'Nov 2022 – Out 2023' },
    location: { en: 'Brisbane, QLD, Australia', pt: 'Brisbane, QLD, Austrália' },
    workMode: 'in-person',
    description: {
      en: [
        'Turned the company’s business rules into ERP features with the Product Owner, built as .NET service modules for parts and inventory sync and repair-job scheduling',
        'Wrote RabbitMQ batch jobs that validate inventory, plus Angular and React modules in TypeScript',
        'Led a team of five developers, running sprint planning, task assignment and progress tracking in Jira',
        'Set up the team’s pull request, code review and unit-testing workflow',
      ],
      pt: [
        'Com o Product Owner, transformei regras de negócio em funcionalidades do ERP, em módulos de serviço .NET para sincronização de peças e estoque e agendamento de reparos',
        'Escrevi rotinas em lote com RabbitMQ que validam o estoque e telas em Angular e React com TypeScript',
        'Liderei um time de cinco desenvolvedores com metodologias ágeis, com sprints e tarefas no Jira',
        'Implantei o fluxo de pull request, code review e testes unitários do time',
      ],
    },
    technologies: [
      'Angular 11',
      'ReactJS',
      'TypeScript',
      'Jira',
      'Agile',
      'Clean Code',
    ],
  },
  {
    id: 3,
    company: 'HelloGym',
    role: {
      en: 'Front-end Developer',
      pt: 'Desenvolvedor Front-end',
    },
    period: { en: 'Mar 2022 – Sep 2022', pt: 'Mar 2022 – Set 2022' },
    location: { en: 'Osseo, MN, USA', pt: 'Osseo, MN, EUA' },
    workMode: 'remote',
    description: {
      en: [
        'Built web and mobile interfaces in React and Angular for a sports team management platform',
        'Built a booking system on the Google Maps API and connected the front end to the back-end APIs',
        'Worked test-first (TDD), with unit tests in Jest and Jasmine/Karma',
      ],
      pt: [
        'Desenvolvi interfaces web e mobile em React e Angular para uma plataforma de times esportivos',
        'Criei um sistema de reservas com a API do Google Maps e liguei o front-end às APIs do back-end',
        'Trabalhei com TDD (desenvolvimento orientado a testes), com testes unitários em Jest e Jasmine/Karma',
      ],
    },
    technologies: [
      'React',
      'Angular',
      'Jest',
      'Jasmine',
      'Karma',
      'TDD',
      'Google Maps API',
      'Axios',
    ],
  },
  {
    id: 4,
    company: 'Hubcount',
    role: {
      en: 'Front-end Developer',
      pt: 'Desenvolvedor Front-end',
    },
    period: { en: 'May 2021 – Jan 2022', pt: 'Mai 2021 – Jan 2022' },
    location: { en: 'São Paulo, SP, Brazil', pt: 'São Paulo, SP, Brasil' },
    workMode: 'remote',
    description: {
      en: [
        'Modernized the interface of an accounting ERP in Angular, SASS and LESS, applying the accounting business rules to front-end features',
        'Removed obsolete code and simplified legacy components so the team could maintain them more easily',
      ],
      pt: [
        'Modernizei a interface de um ERP contábil em Angular, SASS e LESS, aplicando as regras de negócio contábeis nas funcionalidades de front-end',
        'Removi código obsoleto e simplifiquei componentes legados para facilitar a manutenção pelo time',
      ],
    },
    technologies: ['Angular', 'HTML', 'CSS', 'SASS', 'LESS', 'ERP Systems'],
  },
  {
    id: 5,
    company: 'Idéia 2001 Informática',
    role: {
      en: 'Mobile Developer Intern',
      pt: 'Estagiário de Desenvolvimento Mobile',
    },
    period: { en: 'Nov 2019 – Apr 2021', pt: 'Nov 2019 – Abr 2021' },
    location: { en: 'São Caetano do Sul, SP, Brazil', pt: 'São Caetano do Sul, SP, Brasil' },
    workMode: 'in-person',
    description: {
      en: [
        'Built front-end features and layouts for auto-parts applications in HTML, CSS, JavaScript and AngularJS',
      ],
      pt: [
        'Desenvolvi funcionalidades e layouts de front-end para aplicações de autopeças em HTML, CSS, JavaScript e AngularJS',
      ],
    },
    technologies: [
      'HTML',
      'CSS',
      'JavaScript',
      'AngularJS',
      'Responsive Design',
    ],
  },
]
