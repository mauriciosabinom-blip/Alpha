/* =========================================================
   DADOS — eras e histórias em ordem cronológica
   ========================================================= */
const ERAS = [
  { id: 'principio', name: 'O Princípio', books: 'Gênesis 1–11', t: 'AT', c1: '#bfe8a8', c2: '#8fd18a', ink: '#24572b', ring: '#3f9a45' },
  { id: 'patriarcas', name: 'Os Patriarcas', books: 'Gênesis 12–50', t: 'AT', c1: '#f6dfa7', c2: '#efc77d', ink: '#7a4a12', ring: '#d0892b' },
  { id: 'exodo', name: 'A Grande Saída', books: 'Êxodo – Deuteronômio', t: 'AT', c1: '#f2c79a', c2: '#9fd3e8', ink: '#7a3a14', ring: '#d0663a' },
  { id: 'terra', name: 'A Terra Prometida', books: 'Josué – Rute', t: 'AT', c1: '#d7e6a0', c2: '#b9d77e', ink: '#4a5a14', ring: '#7c9a2b' },
  { id: 'reis', name: 'Os Reis', books: '1 Samuel – 2 Reis', t: 'AT', c1: '#d9c9f2', c2: '#b8a3e8', ink: '#45237a', ring: '#7a4fc9' },
  { id: 'profetas', name: 'Profetas e Exílio', books: 'Jonas, Daniel, Ester, Neemias', t: 'AT', c1: '#a9cdf0', c2: '#7fb2e6', ink: '#173f73', ring: '#2f6fc0' },
  { id: 'jesus', name: 'A Vida de Jesus', books: 'Mateus, Marcos, Lucas, João', t: 'NT', c1: '#ffe3a3', c2: '#ffd07a', ink: '#7a4a00', ring: '#e09a10' },
  { id: 'igreja', name: 'A Igreja e o Céu', books: 'Atos – Apocalipse', t: 'NT', c1: '#d8ecff', c2: '#fff4d6', ink: '#21456e', ring: '#3d82d6' },
];

const STORIES = [
  // O Princípio
  { id: 'criacao', era: 'principio', title: 'A Criação', ref: 'Gênesis 1–2', sum: 'Em seis dias Deus fez a luz, o céu, o mar, as plantas, os animais e as pessoas. No sétimo, descansou.' },
  { id: 'eden', era: 'principio', title: 'O Jardim do Éden', ref: 'Gênesis 2–3', sum: 'Adão e Eva viviam num jardim lindo, mas escolheram desobedecer. Mesmo assim, Deus prometeu salvar.' },
  { id: 'noe', era: 'principio', title: 'A Arca de Noé', ref: 'Gênesis 6–9', sum: 'Noé obedeceu, construiu uma arca enorme e Deus salvou sua família e os animais do dilúvio.' },
  { id: 'babel', era: 'principio', title: 'A Torre de Babel', ref: 'Gênesis 11', sum: 'As pessoas quiseram construir uma torre até o céu por orgulho, e Deus confundiu as línguas.' },
  // Patriarcas
  { id: 'abraao', era: 'patriarcas', title: 'O Chamado de Abraão', ref: 'Gênesis 12–15', sum: 'Deus chamou Abraão para uma nova terra e prometeu uma família tão grande quanto as estrelas.' },
  { id: 'isaque', era: 'patriarcas', title: 'Isaque, o Filho Prometido', ref: 'Gênesis 21–22', sum: 'Já bem velhinhos, Abraão e Sara ganharam o filho que Deus tinha prometido: Isaque.' },
  { id: 'jaco', era: 'patriarcas', title: 'A Escada de Jacó', ref: 'Gênesis 28', sum: 'Jacó sonhou com uma escada até o céu, com anjos subindo e descendo. Deus estava com ele.' },
  { id: 'jose-tunica', era: 'patriarcas', title: 'José e a Túnica Colorida', ref: 'Gênesis 37', sum: 'José ganhou uma túnica especial do pai. Os irmãos, com inveja, o venderam como escravo.' },
  { id: 'jose-egito', era: 'patriarcas', title: 'José Governa o Egito', ref: 'Gênesis 39–45', sum: 'Deus deu sabedoria a José, que salvou o Egito da fome e perdoou os seus irmãos.' },
  // Êxodo
  { id: 'moises-cesto', era: 'exodo', title: 'Moisés no Cesto', ref: 'Êxodo 2', sum: 'Para salvar o bebê Moisés, sua mãe o colocou num cesto no rio. A princesa do Egito o encontrou.' },
  { id: 'sarca', era: 'exodo', title: 'A Sarça Ardente', ref: 'Êxodo 3–4', sum: 'Deus falou com Moisés de um arbusto que pegava fogo mas não queimava, e o enviou ao faraó.' },
  { id: 'pragas', era: 'exodo', title: 'As Dez Pragas', ref: 'Êxodo 7–12', sum: 'O faraó não quis libertar o povo de Deus, e o Egito passou por dez pragas.' },
  { id: 'mar', era: 'exodo', title: 'O Mar se Abre', ref: 'Êxodo 14', sum: 'Deus abriu o Mar Vermelho e o povo passou pelo chão seco, a salvo.' },
  { id: 'mana', era: 'exodo', title: 'O Pão do Céu', ref: 'Êxodo 16', sum: 'No deserto, Deus mandava maná do céu todas as manhãs para alimentar o povo.' },
  { id: 'mandamentos', era: 'exodo', title: 'Os Dez Mandamentos', ref: 'Êxodo 19–20', sum: 'No monte Sinai, Deus deu a Moisés dez regras de amor para o povo viver bem.' },
  // Terra Prometida
  { id: 'jerico', era: 'terra', title: 'As Muralhas de Jericó', ref: 'Josué 6', sum: 'O povo marchou, tocou trombetas e gritou. As muralhas de Jericó caíram!' },
  { id: 'gideao', era: 'terra', title: 'Gideão e os 300', ref: 'Juízes 6–7', sum: 'Com só 300 homens, jarros e tochas, Gideão venceu um exército enorme com a ajuda de Deus.' },
  { id: 'sansao', era: 'terra', title: 'Sansão, o Forte', ref: 'Juízes 13–16', sum: 'Deus deu a Sansão uma força incrível. No fim, ele pediu ajuda a Deus uma última vez.' },
  { id: 'rute', era: 'terra', title: 'Rute e Noemi', ref: 'Rute 1–4', sum: 'Rute ficou ao lado da sogra Noemi com amor e fidelidade, e Deus abençoou as duas.' },
  // Reis
  { id: 'samuel', era: 'reis', title: 'O Menino Samuel', ref: '1 Samuel 3', sum: 'De noite, o menino Samuel ouviu Deus chamar seu nome e respondeu: "Fala, que eu escuto".' },
  { id: 'davi', era: 'reis', title: 'Davi e Golias', ref: '1 Samuel 17', sum: 'O pequeno pastor Davi enfrentou o gigante Golias confiando em Deus, com uma funda e uma pedra.' },
  { id: 'salomao', era: 'reis', title: 'A Sabedoria de Salomão', ref: '1 Reis 3', sum: 'O rei Salomão pediu a Deus sabedoria em vez de riquezas, e Deus deu as duas coisas.' },
  { id: 'elias', era: 'reis', title: 'Elias e o Fogo do Céu', ref: '1 Reis 18', sum: 'No monte Carmelo, Elias orou e Deus mandou fogo do céu, mostrando quem é o Deus verdadeiro.' },
  { id: 'naama', era: 'reis', title: 'Naamã é Curado', ref: '2 Reis 5', sum: 'Naamã mergulhou sete vezes no rio Jordão, como o profeta mandou, e ficou curado.' },
  // Profetas
  { id: 'jonas', era: 'profetas', title: 'Jonas e o Grande Peixe', ref: 'Jonas 1–3', sum: 'Jonas fugiu de Deus, foi engolido por um grande peixe e aprendeu a obedecer.' },
  { id: 'fornalha', era: 'profetas', title: 'A Fornalha Ardente', ref: 'Daniel 3', sum: 'Três amigos não se curvaram à estátua do rei. Deus os protegeu dentro da fornalha.' },
  { id: 'daniel', era: 'profetas', title: 'Daniel e os Leões', ref: 'Daniel 6', sum: 'Daniel continuou orando e foi jogado na cova dos leões, mas Deus fechou a boca deles.' },
  { id: 'ester', era: 'profetas', title: 'A Rainha Ester', ref: 'Ester 2–8', sum: 'A rainha Ester teve coragem de falar com o rei e salvou todo o seu povo.' },
  { id: 'neemias', era: 'profetas', title: 'Neemias e os Muros', ref: 'Neemias 2–6', sum: 'Neemias liderou o povo para reconstruir os muros de Jerusalém em apenas 52 dias.' },
  // Jesus
  { id: 'nascimento', era: 'jesus', title: 'O Nascimento de Jesus', ref: 'Lucas 1–2', sum: 'Jesus nasceu em Belém, numa manjedoura. Anjos contaram a boa notícia aos pastores.' },
  { id: 'magos', era: 'jesus', title: 'Os Magos e a Estrela', ref: 'Mateus 2', sum: 'Sábios do Oriente seguiram uma estrela para adorar Jesus e levaram presentes.' },
  { id: 'templo', era: 'jesus', title: 'Jesus no Templo', ref: 'Lucas 2:41–52', sum: 'Aos 12 anos, Jesus conversou com os mestres no templo, e todos ficaram admirados.' },
  { id: 'batismo', era: 'jesus', title: 'O Batismo de Jesus', ref: 'Mateus 3', sum: 'João batizou Jesus no rio Jordão. O Espírito desceu como pomba e Deus falou do céu.' },
  { id: 'pescadores', era: 'jesus', title: 'Pescadores de Gente', ref: 'Lucas 5', sum: 'Depois de uma pesca enorme, Pedro e os amigos deixaram tudo para seguir Jesus.' },
  { id: 'cana', era: 'jesus', title: 'Água em Vinho', ref: 'João 2', sum: 'Numa festa de casamento, Jesus fez o seu primeiro milagre: transformou água em vinho.' },
  { id: 'tempestade', era: 'jesus', title: 'Jesus Acalma a Tempestade', ref: 'Marcos 4', sum: 'No meio de uma tempestade, Jesus falou com o vento e o mar, e tudo ficou calmo.' },
  { id: 'paes', era: 'jesus', title: 'Pães e Peixes', ref: 'João 6', sum: 'Com cinco pães e dois peixinhos de um menino, Jesus alimentou mais de cinco mil pessoas.' },
  { id: 'aguas', era: 'jesus', title: 'Jesus Anda sobre as Águas', ref: 'Mateus 14', sum: 'Jesus andou sobre o mar. Pedro também andou, enquanto olhava para Jesus.' },
  { id: 'samaritano', era: 'jesus', title: 'O Bom Samaritano', ref: 'Lucas 10', sum: 'Jesus contou de um homem que parou para ajudar quem estava ferido: isso é amar o próximo.' },
  { id: 'ovelha', era: 'jesus', title: 'A Ovelha Perdida', ref: 'Lucas 15', sum: 'O pastor deixou 99 ovelhas para procurar a que estava perdida. Deus cuida de cada um.' },
  { id: 'prodigo', era: 'jesus', title: 'O Filho que Voltou', ref: 'Lucas 15', sum: 'O filho foi embora e gastou tudo. Quando voltou, o pai correu para abraçá-lo.' },
  { id: 'criancas', era: 'jesus', title: 'Jesus e as Crianças', ref: 'Marcos 10', sum: 'Jesus disse: "Deixem as crianças virem a mim!" e as abençoou com carinho.' },
  { id: 'zaqueu', era: 'jesus', title: 'Zaqueu na Árvore', ref: 'Lucas 19', sum: 'Zaqueu subiu numa árvore para ver Jesus. Jesus foi à casa dele, e Zaqueu mudou de vida.' },
  { id: 'entrada', era: 'jesus', title: 'A Chegada a Jerusalém', ref: 'Mateus 21', sum: 'Jesus entrou em Jerusalém montado num jumentinho, e o povo gritava "Hosana!".' },
  { id: 'ceia', era: 'jesus', title: 'A Última Ceia', ref: 'Lucas 22', sum: 'Jesus jantou com os amigos, repartiu o pão e o cálice e lavou os pés deles.' },
  { id: 'cruz', era: 'jesus', title: 'Jesus na Cruz', ref: 'Lucas 23', sum: 'Jesus deu a sua vida na cruz por amor a nós, para nos perdoar.' },
  { id: 'ressurreicao', era: 'jesus', title: 'Ele Ressuscitou!', ref: 'Mateus 28', sum: 'No terceiro dia o túmulo estava vazio. Jesus venceu a morte e está vivo!' },
  // Igreja e Céu
  { id: 'ascensao', era: 'igreja', title: 'Jesus Sobe ao Céu', ref: 'Atos 1', sum: 'Jesus subiu ao céu e prometeu voltar. Os amigos dele foram contar a todos.' },
  { id: 'pentecostes', era: 'igreja', title: 'Pentecostes', ref: 'Atos 2', sum: 'O Espírito Santo veio como vento e línguas de fogo, e a igreja começou.' },
  { id: 'paulo', era: 'igreja', title: 'Paulo Vê a Luz', ref: 'Atos 9', sum: 'Saulo perseguia os cristãos até que Jesus apareceu numa luz forte e mudou sua vida.' },
  { id: 'prisao', era: 'igreja', title: 'Paulo e Silas Cantam', ref: 'Atos 16', sum: 'Presos, Paulo e Silas cantavam louvores à meia-noite. Um terremoto abriu as portas.' },
  { id: 'naufragio', era: 'igreja', title: 'O Naufrágio de Paulo', ref: 'Atos 27–28', sum: 'O navio de Paulo afundou numa tempestade, mas Deus salvou todas as pessoas a bordo.' },
  { id: 'novoceu', era: 'igreja', title: 'Novo Céu e Nova Terra', ref: 'Apocalipse 21–22', sum: 'Deus vai fazer tudo novo: sem choro, sem dor, e Ele vai morar com o seu povo para sempre.' },
];

/* Histórias que já têm narração gravada (arquivos em audio/<id>/1.mp3, 2.mp3… e fim.mp3) */
window.NARRATION = {};
