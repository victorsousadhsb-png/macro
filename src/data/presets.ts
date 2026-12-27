import { MacroItem, MacroProfile, PresetPack } from '../types/macro';

function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultProfiles(): MacroProfile[] {
  const starterMacros: MacroItem[] = [
    {
      id: 'm-abordagem',
      name: 'Abordagem Policial',
      key: 'num_1',
      bindState: 'down',
      category: 'Polícia',
      description: 'Sequência rápida de abordagem com fala, ação e orientação ao cidadão.',
      enabled: true,
      createdAt: Date.now() - 400000,
      steps: [
        {
          id: 's-1',
          type: 'say',
          value: 'Parado! Polícia! Coloque as mãos na cabeça e aguarde em silêncio.',
        },
        { id: 's-2', type: 'delay', value: '900' },
        {
          id: 's-3',
          type: 'me',
          value: 'mantém distância de segurança e observa as mãos do abordado.',
        },
      ],
    },
    {
      id: 'm-trancar',
      name: 'Trancar Veículo',
      key: 'j',
      bindState: 'down',
      category: 'Veículo',
      description: 'Bind nativa direta no console F8 para trancar ou destrancar o carro.',
      enabled: true,
      createdAt: Date.now() - 300000,
      steps: [{ id: 's-4', type: 'say', value: '/trancar' }],
    },
    {
      id: 'm-cinto',
      name: 'Cinto de Segurança',
      key: 'k',
      bindState: 'down',
      category: 'Veículo',
      description: 'Coloca ou retira o cinto de segurança com ação RP.',
      enabled: true,
      createdAt: Date.now() - 200000,
      steps: [
        { id: 's-5', type: 'say', value: '/cinto' },
        { id: 's-6', type: 'delay', value: '350' },
        { id: 's-7', type: 'me', value: 'ajusta o cinto de segurança.' },
      ],
    },
    {
      id: 'm-revistar',
      name: 'Revista Completa',
      key: 'num_2',
      bindState: 'down',
      category: 'Polícia',
      description: 'Realiza o /me da revista seguido do comando do servidor.',
      enabled: true,
      createdAt: Date.now() - 100000,
      steps: [
        {
          id: 's-8',
          type: 'me',
          value: 'inicia revista pessoal minuciosa da cintura aos bolsos.',
        },
        { id: 's-9', type: 'delay', value: '1100' },
        { id: 's-10', type: 'say', value: '/revistar' },
      ],
    },
    {
      id: 'm-motor',
      name: 'Ligar / Desligar Motor',
      key: 'l',
      bindState: 'down',
      category: 'Veículo',
      description: 'Atalho simples de F8 para ligar ou desligar o motor do veículo.',
      enabled: true,
      createdAt: Date.now() - 50000,
      steps: [{ id: 's-11', type: 'say', value: '/motor' }],
    },
  ];

  return [
    {
      id: 'profile-default',
      name: 'Perfil Principal',
      serverName: 'Brasil RP',
      macros: starterMacros,
    },
    {
      id: 'profile-samu',
      name: 'Plantão SAMU',
      serverName: 'Brasil RP',
      macros: [
        {
          id: 'm-samu-1',
          name: 'Chegada ao Local',
          key: 'num_1',
          bindState: 'down',
          category: 'SAMU',
          description: 'Anuncia início do atendimento médico de emergência.',
          enabled: true,
          createdAt: Date.now() - 90000,
          steps: [
            {
              id: 's-samu-1',
              type: 'me',
              value: 'abre a maleta de primeiros socorros e verifica os sinais vitais.',
            },
            { id: 's-samu-2', type: 'delay', value: '1200' },
            { id: 's-samu-3', type: 'do', value: 'O paciente apresenta batimentos estáveis?' },
          ],
        },
        {
          id: 'm-samu-2',
          name: 'Aplicar Tratamento',
          key: 'num_2',
          bindState: 'down',
          category: 'SAMU',
          description: 'Sequência para curativo ou reanimação.',
          enabled: true,
          createdAt: Date.now() - 80000,
          steps: [
            { id: 's-samu-4', type: 'me', value: 'aplica curativo estéril e medicação analgésica.' },
            { id: 's-samu-5', type: 'delay', value: '800' },
            { id: 's-samu-6', type: 'say', value: '/tratar' },
          ],
        },
      ],
    },
  ];
}

export const PRESET_PACKS: PresetPack[] = [
  {
    id: 'pack-policia',
    name: 'Polícia Militar / RP',
    category: 'Polícia',
    description: 'Binds essenciais para abordagem, revista, algema, prisão e rádio QRR.',
    macros: [
      {
        name: 'Voz de Abordagem',
        key: 'num_1',
        bindState: 'down',
        category: 'Polícia',
        description: 'Comando inicial de abordagem segura.',
        enabled: true,
        steps: [
          { id: 'p1-1', type: 'say', value: 'Parado! Polícia! Mãos na cabeça e não se mova!' },
          { id: 'p1-2', type: 'delay', value: '900' },
          { id: 'p1-3', type: 'me', value: 'posiciona-se em ângulo seguro e aguarda obediência.' },
        ],
      },
      {
        name: 'Algemar Suspeito',
        key: 'num_2',
        bindState: 'down',
        category: 'Polícia',
        description: 'Ação RP seguida do comando de algemar.',
        enabled: true,
        steps: [
          { id: 'p1-4', type: 'me', value: 'retira as algemas do cinto tático e prende os pulsos do indivíduo.' },
          { id: 'p1-5', type: 'delay', value: '750' },
          { id: 'p1-6', type: 'say', value: '/algemar' },
        ],
      },
      {
        name: 'Solicitar QRR',
        key: 'num_3',
        bindState: 'down',
        category: 'Polícia',
        description: 'Pedido rápido de reforço no rádio da equipe.',
        enabled: true,
        steps: [
          { id: 'p1-7', type: 'teamsay', value: 'QRR na minha localização! Apoio imediato solicitado.' },
        ],
      },
      {
        name: 'Revista Pessoal',
        key: 'num_4',
        bindState: 'down',
        category: 'Polícia',
        description: 'Revista completa com verificação RP.',
        enabled: true,
        steps: [
          { id: 'p1-8', type: 'me', value: 'realiza revista cuidadosa nos bolsos, cintura e mochila.' },
          { id: 'p1-9', type: 'delay', value: '1000' },
          { id: 'p1-10', type: 'say', value: '/revistar' },
        ],
      },
      {
        name: 'Direitos (Voz de Prisão)',
        key: 'num_5',
        bindState: 'down',
        category: 'Polícia',
        description: 'Leitura rápida dos direitos ao conduzido.',
        enabled: true,
        steps: [
          {
            id: 'p1-11',
            type: 'say',
            value: 'Você está sendo conduzido à delegacia. Tem o direito de permanecer em silêncio.',
          },
          { id: 'p1-12', type: 'delay', value: '1200' },
          { id: 'p1-13', type: 'say', value: 'Tudo o que disser poderá ser registrado no boletim de ocorrência.' },
        ],
      },
      {
        name: 'QAP / Em Patrulha',
        key: 'num_6',
        bindState: 'down',
        category: 'Polícia',
        description: 'Avisa no rádio que a viatura está disponível.',
        enabled: true,
        steps: [{ id: 'p1-14', type: 'teamsay', value: 'QAP, viatura em patrulhamento e pronta para ocorrências.' }],
      },
    ],
  },
  {
    id: 'pack-samu',
    name: 'SAMU / Resgate',
    category: 'SAMU',
    description: 'Atendimento pré-hospitalar, checagem de sinais vitais e comunicação médica.',
    macros: [
      {
        name: 'Iniciar Atendimento',
        key: 'num_1',
        bindState: 'down',
        category: 'SAMU',
        description: 'Apresentação e abertura do kit médico.',
        enabled: true,
        steps: [
          { id: 's1-1', type: 'say', value: 'Boa noite, sou do SAMU! Mantenha a calma, vou cuidar de você.' },
          { id: 's1-2', type: 'delay', value: '1000' },
          { id: 's1-3', type: 'me', value: 'ajoelha-se ao lado da vítima e abre a maleta de atendimento.' },
        ],
      },
      {
        name: 'Verificar Sinais Vitais',
        key: 'num_2',
        bindState: 'down',
        category: 'SAMU',
        description: 'Pergunta de RP sobre o estado do paciente.',
        enabled: true,
        steps: [
          { id: 's1-4', type: 'me', value: 'afere pulso radial e observa respiração do paciente.' },
          { id: 's1-5', type: 'delay', value: '900' },
          { id: 's1-6', type: 'do', value: 'Como estão os batimentos e ferimentos aparentes?' },
        ],
      },
      {
        name: 'Reanimação / Curar',
        key: 'num_3',
        bindState: 'down',
        category: 'SAMU',
        description: 'Realiza procedimento e envia comando de cura.',
        enabled: true,
        steps: [
          { id: 's1-7', type: 'me', value: 'inicia manobras de estabilização e aplica curativos.' },
          { id: 's1-8', type: 'delay', value: '1100' },
          { id: 's1-9', type: 'say', value: '/curar' },
        ],
      },
      {
        name: 'Aviso na Rádio Médica',
        key: 'num_4',
        bindState: 'down',
        category: 'SAMU',
        description: 'Informa deslocamento para a ocorrência.',
        enabled: true,
        steps: [
          { id: 's1-10', type: 'teamsay', value: 'Ambulância a caminho da ocorrência com equipe completa.' },
        ],
      },
    ],
  },
  {
    id: 'pack-mecanico',
    name: 'Mecânico / Oficina',
    category: 'Mecânico',
    description: 'Atalhos para inspeção de motor, orçamento, reparo e guincho.',
    macros: [
      {
        name: 'Recepcionar Cliente',
        key: 'num_1',
        bindState: 'down',
        category: 'Mecânico',
        description: 'Saudação padrão e abertura do capô.',
        enabled: true,
        steps: [
          { id: 'mc-1', type: 'say', value: 'Olá! Em que posso ajudar? Desligue o motor e abra o capô, por favor.' },
          { id: 'mc-2', type: 'delay', value: '800' },
          { id: 'mc-3', type: 'me', value: 'prepara a caixa de ferramentas e analisa a lataria do veículo.' },
        ],
      },
      {
        name: 'Reparo Completo',
        key: 'num_2',
        bindState: 'down',
        category: 'Mecânico',
        description: 'Ação RP de reparo seguida do comando.',
        enabled: true,
        steps: [
          { id: 'mc-4', type: 'me', value: 'aperta parafusos, completa fluidos e testa o sistema elétrico.' },
          { id: 'mc-5', type: 'delay', value: '1000' },
          { id: 'mc-6', type: 'say', value: '/reparar' },
        ],
      },
      {
        name: 'Finalizar Serviço',
        key: 'num_3',
        bindState: 'down',
        category: 'Mecânico',
        description: 'Entrega do veículo após revisão.',
        enabled: true,
        steps: [
          { id: 'mc-7', type: 'me', value: 'fecha o capô e limpa as marcas de graxa.' },
          { id: 'mc-8', type: 'delay', value: '700' },
          { id: 'mc-9', type: 'say', value: 'Pronto! Veículo revisado e liberado. Boa viagem!' },
        ],
      },
    ],
  },
  {
    id: 'pack-civil',
    name: 'Civil / Veículo',
    category: 'Veículo',
    description: 'Binds nativas leves (funcionam direto no F8 sem precisar de AutoHotkey).',
    macros: [
      {
        name: 'Trancar Veículo',
        key: 'j',
        bindState: 'down',
        category: 'Veículo',
        description: 'Tranca ou destranca as portas.',
        enabled: true,
        steps: [{ id: 'cv-1', type: 'say', value: '/trancar' }],
      },
      {
        name: 'Motor',
        key: 'l',
        bindState: 'down',
        category: 'Veículo',
        description: 'Liga ou desliga o motor.',
        enabled: true,
        steps: [{ id: 'cv-2', type: 'say', value: '/motor' }],
      },
      {
        name: 'Cinto de Segurança',
        key: 'k',
        bindState: 'down',
        category: 'Veículo',
        description: 'Ativa ou remove o cinto.',
        enabled: true,
        steps: [{ id: 'cv-3', type: 'say', value: '/cinto' }],
      },
      {
        name: 'Farol',
        key: 'o',
        bindState: 'down',
        category: 'Veículo',
        description: 'Liga ou apaga os faróis.',
        enabled: true,
        steps: [{ id: 'cv-4', type: 'say', value: '/farol' }],
      },
      {
        name: 'Mostrar RG',
        key: 'u',
        bindState: 'down',
        category: 'Geral',
        description: 'Entrega o documento de identidade em RP.',
        enabled: true,
        steps: [
          { id: 'cv-5', type: 'me', value: 'puxa a carteira do bolso e entrega o RG.' },
          { id: 'cv-6', type: 'delay', value: '500' },
          { id: 'cv-7', type: 'say', value: '/rg' },
        ],
      },
    ],
  },
  {
    id: 'pack-admin',
    name: 'Staff / Administração',
    category: 'Admin',
    description: 'Atalhos úteis para moderação e suporte dentro do servidor.',
    macros: [
      {
        name: 'Limpar Chat',
        key: 'f9',
        bindState: 'down',
        category: 'Admin',
        description: 'Comando rápido para limpar o chat do servidor.',
        enabled: true,
        steps: [{ id: 'ad-1', type: 'say', value: '/cc' }],
      },
      {
        name: 'Atender Chamado',
        key: 'f10',
        bindState: 'down',
        category: 'Admin',
        description: 'Mensagem educada ao abrir suporte.',
        enabled: true,
        steps: [
          { id: 'ad-2', type: 'say', value: 'Olá! Em que posso ajudar no seu atendimento de hoje?' },
        ],
      },
      {
        name: 'Modo Fly / Noclip',
        key: 'p',
        bindState: 'down',
        category: 'Admin',
        description: 'Ativa voo administrativo (se habilitado no seu servidor).',
        enabled: true,
        steps: [{ id: 'ad-3', type: 'say', value: '/fly' }],
      },
    ],
  },
];

export function clonePresetMacro(preset: Omit<MacroItem, 'id' | 'createdAt'>): MacroItem {
  return {
    ...preset,
    id: uid('macro'),
    createdAt: Date.now(),
    steps: preset.steps.map((s) => ({ ...s, id: uid('step') })),
  };
}
