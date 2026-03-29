export interface TriviaQuestion {
  id: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number; // 0-3
}

export interface TriviaLevel {
  level: number;
  name: string;
  difficulty: 'facil' | 'medio' | 'dificil' | 'experto';
  questionsPerRound: number;
  passingPercent: number; // porcentaje minimo de aciertos para ganar
  pointsReward: number;
  timeLimitSeconds: number;
}

export const TRIVIA_LEVELS: TriviaLevel[] = [
  {
    level: 1,
    name: 'Despertar',
    difficulty: 'facil',
    questionsPerRound: 5,
    passingPercent: 60,
    pointsReward: 10,
    timeLimitSeconds: 80,
  },
  {
    level: 2,
    name: 'Señal',
    difficulty: 'facil',
    questionsPerRound: 6,
    passingPercent: 60,
    pointsReward: 20,
    timeLimitSeconds: 90,
  },
  {
    level: 3,
    name: 'Vibración',
    difficulty: 'facil',
    questionsPerRound: 6,
    passingPercent: 65,
    pointsReward: 30,
    timeLimitSeconds: 90,
  },
  {
    level: 4,
    name: 'Chakra',
    difficulty: 'medio',
    questionsPerRound: 7,
    passingPercent: 65,
    pointsReward: 50,
    timeLimitSeconds: 100,
  },
  {
    level: 5,
    name: 'Frecuencia',
    difficulty: 'medio',
    questionsPerRound: 7,
    passingPercent: 70,
    pointsReward: 70,
    timeLimitSeconds: 100,
  },
  {
    level: 6,
    name: 'Portal',
    difficulty: 'medio',
    questionsPerRound: 8,
    passingPercent: 70,
    pointsReward: 100,
    timeLimitSeconds: 110,
  },
  {
    level: 7,
    name: 'Sincronía',
    difficulty: 'dificil',
    questionsPerRound: 8,
    passingPercent: 70,
    pointsReward: 130,
    timeLimitSeconds: 115,
  },
  {
    level: 8,
    name: 'Akasha',
    difficulty: 'dificil',
    questionsPerRound: 9,
    passingPercent: 75,
    pointsReward: 170,
    timeLimitSeconds: 120,
  },
  {
    level: 9,
    name: 'Quantum',
    difficulty: 'dificil',
    questionsPerRound: 9,
    passingPercent: 75,
    pointsReward: 220,
    timeLimitSeconds: 130,
  },
  {
    level: 10,
    name: 'Nexo',
    difficulty: 'experto',
    questionsPerRound: 10,
    passingPercent: 75,
    pointsReward: 280,
    timeLimitSeconds: 140,
  },
  {
    level: 11,
    name: 'Singularidad',
    difficulty: 'experto',
    questionsPerRound: 10,
    passingPercent: 80,
    pointsReward: 350,
    timeLimitSeconds: 150,
  },
  {
    level: 12,
    name: 'Eternidad',
    difficulty: 'experto',
    questionsPerRound: 12,
    passingPercent: 80,
    pointsReward: 500,
    timeLimitSeconds: 180,
  },
];

// Pool de preguntas por dificultad — espiritualidad + tecnología
export const TRIVIA_QUESTIONS: Record<TriviaLevel['difficulty'], TriviaQuestion[]> = {
  facil: [
    {
      id: 'e1',
      question: '¿Qué representa el número 11:11 en la numerología espiritual?',
      options: [
        'Una señal de alineación espiritual y despertar de conciencia',
        'Un número de la suerte en la tradición china',
        'La hora en que el subconsciente está más activo',
        'Un símbolo de dualidad entre luz y sombra',
      ],
      correctIndex: 0,
    },
    {
      id: 'e2',
      question: '¿Qué es el karma según la filosofía budista e hindú?',
      options: [
        'Un estado de iluminación espiritual permanente',
        'Un poder sobrenatural que protege al individuo',
        'La ley de causa y efecto que rige las acciones',
        'El ciclo de reencarnación del alma entre vidas',
      ],
      correctIndex: 2,
    },
    {
      id: 'e3',
      question: '¿Qué es el mindfulness o atención plena?',
      options: [
        'Una técnica de hipnosis para acceder al subconsciente',
        'El estado de conciencia plena en el momento presente',
        'Una forma de meditación trascendental con mantras',
        'El estudio de la mente desde la neurociencia',
      ],
      correctIndex: 1,
    },
    {
      id: 'e4',
      question: '¿Qué es la inteligencia artificial (IA)?',
      options: [
        'Un robot físico que imita el comportamiento humano',
        'Una red de computadoras conectadas globalmente',
        'La capacidad de las máquinas para simular procesos cognitivos humanos',
        'Un software que aprende únicamente mediante programación manual',
      ],
      correctIndex: 2,
    },
    {
      id: 'e5',
      question: '¿Qué representa el símbolo del Yin-Yang en el taoísmo?',
      options: [
        'La lucha eterna entre el bien y el mal',
        'Los ciclos de la luna y el sol por separado',
        'Los dos hemisferios del cerebro humano',
        'La interdependencia y equilibrio de fuerzas opuestas',
      ],
      correctIndex: 3,
    },
    {
      id: 'e6',
      question: '¿Qué es el metaverso?',
      options: [
        'El nombre del sistema operativo de Meta (Facebook)',
        'Un universo paralelo accesible en sueños lúcidos',
        'Un espacio virtual compartido e inmersivo habilitado por tecnología',
        'Una red social de realidad aumentada para dispositivos móviles',
      ],
      correctIndex: 2,
    },
    {
      id: 'e7',
      question: '¿Qué es el Prana en la tradición hindú?',
      options: [
        'Un mantra sagrado de purificación del alma',
        'La energía vital universal que fluye en todos los seres',
        'Un tipo de meditación trascendental del siglo XX',
        'La conciencia cósmica colectiva de la humanidad',
      ],
      correctIndex: 1,
    },
    {
      id: 'e8',
      question: '¿Qué son los NFTs?',
      options: [
        'Tokens fungibles usados en transacciones bancarias digitales',
        'Contratos inteligentes para la compra de criptomonedas',
        'Archivos de software no transferibles entre usuarios',
        'Activos digitales únicos verificados mediante blockchain',
      ],
      correctIndex: 3,
    },
    {
      id: 'e9',
      question: '¿Qué es la meditación?',
      options: [
        'Una práctica para controlar la mente y reducir su actividad',
        'Un estado de sueño profundo inducido voluntariamente',
        'Una práctica de atención y calma mental que conecta cuerpo y mente',
        'El estudio científico del subconsciente humano',
      ],
      correctIndex: 2,
    },
    {
      id: 'e10',
      question: '¿Qué es el blockchain?',
      options: [
        'Un sistema de almacenamiento en la nube centralizado',
        'Una cadena de bloques de datos descentralizada e inmutable',
        'Un protocolo de comunicación entre servidores web',
        'Un lenguaje de programación para sistemas de criptografía',
      ],
      correctIndex: 1,
    },
    {
      id: 'e11',
      question: '¿Qué es la realidad aumentada (AR)?',
      options: [
        'Una tecnología que crea mundos virtuales completamente inmersivos',
        'Un sistema de reconocimiento facial con inteligencia artificial',
        'La superposición de elementos digitales sobre el mundo físico real',
        'La proyección de hologramas en espacios públicos abiertos',
      ],
      correctIndex: 2,
    },
    {
      id: 'e12',
      question: '¿Qué es el chakra en la tradición espiritual oriental?',
      options: [
        'Un instrumento musical de percusión tibetano',
        'Un centro de energía en el cuerpo humano',
        'Un símbolo de protección en el hinduismo',
        'Una postura de yoga para activar la columna vertebral',
      ],
      correctIndex: 1,
    },
    {
      id: 'e13',
      question: '¿Qué es el Internet de las Cosas (IoT)?',
      options: [
        'La red global de fibra óptica submarina',
        'El sistema de inteligencia artificial de los smartphones',
        'Una plataforma de cloud computing para empresas',
        'La interconexión de objetos físicos a internet para intercambiar datos',
      ],
      correctIndex: 3,
    },
    {
      id: 'e14',
      question: '¿Qué es el tercer ojo (Ajna) en la tradición espiritual?',
      options: [
        'Un ojo literal que se activa durante la meditación profunda',
        'El centro de intuición, clarividencia y percepción extrasensorial',
        'Un símbolo antiguo de protección contra el mal de ojo',
        'Un punto de presión en la frente para aliviar el estrés',
      ],
      correctIndex: 1,
    },
    {
      id: 'e15',
      question: '¿Qué es el machine learning?',
      options: [
        'Un lenguaje de programación para robots industriales',
        'Un software de simulación de entornos virtuales',
        'Un método para enseñar a los humanos a usar máquinas',
        'La capacidad de los sistemas de aprender de datos sin programación explícita',
      ],
      correctIndex: 3,
    },
  ],

  medio: [
    {
      id: 'm1',
      question: '¿Qué es la sincronicidad según Carl Gustav Jung?',
      options: [
        'El proceso de sincronizar los ritmos biológicos con la naturaleza',
        'Un método de sincronización entre chakras y planetas',
        'La coincidencia significativa entre eventos sin relación causal aparente',
        'La teoría de que el tiempo humano es completamente subjetivo',
      ],
      correctIndex: 2,
    },
    {
      id: 'm2',
      question: '¿Qué propone la Ley de Atracción?',
      options: [
        'Que los campos magnéticos humanos interactúan entre personas',
        'Que los pensamientos y emociones atraen experiencias de la misma vibración',
        'Que la gravedad espiritual une a las almas gemelas inevitablemente',
        'Que el universo opera bajo ciclos matemáticos predecibles',
      ],
      correctIndex: 1,
    },
    {
      id: 'm3',
      question: '¿Qué es el Árbol de la Vida en la Cábala judía?',
      options: [
        'Un diagrama del sistema solar en la astrología árabe medieval',
        'El patrón de crecimiento de las plantas según el hinduismo',
        'Un mapa de los 10 atributos (sefirot) divinos y su interconexión',
        'Un mandala tibetano utilizado en ceremonias de iniciación',
      ],
      correctIndex: 2,
    },
    {
      id: 'm4',
      question: '¿Qué es la computación cuántica?',
      options: [
        'Una nueva generación de computadoras convencionales más veloces',
        'Un sistema informático basado en principios de la mecánica cuántica',
        'El uso de la física cuántica para crear pantallas holográficas',
        'Un método de cifrado basado en la teoría de cuerdas cosmológica',
      ],
      correctIndex: 1,
    },
    {
      id: 'm5',
      question: '¿Qué es el Merkaba en la geometría sagrada?',
      options: [
        'Un símbolo hebreo de protección ancestral contra espíritus',
        'Una postura de meditación avanzada del yoga kundalini',
        'El portal dimensional principal en la tradición egipcia',
        'Un campo de energía y luz que rodea el cuerpo humano',
      ],
      correctIndex: 3,
    },
    {
      id: 'm6',
      question: '¿Qué es la proporción áurea (número phi, ~1.618) en relación a la naturaleza?',
      options: [
        'Un número de la suerte en la numerología pitagórica antigua',
        'La frecuencia de vibración del chakra raíz en Hz',
        'El patrón matemático que aparece en la naturaleza y la geometría sagrada',
        'Un código numérico oculto en los textos sagrados del hinduismo',
      ],
      correctIndex: 2,
    },
    {
      id: 'm7',
      question: '¿Qué es un algoritmo de deep learning?',
      options: [
        'Un sistema de programación que aprende mientras el programador descansa',
        'Un tipo de inteligencia artificial que funciona sin datos previos',
        'Un protocolo de seguridad para redes distribuidas y blockchain',
        'Una red neuronal artificial con múltiples capas de procesamiento de datos',
      ],
      correctIndex: 3,
    },
    {
      id: 'm8',
      question: '¿Qué es la singularidad tecnológica?',
      options: [
        'La creación del primer ordenador cuántico funcional en la historia',
        'El punto hipotético en que la IA supera y trasciende la inteligencia humana',
        'La unificación de todas las redes de internet globales en una sola',
        'El momento en que los robots obtengan derechos legales reconocidos',
      ],
      correctIndex: 1,
    },
    {
      id: 'm9',
      question: '¿Qué es el transhumanismo?',
      options: [
        'Un movimiento filosófico que rechaza la tecnología moderna',
        'Una teoría sobre comunicación entre civilizaciones extraterrestres',
        'La corriente que busca mejorar las capacidades humanas mediante tecnología',
        'El estudio de la interacción psicológica entre humanos y robots',
      ],
      correctIndex: 2,
    },
    {
      id: 'm10',
      question: '¿Qué es la resonancia de Schumann?',
      options: [
        'La frecuencia de vibración de los átomos de hidrógeno puro',
        'La frecuencia electromagnética natural de la cavidad Tierra-ionosfera (~7.83 Hz)',
        'El ritmo de las ondas cerebrales durante la meditación profunda',
        'La vibración de los cristales de cuarzo en resonancia armónica',
      ],
      correctIndex: 1,
    },
    {
      id: 'm11',
      question: '¿Qué es la criptografía de clave pública?',
      options: [
        'Un sistema donde solo el emisor conoce la clave de cifrado secreta',
        'Un método de cifrado que usa un par de claves: una pública y una privada',
        'Una técnica para ocultar mensajes dentro de imágenes digitales',
        'Un protocolo de autenticación biométrica para dispositivos móviles',
      ],
      correctIndex: 1,
    },
    {
      id: 'm12',
      question: '¿Qué propone el tantra en su sentido filosófico original?',
      options: [
        'Una práctica exclusivamente sexual de origen tántrico tibetano',
        'Un ritual de iniciación específico del budismo Mahayana',
        'Un sistema de enseñanzas que expande la conciencia más allá de los límites convencionales',
        'Una forma de meditación en silencio absoluto y total inmovilidad',
      ],
      correctIndex: 2,
    },
    {
      id: 'm13',
      question: '¿Qué es el biohacking?',
      options: [
        'El hackeo de dispositivos médicos como marcapasos implantados',
        'El uso de biotecnología para crear organismos genéticamente modificados',
        'Un movimiento de hackers especializados en ciberseguridad médica',
        'La práctica de modificar y optimizar cuerpo y mente mediante tecnología y biología',
      ],
      correctIndex: 3,
    },
    {
      id: 'm14',
      question: '¿Qué son las ondas cerebrales theta (θ, 4-8 Hz)?',
      options: [
        'Las ondas de alta frecuencia asociadas con la cognición superior',
        'Las ondas vinculadas a estados meditativos profundos, creatividad y ensoñación',
        'Las oscilaciones cerebrales durante el sueño REM completamente profundo',
        'Las ondas producidas únicamente durante la estimulación magnética transcraneal',
      ],
      correctIndex: 1,
    },
    {
      id: 'm15',
      question: '¿Qué es la interfaz cerebro-computadora (BCI)?',
      options: [
        'Un software que simula y replica el pensamiento humano en IA',
        'Un sistema de realidad virtual controlado únicamente por gestos manuales',
        'Una tecnología que permite la comunicación directa entre el cerebro y dispositivos digitales',
        'La interfaz gráfica diseñada ergonómicamente para reducir la fatiga mental',
      ],
      correctIndex: 2,
    },
  ],

  dificil: [
    {
      id: 'd1',
      question:
        '¿Qué conecta la noción de "observador" en mecánica cuántica con la espiritualidad?',
      options: [
        'Que los humanos pueden cambiar la realidad física solo mediante rituales precisos',
        'Que la conciencia del observador influye en el comportamiento de las partículas subatómicas',
        'Que la meditación incrementa directamente las capacidades cuánticas del cerebro humano',
        'Que el universo solo existe materialmente cuando es observado por seres conscientes',
      ],
      correctIndex: 1,
    },
    {
      id: 'd2',
      question: '¿Qué es el entrelazamiento cuántico?',
      options: [
        'El proceso de conectar de forma segura dos computadoras cuánticas remotas',
        'La superposición de múltiples estados cuánticos en un mismo chip de silicio',
        'La conexión entre el cerebro humano y los campos electromagnéticos terrestres',
        'Un fenómeno donde dos partículas correlacionadas se afectan instantáneamente sin importar la distancia',
      ],
      correctIndex: 3,
    },
    {
      id: 'd3',
      question: '¿Qué propone la hipótesis del universo simulado de Nick Bostrom?',
      options: [
        'Que vivimos en una matriz controlada por inteligencias artificiales malévolas y conscientes',
        'Que es estadísticamente probable que existamos dentro de una simulación computacional avanzada',
        'Que el universo es un holograma proyectado desde el momento del Big Bang inicial',
        'Que los sueños lúcidos son portales de acceso a universos paralelos simulados',
      ],
      correctIndex: 1,
    },
    {
      id: 'd4',
      question: '¿Qué es el principio holográfico en física teórica?',
      options: [
        'La teoría de que la materia está compuesta por hologramas de luz condensada',
        'El principio que explica el funcionamiento de la tecnología holográfica moderna',
        'La idea de que la información de un volumen 3D puede codificarse en una superficie 2D',
        'La teoría de que el universo se replica a sí mismo infinitamente en todas direcciones',
      ],
      correctIndex: 2,
    },
    {
      id: 'd5',
      question: '¿Qué es la noosfera según Teilhard de Chardin?',
      options: [
        'La atmósfera espiritual invisible que envuelve y protege a la Tierra',
        'La capa de pensamiento e inteligencia colectiva humana que envuelve la Tierra',
        'El campo electromagnético generado por las redes globales de internet y telecomunicaciones',
        'La conciencia colectiva unificada de todos los organismos vivos del planeta',
      ],
      correctIndex: 1,
    },
    {
      id: 'd6',
      question: '¿Qué propone la teoría del campo morfogenético de Rupert Sheldrake?',
      options: [
        'Que los campos magnéticos de la Tierra influyen directamente en el ADN humano',
        'Que la morfología de las especies es guiada por algoritmos cósmicos universales',
        'Que los patrones de comportamiento y forma se transmiten a través de campos no físicos',
        'Que el entorno modifica el cerebro más rápido que la evolución genética convencional',
      ],
      correctIndex: 2,
    },
    {
      id: 'd7',
      question: '¿Qué son las ondas cerebrales gamma (γ, >30 Hz)?',
      options: [
        'Las ondas cerebrales de muy baja frecuencia asociadas con el sueño profundo',
        'Las oscilaciones del cerebro en estado de relajación y descanso consciente',
        'Las ondas de alta frecuencia vinculadas con cognición superior y ciertos estados meditativos',
        'Las ondas producidas exclusivamente durante la estimulación magnética transcraneal profunda',
      ],
      correctIndex: 2,
    },
    {
      id: 'd8',
      question: '¿Qué propone el principio antrópico fuerte en cosmología?',
      options: [
        'Que el ser humano es la única forma de vida consciente en el universo observable',
        'Que las leyes del universo están ajustadas para permitir la existencia de observadores conscientes',
        'Que la conciencia humana es una anomalía cósmica sin explicación física posible',
        'Que los humanos somos los únicos seres capaces de alterar el espacio-tiempo localmente',
      ],
      correctIndex: 1,
    },
    {
      id: 'd9',
      question: '¿Cuál es el significado espiritual del fractal en la geometría sagrada?',
      options: [
        'Un patrón que representa la lucha entre el orden y el caos en el universo',
        'La demostración matemática de que el tiempo es completamente circular',
        'La manifestación del "como es arriba es abajo": el todo se refleja en cada parte',
        'Un símbolo exclusivo de la cultura celta para representar la eternidad',
      ],
      correctIndex: 2,
    },
    {
      id: 'd10',
      question: '¿Qué es la decoherencia cuántica y por qué es relevante para la conciencia?',
      options: [
        'La pérdida de propiedades cuánticas al interactuar con el entorno, limitando teorías de conciencia cuántica',
        'El proceso por el cual dos mentes se sincronizan cuánticamente durante la meditación',
        'La explicación cuántica del por qué los sueños parecen más reales que la vigilia',
        'Un fenómeno que demuestra que la conciencia humana es fundamentalmente no-local',
      ],
      correctIndex: 0,
    },
    {
      id: 'd11',
      question: '¿Qué es la epigenética en relación con la espiritualidad moderna?',
      options: [
        'El estudio de los genes responsables de las experiencias místicas y trascendentales',
        'La modificación genética mediante rituales ancestrales y prácticas chamánicas',
        'El campo que estudia cómo el ambiente, emociones y experiencias activan o silencian genes',
        'La disciplina que conecta la astrología con la herencia genética humana',
      ],
      correctIndex: 2,
    },
    {
      id: 'd12',
      question: '¿Qué relación establece el principio de no-localidad cuántica con el misticismo?',
      options: [
        'Confirma científicamente que el alma viaja fuera del cuerpo durante el sueño',
        'Sugiere que la separación entre objetos y seres podría ser una ilusión de la percepción',
        'Demuestra que la telepatía entre personas es un fenómeno físico medible',
        'Prueba que la conciencia puede existir independientemente del cerebro y el cuerpo',
      ],
      correctIndex: 1,
    },
  ],

  experto: [
    {
      id: 'x1',
      question:
        '¿Qué propone la teoría de la información integrada (IIT) de Giulio Tononi sobre la conciencia?',
      options: [
        'Que la conciencia es un subproducto evolutivo accidental sin propósito funcional',
        'Que la conciencia equivale a la cantidad de información integrada (Φ) en un sistema',
        'Que solo los seres humanos poseen conciencia genuina entre todos los seres vivos',
        'Que la conciencia se localiza exclusivamente en la corteza prefrontal del cerebro',
      ],
      correctIndex: 1,
    },
    {
      id: 'x2',
      question: '¿Qué es la Orquestación Reducción Objetiva (Orch-OR) de Penrose y Hameroff?',
      options: [
        'Un modelo matemático para reducir la complejidad de los algoritmos de IA cuántica',
        'La teoría de que la conciencia emerge de colapsos cuánticos orquestados en los microtúbulos neuronales',
        'Un protocolo de computación cuántica para simular estados meditativos artificiales',
        'El modelo que explica cómo la meditación cambia la arquitectura del cerebro cuánticamente',
      ],
      correctIndex: 1,
    },
    {
      id: 'x3',
      question: '¿Qué es el "problema difícil de la conciencia" (hard problem) de David Chalmers?',
      options: [
        'La dificultad técnica para crear una IA con verdadera conciencia subjetiva funcional',
        'El reto filosófico de explicar por qué procesos físicos producen experiencia subjetiva (qualia)',
        'El problema matemático de calcular el nivel de conciencia en sistemas biológicos complejos',
        'La incapacidad de la neurociencia para mapear completamente todas las conexiones cerebrales',
      ],
      correctIndex: 1,
    },
    {
      id: 'x4',
      question: '¿Qué es el principio de complementariedad de Bohr en física cuántica?',
      options: [
        'Que dos partículas entrelazadas siempre se complementan con propiedades opuestas',
        'Que el universo y la conciencia del observador se complementan mutuamente en todo momento',
        'Que un objeto cuántico exhibe propiedades de onda Y partícula, pero no ambas simultáneamente',
        'Que la energía y la materia son complementarias y convertibles en condiciones extremas',
      ],
      correctIndex: 2,
    },
    {
      id: 'x5',
      question: '¿Qué propone la cosmología del "universo consciente" o panpsiquismo?',
      options: [
        'Que el universo tiene un plan divino predeterminado para cada ser consciente',
        'Que la conciencia es una propiedad fundamental del universo, presente en toda la materia',
        'Que solo los organismos con sistema nervioso desarrollado poseen algún grado de conciencia',
        'Que el universo eventualmente alcanzará un estado de conciencia total en el Punto Omega',
      ],
      correctIndex: 1,
    },
    {
      id: 'x6',
      question:
        '¿Qué es la función de onda en mecánica cuántica y cómo se relaciona filosóficamente?',
      options: [
        'Una ecuación que predice con certeza absoluta la posición futura de las partículas',
        'Una descripción de la realidad solo como potencialidades hasta el momento de la observación',
        'La onda electromagnética que rodea a cada partícula subatómica en el vacío cuántico',
        'Una función matemática que describe exclusivamente el comportamiento de los fotones de luz',
      ],
      correctIndex: 1,
    },
    {
      id: 'x7',
      question:
        '¿Qué implica la teoría de los mundos múltiples (Many-Worlds) de Everett para la espiritualidad?',
      options: [
        'Que existe un universo espiritual paralelo habitado por las almas de los difuntos',
        'Que cada decisión moral crea una bifurcación determinando nuestro karma futuro',
        'Que cada medición cuántica genera una bifurcación en infinitas realidades paralelas simultáneas',
        'Que la meditación permite al practicante acceder temporalmente a universos paralelos reales',
      ],
      correctIndex: 2,
    },
    {
      id: 'x8',
      question: '¿Qué es el vacío cuántico y por qué es relevante para la espiritualidad?',
      options: [
        'El espacio completamente vacío y sin energía entre las galaxias del universo observable',
        'El estado de quietud mental total alcanzado en la meditación vipassana avanzada',
        'El campo subyacente de energía potencial del que emergen y al que regresan las partículas',
        'La región de espacio-tiempo donde las leyes de la física convencional dejan de aplicarse',
      ],
      correctIndex: 2,
    },
    {
      id: 'x9',
      question:
        '¿Qué relación existe entre la entropía termodinámica y el concepto espiritual de orden?',
      options: [
        'La entropía confirma que el universo tiende hacia un estado de caos sin posibilidad de orden',
        'La vida y la conciencia crean orden local temporal a costa de aumentar la entropía total del universo',
        'La meditación reduce la entropía personal y contribuye directamente al orden cósmico universal',
        'El segundo principio termodinámico prueba científicamente la existencia de una fuerza creadora divina',
      ],
      correctIndex: 1,
    },
    {
      id: 'x10',
      question:
        '¿Qué es la emergencia en sistemas complejos y cómo se relaciona con la conciencia?',
      options: [
        'El proceso por el cual la meditación hace emerger habilidades psíquicas latentes en el individuo',
        'La teoría de que la conciencia emerge súbitamente cuando el cerebro alcanza cierto umbral de complejidad',
        'La propiedad por la cual sistemas complejos exhiben propiedades no presentes en sus partes individuales',
        'La hipótesis de que la inteligencia artificial emergente superará inevitablemente la conciencia humana',
      ],
      correctIndex: 2,
    },
    {
      id: 'x11',
      question:
        '¿Qué plantea el experimento de la doble rendija sobre la naturaleza de la realidad?',
      options: [
        'Que la luz puede comportarse simultáneamente como onda y partícula según el observador',
        'Que sin un observador consciente, la materia no colapsa en estados definidos de realidad',
        'Que la velocidad de la luz es relativa al estado de conciencia del observador experimental',
        'Que la observación de una partícula la destruye irreversiblemente modificando su trayectoria',
      ],
      correctIndex: 0,
    },
    {
      id: 'x12',
      question:
        '¿Qué es la "muerte del ego" en el contexto de la neurociencia y la espiritualidad?',
      options: [
        'La destrucción permanente de la personalidad causada por el uso prolongado de psicodélicos',
        'El cese temporal de la actividad en la red neuronal por defecto, disolviendo el sentido del yo',
        'El proceso neurológico por el cual el cerebro elimina memorias traumáticas durante el sueño',
        'La fase final de la meditación donde el practicante alcanza la iluminación espiritual permanente',
      ],
      correctIndex: 1,
    },
    {
      id: 'x13',
      question: '¿Qué propone la teoría del "Bootstrap Cósmico" de Fritjof Capra?',
      options: [
        'Que el universo inició desde un estado de información cero y se generó a sí mismo gradualmente',
        'Que la física de partículas y las tradiciones místicas orientales describen la misma realidad',
        'Que la tecnología moderna eventualmente creará un universo digital equivalente al físico',
        'Que el cosmos se sostiene a sí mismo mediante un equilibrio de fuerzas complementarias eternas',
      ],
      correctIndex: 1,
    },
    {
      id: 'x14',
      question:
        '¿Qué es el "Efecto Mariposa" y cómo conecta con la idea espiritual de interconexión?',
      options: [
        'Un fenómeno espiritual donde la intención meditativa genera cambios globales measurables',
        'La teoría matemática que demuestra que los sistemas caóticos son en realidad perfectamente predecibles',
        'La sensibilidad extrema a condiciones iniciales en sistemas caóticos, donde causas mínimas tienen efectos vastos',
        'El proceso biológico de metamorfosis usado metafóricamente para la transformación espiritual',
      ],
      correctIndex: 2,
    },
    {
      id: 'x15',
      question: '¿Qué implica el teorema de Bell para el debate entre física y conciencia?',
      options: [
        'Que la conciencia humana puede influir en el resultado de experimentos cuánticos a distancia',
        'Que cualquier teoría que explique la realidad cuántica debe ser no-local o renunciar al realismo',
        'Que la velocidad de la información cuántica es proporcional al nivel de conciencia del observador',
        'Que la inteligencia artificial nunca podrá replicar la no-localidad de la conciencia humana',
      ],
      correctIndex: 1,
    },
  ],
};

/**
 * Selecciona preguntas aleatorias del pool según el nivel dado.
 */
export function getQuestionsForLevel(level: TriviaLevel): TriviaQuestion[] {
  const pool = TRIVIA_QUESTIONS[level.difficulty];
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, level.questionsPerRound);
}
