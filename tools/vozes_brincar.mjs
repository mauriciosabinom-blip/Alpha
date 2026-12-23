// Gera as vozes do "brincar — Davi e Golias" com o Gemini TTS (cota grátis) AQUI NO PC — sem GitHub Actions.
// 1 pedido por personagem (todas as falas dele juntas, com pausas), depois corta nos silêncios.
// Saída: caminhada/brincar/audio/<personagem>_<n>.mp3 + audio/falas.json (texto -> arquivo).
// Uso: ENV_FILE=<arquivo .env com GEMINI_API_KEY> node tools/vozes_brincar.mjs [personagem ...]
// Já gerados não são refeitos (apague o mp3 para refazer). UMA=1: grava uma fala por pedido (sem cortar; mais seguro, gasta mais pedidos).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { limpaRabo } from './limpa_rabo.mjs';
import { cortaRuido } from './ruido_fim.mjs';
const INICIO = Date.now();

// IDIOMA=en|es (15/12/2026): grava as MESMAS falas traduzidas (caminhada/brincar/i18n/<idioma>.json), mesma voz de cada personagem,
// em audio/<idioma>/ + audio/<idioma>/falas.json (chave = frase em PORTUGUÊS, igual ao jogo procura). Sem IDIOMA = português.
const IDIOMA = (process.env.IDIOMA || '').toLowerCase();
const OUT = 'caminhada/brincar/audio' + (IDIOMA ? '/' + IDIOMA : '');
const DICI = IDIOMA ? JSON.parse(fs.readFileSync(`caminhada/brincar/i18n/${IDIOMA}.json`, 'utf8')) : null;
const FALA = t => !IDIOMA ? t : (DICI[t] ?? DICI[t.trim()] ?? (DICI[t.replace(/\s*♪$/, '')] != null ? DICI[t.replace(/\s*♪$/, '')] + ' ♪' : null));
const LINGUA = { en: 'em inglês americano (en-US), com pronúncia nativa', es: 'em espanhol latino-americano neutro, com pronúncia nativa' }[IDIOMA];
const ESTILO = e => !IDIOMA ? e : e.replace(/em português do Brasil|em português/g, LINGUA) + ` Fale SOMENTE ${LINGUA}; o texto já está traduzido, leia exatamente como está escrito.`;
const KEY = process.env.GEMINI_API_KEY || (process.env.ENV_FILE && (fs.readFileSync(process.env.ENV_FILE, 'utf8').match(/^GEMINI_API_KEY\s*=\s*"?([^"\r\n]+)/m) || [])[1]);
if (!KEY) { console.error('sem GEMINI_API_KEY'); process.exit(1); }
const FF = process.env.FFMPEG || 'ffmpeg', FP = process.env.FFPROBE || 'ffprobe';
const MODELOS = (process.env.MODELOS || 'gemini-3.8-flash-tts,gemini-2.5-flash-preview-tts').split(',');
const TMP = os.tmpdir();

// ---------- elenco: voz do Gemini + jeito de falar ----------
const ELENCO = {
  narrador: {
    voz: 'Sulafat',
    estilo: 'Você é o narrador de um filme de animação infantil bíblico, em português do Brasil. Voz calorosa, viva e emocionante, como quem conta a melhor história do mundo para crianças pequenas: encantamento nas partes bonitas, um pouquinho de suspense quando aparece o gigante, alegria e vibração na vitória, carinho nas instruções. Nada robótico, nada monótono.',
    falas: [
      'Davi era um menino pastor. Ele cuidava das ovelhas do pai e cantava para Deus.',
      'As ovelhas se espalharam pelo campo! Leve o Davi até uma ovelha, ou arraste a ovelha até ele, e leve as 3 até o cercado.',
      'Muito bem! As ovelhas estão seguras. Toque na harpa para o Davi cantar!',
      'O gigante Golias desafiava o exército de Israel, e todos tinham medo. Mas o Davi foi até a tenda do rei Saul e disse: eu vou lutar com ele!',
      'O rei quis emprestar a armadura dele. Arraste o capacete, a armadura e a espada até o Davi.',
      'Ih! A armadura ficou grande e pesada demais! O Davi nem conseguia andar.',
      'Toque em cada peça para tirar a armadura do Davi.',
      'O Davi preferiu ir do jeito dele: com a funda e a confiança em Deus.',
      'No caminho, o Davi parou num riacho.',
      'Ande pela margem do riacho e pegue 5 pedrinhas lisas: toque nelas perto do Davi ou arraste até ele.',
      'Cinco pedrinhas na bolsa! Agora o Davi está pronto.',
      'Do outro lado do vale estava o gigante Golias, zombando de todos. Mas o Davi respondeu: eu vou contra você em nome do Senhor!',
      'Leve o Davi até perto do gigante: toque no chão lá na frente.',
      'Toque no Davi para ele girar a funda!',
      'A pedra acertou bem na testa do gigante, e ele caiu no chão! Deus deu a vitória ao pequeno Davi.',
      'Com Deus, a coragem não depende do tamanho.',
      'Escolha uma história para brincar!',
      'A Arca de Noé: essa história vem em breve!', 'O Nascimento de Jesus: essa história vem em breve!', 'Jonas e a Baleia: essa história vem em breve!', 'Daniel e os Leões: essa história vem em breve!', 'Moisés e o Mar Vermelho: essa história vem em breve!',
    ],
  },
  davi: {
    voz: 'Leda',
    estilo: 'Você é o Davi, um menino pastor de uns 10 anos, num desenho animado infantil, em português do Brasil. Voz de criança, leve e aguda, cheia de energia, alegria e coragem; fala com emoção de verdade (espanto, esforço, alívio, fé), como um personagem de animação dublado. Cada fala é curta: interprete cada uma com a emoção dela.',
    falas: ['Oi! Eu sou o Davi!', 'Eu cuido das ovelhas!', 'Deus cuida de mim!', 'Preciso do meu cajado!', 'Agora eu guio as ovelhas!', 'Entra, ovelhinha!', 'Isso! Pra dentro!', 'Todas guardadas!', 'Eu canto para Deus!',
      'Eu vou lutar com o gigante!', 'Uau, que grande!', 'Ufa... pesado!', 'Ih, arrasta no chão!', 'Não consigo andar assim!', 'Está pesado demais!', 'Ufa! Assim é melhor!',
      'Preciso de pedrinhas lisas!', 'Uma!', 'Duas!', 'Três!', 'Quatro!', 'Cinco!', 'Deus está comigo!', 'Eu confio em Deus!', 'Obrigado, Deus!',
      'Vem cá, ovelhinha!', 'Te peguei!', 'Pronto, pode entrar!'], // novas sempre no FIM (o nº do arquivo é a posição)
  },
  golias: {
    voz: 'Algenib',
    estilo: 'Você é o gigante Golias num desenho animado infantil, em português do Brasil. Voz enorme, grossa e trovejante, mas engraçada, como um vilão bobo de desenho para crianças pequenas (nada assustador). Gargalhadas exageradas e teatrais.',
    falas: ['Hahaha! Um menino?!', 'Venha lutar comigo!', 'Hahaha!', 'Ui!'],
  },
  arca: { // narrador da história da Arca de Noé (mesma voz; grupo separado p/ não regravar as falas do Davi)
    voz: 'Sulafat',
    estilo: 'Você é o narrador de um filme de animação infantil bíblico, em português do Brasil. Voz calorosa, viva e emocionante, como quem conta a melhor história do mundo para crianças pequenas: encantamento nas partes bonitas, um pouquinho de suspense na tempestade, alegria e vibração no final feliz, carinho nas instruções. Nada robótico, nada monótono.',
    falas: ["A arca ficou pronta! Grande e forte, do jeito que Deus mandou.","Noé amava a Deus e fazia o que é certo. Um dia, Deus falou: Noé, construa uma arca bem grande, porque vai chover muito! E Noé obedeceu.","Primeiro, a estrutura: leve o Noé até uma viga grossa, ele põe no ombro e carrega até a arca.","Todos os animais entraram na arca, de dois em dois! Depois, Noé e a família dele também entraram.","E Deus fechou a porta da arca.","Então Deus mandou os animais para a arca: de dois em dois, um macho e uma fêmea de cada tipo.","Leve os animais até a arca: passe com o Noé perto deles e eles vão atrás! Ou arraste cada um até a porta.","Depois de muitos dias, Deus se lembrou de Noé e mandou um vento forte.","Arraste as nuvens de chuva para longe, para fora da tela!","A chuva parou! Noé abriu a janela da arca e soltou uma pomba.","A pomba voltou com um raminho de oliveira no bico! A terra estava secando.","Toque na pomba para ela voar!","Então começou a chover. Choveu quarenta dias e quarenta noites, e a água cobriu tudo. Mas dentro da arca, Noé e os animais estavam seguros.","Toque na arca para espiar os animais lá dentro!","A água secou, e a arca parou no alto de um monte. Deus disse: podem sair! E todos saíram felizes da arca.","Toque no céu para pintar o arco-íris!","Deus colocou o arco-íris no céu e fez uma promessa: nunca mais a água vai cobrir toda a terra. Sempre que você vir um arco-íris, lembre: Deus cumpre o que promete!","Deus cuida de nós e cumpre o que promete.","A estrutura da arca ficou pronta! Agora vem o acabamento: cobrir a arca por fora com tábuas, bem firmes.","Agora o acabamento: leve as tábuas até a arca para cobrir a parte de fora."],
  },
  noe: {
    voz: 'Gacrux',
    estilo: 'Você é o Noé num desenho animado infantil, em português do Brasil. Um vovô bondoso, sorridente e animado, voz de idoso carinhoso e alegre, falando com crianças pequenas. Cada fala é curta: interprete cada uma com a emoção dela.',
    falas: ["Uma tábua!","Mais uma!","Toc, toc, toc!","Que arca grande!","Quase lá!","A última!","Eu sou o Noé!","Deus mandou construir uma arca!","Venham comigo!","Vamos para a arca!","Isso, me sigam!","Venham, bichinhos!","Deus cuida de todos!","De dois em dois!","Obrigado, Senhor!","Que dia lindo!","Olha o arco-íris!","Pronta!","Para dentro da arca!","Uma de cada vez!","Vou levar para a arca!","Upa!","Essa é boa!","Vai ficando forte!","Mais madeira!","Toc, toc!","Só mais uma!","Upa! Que pesada!","Essa viga é forte!","Uma viga!","Que viga pesada!","A estrutura está subindo!","Mais uma viga!","A última viga!","Venham, família! Vamos entrar!"],
  },
  jonasnarra: { // narrador da história do Jonas
    voz: 'Sulafat',
    estilo: 'Você é o narrador de um filme de animação infantil bíblico, em português do Brasil. Voz calorosa, viva e emocionante, como quem conta a melhor história do mundo para crianças pequenas: encantamento nas partes bonitas, um pouquinho de suspense na tempestade, alegria e vibração no final feliz, carinho nas instruções. Nada robótico, nada monótono.',
    falas: ["O barco está pronto! Leve o Jonas até o fim do cais.","Toque no grande peixe para ele levar o Jonas até a praia!","Jonas fugiu num barco para bem longe de Nínive. Mas ninguém consegue se esconder de Deus!","Deus falou com Jonas: vá até a grande cidade de Nínive e diga ao povo que pare de fazer coisas más. Mas Jonas não quis ir! Ele foi para o porto, para fugir num barco para o outro lado.","Ajude os marinheiros a carregar o barco: arraste a carga até o barco.","Mas a tempestade não parava. Então Jonas disse: a culpa é minha, eu fugi de Deus! Joguem-me no mar, e o mar vai se acalmar.","Mas Deus não abandonou Jonas: ele mandou um peixe enorme!","Os marinheiros jogaram Jonas no mar, e o grande peixe engoliu ele! Na mesma hora, o mar se acalmou.","O grande peixe engoliu o Jonas! Lá dentro, Jonas estava vivo e seguro.","Toque no grande peixe!","Mas Deus mandou um vento muito forte, e veio uma grande tempestade! O barco balançava, e os marinheiros ficaram com medo.","Jogue a carga no mar para o barco ficar mais leve: arraste para fora do barco!","Deus ouviu a oração de Jonas!","Jonas orou e pediu perdão, e Deus ouviu. Agora o peixe vai nadar até a praia!","Jonas ficou dentro do grande peixe três dias e três noites. Lá dentro, Jonas orou a Deus e pediu perdão.","Toque no Jonas para ele orar a Deus.","O peixe colocou o Jonas na praia, sãozinho! Deus deu a Jonas uma nova chance.","Deus mandou o peixe nadar até a praia.","Leve o grande peixe até a praia: toque na água para onde ele deve nadar.","O povo de Nínive ouviu Jonas, parou de fazer o mal e voltou para Deus. E Deus perdoou a cidade inteira, porque Deus é bondoso e ama todas as pessoas.","Deus nos dá uma nova chance, sempre que voltamos para ele.","Então Deus falou de novo com Jonas: vá a Nínive! E dessa vez, Jonas obedeceu.","Leve o Jonas até as pessoas de Nínive para ele contar a mensagem de Deus.","Deus nos dá uma nova chance."],
  },
  jonas: {
    voz: 'Achird',
    estilo: 'Você é o Jonas num desenho animado infantil, em português do Brasil. Um homem jovem, voz simpática e expressiva: assustado na tempestade, arrependido e emocionado quando ora, alegre e firme quando leva a mensagem de Deus. Falando com crianças pequenas.',
    falas: ["Eu sou o Jonas!","Eu não quero ir para Nínive!","Vou para bem longe!","A culpa é minha!","Está escuro aqui!","Senhor, me perdoa!","Eu vou obedecer!","Obrigado por cuidar de mim!","Obrigado, meu Deus!","Deus ama vocês!","Voltem para Deus!","Deus quer perdoar!","Parem de fazer o mal!","Deus me mandou aqui!","Agora eu obedeço!","Aaaah!","Socorro!","Oi! Estou salvo!","Deus me deu uma nova chance!"],
  },
  danielnarra: { voz:"Sulafat", estilo: "Você é o narrador de um filme de animação infantil bíblico, em português do Brasil. Voz calorosa, viva e emocionante, como quem conta a melhor história do mundo para crianças pequenas: encantamento nas partes bonitas, um pouquinho de suspense na cova dos leões, alegria e vibração no final feliz, carinho nas instruções. Nada robótico, nada monótono.",
    falas: ["O rei gostou tanto do Daniel que quis colocar ele como chefe de todo o reino. Mas os outros chefes ficaram com inveja!","Eles inventaram um plano: convenceram o rei a fazer uma lei. Durante trinta dias, ninguém podia orar a nenhum deus, só ao rei! Quem desobedecesse ia para a cova dos leões.","Daniel ficou sabendo da lei. O que será que ele vai fazer?","Daniel era um jovem que amava a Deus. Ele morava na Babilônia e trabalhava no palácio do rei Dario. Daniel fazia tudo com capricho e honestidade.","Passe com o Daniel pelos pergaminhos para ele pegar todos, e depois leve tudo até o rei!","Agora leve todos os pergaminhos até o rei!","Lá longe fica Jerusalém. Leve o Daniel até a janela e toque nele para ele orar.","Daniel orou de manhã...","... orou de tarde...","... e orou de noite, como sempre fazia.","Os chefes invejosos espiaram e viram Daniel orando. Correram contar ao rei! O rei ficou muito triste, porque gostava do Daniel, mas a lei não podia ser mudada.","Os soldados levaram o Daniel para a cova dos leões. Mas Deus estava com ele!","Quando Daniel soube da lei, foi para casa. Mas ele não deixou de orar! Três vezes por dia, ele abria a janela virada para Jerusalém e orava a Deus.","Toque na janela para abrir.","Deus ouviu a oração do Daniel e mandou um anjo!","Arraste o anjo até cada leão para fechar a boca dele.","Os leões ficaram mansinhos como gatinhos! Daniel passou a noite inteira com eles, em paz, e nada de mal aconteceu.","Toque nos leões para fazer carinho!","Os soldados colocaram o Daniel na cova cheia de leões e taparam a entrada com uma pedra enorme. Os leões rugiam! Mas Daniel não teve medo: ele confiou em Deus.","Toque no Daniel para ele orar.","Toque na corda para puxar o Daniel para fora da cova!","Daniel saiu da cova sem nenhum arranhão, porque confiou em Deus! O rei ficou muito, muito feliz.","Deus protegeu o Daniel a noite inteira!","Bem cedinho, o rei Dario correu até a cova dos leões. Ele não tinha dormido nada de tanta preocupação!","Arraste a pedra para longe da entrada da cova!","Então o rei Dario escreveu para todo o reino: respeitem o Deus de Daniel, porque ele é o Deus vivo, que salva e faz maravilhas!","Deus cuida de quem confia nele.","A notícia correu pela cidade inteira: os leões não fizeram nada com o Daniel!","Leve o Daniel até as pessoas para ele contar o que Deus fez."] },
  daniel: { voz:"Puck", estilo: "Você é o Daniel num desenho animado infantil, em português do Brasil. Um jovem de fé, voz simpática, calma e confiante; carinhoso com os leões, alegre quando conta o que Deus fez. Falando com crianças pequenas. Cada fala é curta: interprete cada uma com a emoção dela.",
    falas: ["Mais um pergaminho!","Peguei todos!","Aqui estão, meu rei!","Eu sou o Daniel!","Eu amo a Deus!","Eu oro todos os dias!","Eu levo!","Vou até a janela!","Senhor, eu confio em ti!","Senhor, cuida de mim!","Ajuda-me a ser fiel!","Leãozinho bonzinho!","Que gatinho grande!","Graças a Deus!","Deus está aqui!","Estou aqui, rei!","Deus mandou um anjo e fechou a boca dos leões!","Deus fechou a boca dos leões!","Deus mandou um anjo!","Deus cuida de nós!","Confie em Deus!"] },
  rei: { voz:"Alnilam", estilo: "Você é o rei Dario num desenho animado infantil, em português do Brasil. Um rei bondoso, voz de homem maduro, firme e calorosa; muito preocupado com o Daniel e depois muito feliz. Falando com crianças pequenas.",
    falas: ["Eu sou o rei Dario!","Daniel é meu melhor ajudante!","Que bom trabalho!","Obrigado, Daniel!","Muito bem!","Excelente trabalho!","Você vai cuidar do meu reino!","Daniel! Você está aí?","Daniel! Seu Deus salvou você!","Daniel! O seu Deus salvou você?","Todos devem respeitar o Deus de Daniel!"] },
  oficiais: { voz:"Fenrir", estilo: "Você é um chefe invejoso da corte num desenho animado infantil, em português do Brasil. Vilão bobo e engraçado, resmungão e fofoqueiro, nada assustador para crianças pequenas.",
    falas: ["Hmpf!","Esse Daniel...","Grrr!","Peguei! Ele está orando!","Vamos contar ao rei!"] },
  povodaniel: { voz:"Aoede", estilo: "Você é uma pessoa do povo num desenho animado infantil, em português do Brasil. Voz alegre e maravilhada, comemorando o que Deus fez. Falando com crianças pequenas.",
    falas: ["Que Deus maravilhoso!","O Deus de Daniel é o Deus vivo!","Eu também vou confiar!","Deus é bom!","Perdão, Deus!","Vou mudar!","Obrigado, Jonas!"] }, // 5-7: povo de Nínive (13/12/2026)
  moisesnarra: { voz:"Sulafat", estilo: "Você é o narrador de um filme de animação infantil bíblico, em português do Brasil. Voz calorosa, viva e emocionante, como quem conta a melhor história do mundo para crianças pequenas: encantamento nas partes bonitas, um pouquinho de suspense quando o exército chega, maravilha quando o mar se abre, alegria e vibração no final feliz, carinho nas instruções. Nada robótico, nada monótono.",
    falas: ["E assim o povo de Deus saiu do Egito, livre! Eram muitas e muitas famílias, com seus animais e tudo o que tinham.","Para onde o povo vai agora? Deus vai mostrar o caminho!","O povo de Deus vivia no Egito e era escravo do faraó. Deus escolheu Moisés para levar o povo embora, e mandou ele dizer ao faraó: Deixe o meu povo ir!","Depois de muitas pragas, o faraó finalmente deixou o povo sair.","Passe com o Moisés perto das famílias para elas irem atrás dele, e leve todos para fora do Egito!","E quando chegou a noite, a nuvem virou uma coluna de fogo, para iluminar o caminho!","Deus nunca deixou o povo sozinho: de dia, ia na frente numa coluna de nuvem; de noite, numa coluna de fogo.","Deus levou o povo até a beira do Mar Vermelho.","O povo andou pelo deserto. E Deus ia na frente deles, mostrando o caminho, numa coluna de nuvem!","Leve o Moisés e o povo atrás da nuvem!","Deus mandou um vento muito forte a noite inteira, e o mar se abriu em dois! A água ficou em pé, como uma parede, e no meio apareceu um caminho seco!","Agora é atravessar!","O povo chegou na beira do Mar Vermelho. Mas o faraó mudou de ideia e mandou os carros do exército atrás deles!","A coluna de nuvem foi para trás do povo e ficou entre eles e o exército, para proteger o povo de Deus.","Deus disse: Moisés, levante o seu cajado sobre o mar! Leve o Moisés até a beira e toque nele 3 vezes.","Todo o povo atravessou o mar pisando no chão seco, sem molhar os pés! Ninguém ficou para trás.","Chegaram do outro lado!","O povo entrou no meio do mar, pelo caminho seco. De um lado e do outro, a água ficava de pé, como um muro!","Leve o Moisés e o povo até o outro lado do mar. Toque nos peixinhos na água!","O mar voltou para o seu lugar, e o exército do faraó nunca mais pôde correr atrás do povo de Deus. Deus salvou o seu povo!","Miriã, a irmã de Moisés, pegou o tamborim, e todo o povo cantou e dançou de alegria!","Toque nas pessoas para elas dançarem com a Miriã!","Deus abriu um caminho no meio do mar! Quando a gente tem medo, podemos confiar: Deus luta por nós.","Deus abre caminho onde não tem caminho.","Quando o último do povo chegou do outro lado, os soldados do faraó entraram no caminho do mar, atrás deles.","Deus disse: Moisés, estenda o cajado de novo sobre o mar! Toque no Moisés."] },
  moises: { voz:"Gacrux", estilo: "Você é Moisés num desenho animado infantil, em português do Brasil. Um senhor idoso, bondoso e corajoso, voz de avô firme e calorosa, cheio de fé em Deus. Falando com crianças pequenas.",
    falas: ["Eu sou o Moisés!","Deus vai nos ajudar!","Venham todos comigo!","Vamos sair do Egito!","Deus vai na frente!","Todos juntos!","Já está ficando de noite!","Obrigado, meu Deus!","Vou até a beira do mar!","Senhor, abre o caminho!","Não tenham medo! Deus vai lutar por nós!","Olha o peixinho!","Oi, peixinho!","Que lindo!","O Senhor lutou por nós!"] },
  farao: { voz:"Algenib", estilo: "Você é o faraó do Egito num desenho animado infantil, em português do Brasil. Um rei mandão, emburrado e engraçado, resmungando de braços cruzados; nada assustador para crianças pequenas.",
    falas: ["Hunf! Eu mando aqui!","Vão logo!","Eu sou o faraó!","Está bem! Vão embora daqui!"] },
  miria: { voz:"Laomedeia", estilo: "Você é Miriã, irmã de Moisés, num desenho animado infantil, em português do Brasil. Moça muito alegre, cantando e tocando tamborim, comemorando o que Deus fez. Falando com crianças pequenas.",
    falas: ["Cantem ao Senhor, porque ele é maravilhoso!"] },
  povomoises: { voz:"Achird", estilo: "Você é uma pessoa do povo de Israel num desenho animado infantil, em português do Brasil. Voz alegre e maravilhada (e um pouquinho assustada quando o exército chega, sem exagero). Falando com crianças pequenas.",
    falas: ["Para onde vamos?","Deus está com a gente!","Estamos livres!","O mar se abriu!","Socorro! O exército vem aí!","Deus é forte!","Aleluia!","Obrigada, Senhor Deus!","Deus nos salvou!"] },
  jesusnarra: { voz:"Sulafat", estilo: "Você é o narrador de um filme de animação infantil bíblico, em português do Brasil. Voz calorosa, viva e emocionante, como quem conta a melhor história do mundo para crianças pequenas: ternura e encantamento no nascimento de Jesus, maravilha quando os anjos aparecem, alegria no final, carinho nas instruções. Nada robótico, nada monótono.",
    falas: ["Depois de muitos dias de viagem, José e Maria chegaram em Belém. Já estava ficando de noite, e eles precisavam de um lugar para dormir.","Vamos procurar um lugar para ficar!","Maria ia ter um bebê muito especial: o filho de Deus! Mas o rei mandou todo mundo ir para a sua cidade, e José e Maria tiveram que viajar até Belém.","Leve o José e o burrinho com a Maria até Belém. Toque nas pedras do caminho para tirar!","Não tinha lugar para eles na hospedaria. Mas um homem bondoso ofereceu o seu estábulo, o lugar onde ficavam os animais.","Vamos para o estábulo!","Belém estava cheia de gente! José foi de casa em casa procurando um lugar para a Maria descansar.","Leve o José até as portas e toque nelas para bater!","Tudo pronto! E naquela noite tão especial, no meio dos animais, nasceu o bebê Jesus!","Maria enrolou o bebê em panos e o deitou na manjedoura. José e Maria deram a ele o nome de Jesus, como o anjo tinha dito.","Jesus nasceu! O filho de Deus veio morar com a gente.","O estábulo era simples, com cheiro de feno. Mas era ali que o bebê de Deus ia nascer! José preparou tudo com muito carinho.","Arraste a palha até a manjedoura, toque na lamparina para acender e chame o boi e as ovelhas!","Um anjo do Senhor apareceu, e a glória de Deus brilhou em volta deles. O anjo disse: Não tenham medo! Hoje nasceu o Salvador, o Cristo, o Senhor! Vocês vão achar o bebê enrolado em panos, deitado numa manjedoura.","E de repente apareceram muitos anjos, cantando: Glória a Deus nas alturas, e paz na terra!","Toque na estrela para ela mostrar o caminho, e os pastores vão atrás!","Os pastores foram depressa e acharam Maria, José e o bebê deitado na manjedoura, do jeitinho que o anjo falou! E voltaram louvando a Deus por tudo o que viram.","Os pastores contaram para todo mundo a boa notícia!","Naquela mesma noite, perto de Belém, uns pastores estavam no campo, cuidando das suas ovelhas.","Toque no céu!","Os magos se ajoelharam e adoraram o menino Jesus. Depois abriram os seus tesouros e deram presentes para ele.","Arraste o ouro, o incenso e a mirra até o menino Jesus!","Os magos trouxeram presentes, mas o maior presente de todos é o próprio Jesus! Deus mandou o seu filho porque ama muito a gente.","Jesus é o maior presente de Deus para nós.","Lá do Oriente, uns homens sábios, os magos, viram uma estrela diferente no céu e foram atrás dela para achar o rei que tinha nascido.","A estrela foi na frente deles e parou bem em cima de onde estava o menino Jesus, com Maria, sua mãe.","Toque nos magos para eles entrarem e verem o menino Jesus!","Tudo pronto! Maria desceu do burrinho com muito cuidado.","Ela estava muito cansada, e deitou no feno macio para descansar.","E naquela noite tão especial, no meio dos animais, nasceu o bebê Jesus!","Alguém bateu na porta! Toque na porta para o José abrir.","Arraste o presente até o menino Jesus!","Os animais chegaram bem pertinho, para fazer companhia."] },
  jose: { voz:"Charon", estilo: "Você é José, o pai de Jesus, num desenho animado infantil, em português do Brasil. Um homem jovem, carpinteiro, voz gentil, calma e protetora, cheio de carinho pela Maria e de fé em Deus. Falando com crianças pequenas. Cada fala é curta: interprete cada uma com a emoção dela.",
    falas: ["Eu sou o José!","Vamos para Belém!","Deus cuida de nós!","Sai, pedrinha!","Caminho livre!","Pronto, Maria!","Vou até lá!","Vou bater nessa porta!","Toc, toc, toc!","Vamos tentar outra casa!","Mais uma porta...","Muito obrigado!","Uma caminha macia!","Agora tem luz!","Vem, boizinho!","Vem, ovelhinha!","Todos juntos!","Obrigado, meu Deus!","Arraste a palha até a manjedoura!","Arraste o presente até o menino Jesus!","Glória a Deus!","Entrem, por favor!","Sejam bem-vindos!","Pode entrar!","Bateram de novo! Vou abrir!"] },
  maria: { voz:"Kore", estilo: "Você é Maria, a mãe de Jesus, num desenho animado infantil, em português do Brasil. Moça jovem, voz doce, suave e sorridente, cheia de carinho pelo bebê. Falando com crianças pequenas.",
    falas: ["Eu sou a Maria!","Deus é bom!","Obrigada, José!","Chegamos em Belém!","Nosso bebê!","Este é Jesus!","Ele é o filho de Deus!","Shhh, ele está dormindo!"] },
  povojesus: { voz:"Iapetus", estilo: "Você é uma pessoa de Belém (dono de casa, pastor ou um dos magos) num desenho animado infantil, em português do Brasil. Voz simpática e expressiva: um pouco apressada quando não tem lugar, maravilhada com os anjos e com o bebê Jesus. Falando com crianças pequenas.",
    falas: ["Não tem lugar! Está tudo cheio!","Aqui também não tem lugar!","Quarto não tem... mas tem o meu estábulo! Lá é quentinho.","Eu cuido das ovelhas!","Que noite bonita!","Vamos ver o bebê!","Que alegria!","Vamos depressa!","Que luz é essa?","Vamos a Belém ver o bebê!","É ele! O bebê na manjedoura!","Viemos de longe!","Seguimos a estrela!","Viemos adorar o rei!","Que menino lindo!","Ouro para o rei!","Incenso para adorar a Deus!","Mirra, um perfume especial!","Sinto muito, aqui também não tem lugar."] },
  moradora: { voz:"Aoede", estilo: "Você é uma moradora de Belém num desenho animado infantil, em português do Brasil. Moça gentil, com pena de não ter lugar, voz suave e um pouco triste. Falando com crianças pequenas.",
    falas: ["Desculpe... não tem lugar! Está tudo cheio!"] },
  minha: { voz:"Sulafat", estilo: "Você é o narrador de um jogo infantil em português do Brasil, onde a criança cria o seu próprio mundo e a sua família. Voz calorosa, alegre e carinhosa, convidando a criança a brincar; instruções claras e animadas. Nada robótico, nada monótono.",
    falas: ["Este é o meu mundo! Escolha um lugar para brincar.","Vamos criar um personagem! Escolha quem é, e monte do seu jeito.","Pronto! Os móveis ficaram no lugar.","Modo móveis: arraste e arrume a casa do seu jeito!","Toque em criar personagem para fazer a sua família!"] }, // modo Minha História (13/12/2026)
  saul: {
    voz: 'Orus',
    estilo: 'Você é o rei Saul num desenho animado infantil, em português do Brasil. Voz de rei adulto, firme e generosa, um pouco preocupada.',
    falas: ['Use a minha armadura!'],
  },
  // VOZ CERTA PARA CADA PESSOA DO POVO (14/12/2026, usuário: "o senhor tem voz de mulher"): povo1 homem, povo2 mulher (fica no povodaniel/Aoede),
  // povo3 menino, povo4 senhor de bengala. Ficam no FIM do elenco: o mesmo texto gravado antes no povodaniel passa a tocar com esta voz.
  povohomem: { voz: 'Orus', estilo: 'Você é um homem adulto do povo, de barba, num desenho animado infantil, em português do Brasil. Voz masculina grave e calorosa, maravilhado com o que Deus fez. Falando com crianças pequenas.',
    falas: ['O Deus de Daniel é o Deus vivo!', 'Perdão, Deus!'] },
  povomenino: { voz: 'Leda', estilo: 'Você é um menino de uns 8 anos num desenho animado infantil, em português do Brasil. Voz de criança, leve e aguda, animada e cheia de alegria.',
    falas: ['Eu também vou confiar!', 'Obrigado, Jonas!'] },
  povoidoso: { voz: 'Gacrux', estilo: 'Você é um senhor bem idoso, de barba branca e bengala, num desenho animado infantil, em português do Brasil. Voz de vovô, masculina, grave, devagar e carinhosa, um pouco trêmula de emoção.',
    falas: ['Deus é muito bom!', 'Perdão, Senhor!'] },
};

// NASCIMENTO 14/12/2026: hospedaria (não casa), dono da estalagem idoso, pastores entram no MESMO estábulo (cena O presépio)
Object.assign(ELENCO, {
  jesusnarra2: { voz: 'Sulafat', estilo: ELENCO.jesusnarra.estilo, falas: ['Depois de muitos dias de viagem, José e Maria chegaram em Belém. Já estava ficando de noite, e eles precisavam de uma hospedaria para dormir.', 'Vamos procurar uma hospedaria!', 'Belém estava cheia de gente! José foi de hospedaria em hospedaria procurando um quarto para a Maria descansar.', 'Leve o José até as hospedarias e toque nas portas para bater!', 'A estrela parou bem em cima de um estábulo, em Belém. Os pastores foram depressa até lá!', 'Vamos entrar no estábulo!', 'No estábulo, Maria e José cuidavam do bebê Jesus, deitado na manjedoura. Então alguém chegou na porta...', 'Os pastores acharam Maria, José e o bebê deitado na manjedoura, do jeitinho que o anjo falou! E voltaram louvando a Deus por tudo o que viram.', 'Toque no bebê Jesus na manjedoura!'] },
  jose2: { voz: 'Charon', estilo: ELENCO.jose.estilo, falas: ['Boa noite! Tem um quarto para nós?', 'Vou bater nessa hospedaria!', 'Vamos tentar outra hospedaria!', 'Mais uma hospedaria...', 'Quem será?', 'Entrem! Venham ver o bebê Jesus!'] },
  moradora2: { voz: 'Aoede', estilo: ELENCO.moradora.estilo, falas: ['Desculpe... a hospedaria está cheia!'] },
  povojesus2: { voz: 'Iapetus', estilo: ELENCO.povojesus.estilo, falas: ['Sinto muito, aqui também não tem quarto.', 'A estrela parou em cima daquele estábulo!', 'Um anjo nos contou que o Salvador nasceu!', 'Um anjo nos contou!', 'Que bebê lindo!', 'É o Salvador!'] },
  estalajadeiro: { voz: 'Gacrux', estilo: 'Você é um senhor idoso e bondoso, dono de uma estalagem em Belém, num desenho animado infantil, em português do Brasil. Voz de vovô, masculina, grave, calma e acolhedora. Falando com crianças pequenas.', falas: ['Quarto não tem... mas tem o meu estábulo! Lá é quentinho.'] },
  pastoridoso: { voz: 'Gacrux', estilo: 'Você é um pastor bem idoso, de barba branca, num desenho animado infantil, em português do Brasil. Voz de vovô, masculina e grave, cheia de alegria e emoção com o bebê Jesus. Falando com crianças pequenas.', falas: ['Glória a Deus! O Salvador nasceu!', 'Eu vi os anjos!'] },
});

// NAZARÉ 22/12/2026: 3 cenas novas antes da viagem (anjo e Maria, sonho do José, censo)
Object.assign(ELENCO, {
  jesusnarra3: { voz: 'Sulafat', estilo: ELENCO.jesusnarra.estilo, falas: ["De repente, uma luz brilhante encheu a casa! Toque na luz.","Era o anjo Gabriel, enviado por Deus! Ele disse: Alegre-se, Maria! O Senhor está com você!","Maria levou um susto. Mas o anjo falou com carinho: Não tenha medo, Maria! Deus se agradou de você.","Você vai ficar grávida e vai ter um menino, e vai dar a ele o nome de Jesus. Ele será chamado Filho de Deus, e o seu reino nunca vai acabar!","Maria perguntou como isso ia acontecer. Toque no anjo para ouvir a resposta!","O anjo respondeu: O Espírito Santo virá sobre você, e o poder de Deus vai cobrir você. Por isso o bebê será chamado Filho de Deus.","Até a sua parente Isabel, que já é velhinha, está esperando um bebê! Porque para Deus nada é impossível.","Toque na Maria para ela responder ao anjo.","Maria confiou em Deus e disse: Eu sou serva do Senhor. Que aconteça comigo como você falou!","E o anjo foi embora. Maria ia ser a mãe de Jesus!","Tudo começou numa cidadezinha chamada Nazaré. Lá morava a Maria, uma moça que amava a Deus. Ela ia se casar com o José, um carpinteiro da família do rei Davi.","Ajude a Maria a arrumar a casa! Arraste o cesto de pão, o cobertor e a água até ela.","José era carpinteiro e ia se casar com a Maria. Um dia, ele soube que ela ia ter um bebê. José não entendeu como isso tinha acontecido, e ficou muito triste.","Mas José era um homem bom, e não queria que ninguém falasse mal da Maria. Ele pensou em desistir do casamento em segredo.","Já ficou tarde. Toque na lamparina para o José ir dormir.","José dormiu. Toque nele para ver o que ele está sonhando!","Um anjo do Senhor disse: José, filho de Davi, não tenha medo de receber a Maria como sua esposa! O bebê que ela espera vem do Espírito Santo.","Ela vai ter um menino, e você vai dar a ele o nome de Jesus, porque ele vai salvar o seu povo dos pecados.","Deus já tinha prometido isso muito tempo antes, pelo profeta: o menino será chamado Emanuel, que quer dizer Deus conosco!","Um anjo apareceu no sonho do José! Toque nas estrelas para ouvir o recado de Deus.","Já amanheceu! Toque no José para ele acordar.","Leve o José até a Maria!","José fez tudo como o anjo mandou: recebeu a Maria como sua esposa. E os dois ficaram esperando o bebê Jesus.","José obedeceu a Deus!","O tempo passou. Um dia, chegou em Nazaré um mensageiro com uma ordem de César Augusto, o imperador de Roma.","Toque no mensageiro para ouvir a notícia!","O imperador queria contar todas as pessoas do seu reino. Era o censo! Cada um tinha que ir até a cidade da sua família para escrever o nome numa lista.","José era da família do rei Davi, e a cidade de Davi era Belém. Por isso ele precisava ir até lá com a Maria, que estava quase ganhando o bebê.","E Deus cuidava de tudo! Muitos anos antes, o profeta Miqueias já tinha escrito que o Salvador ia nascer em Belém.","Vamos arrumar a viagem! Arraste o pão, a água, o cobertor e as roupinhas do bebê até o burrinho.","Leve o José e a Maria pela estrada, até a saída de Nazaré!","E assim José e Maria saíram de Nazaré e começaram a longa viagem até Belém."] },
  jose3: { voz: 'Charon', estilo: ELENCO.jose.estilo, falas: ["Agora eu entendi!","Maria, Deus falou comigo! Vou cuidar de vocês.","Então temos que ir para Belém!","Pão para a viagem!","Água para o caminho!","Um cobertor quentinho!","As roupinhas do bebê!","Arraste até o burrinho!"] },
  maria3: { voz: 'Kore', estilo: ELENCO.maria.estilo, falas: ["Obrigada!","Que cheirinho bom!","Tudo arrumado!","Mas como isso vai acontecer?","Eu sou serva do Senhor!","Traga aqui para mim!"] },
  povojesus3: { voz: 'Iapetus', estilo: ELENCO.povojesus.estilo, falas: ["Atenção, povo de Nazaré!"] },
  // Jonas dentro do barco (22/12/2026): cenas novas do porão e do arremesso
  jonasnarra2: { voz: 'Sulafat', estilo: ELENCO.jonasnarra.estilo, falas: ["O barco ficou mais leve, mas a tempestade não parava!","Lá embaixo, dentro do barco, Jonas dormia um sono pesado. Ele nem ouvia a tempestade!","Toque no Jonas para acordar ele!","Jonas contou a verdade. Ele queria salvar todos no barco.","Jonas subiu com o capitão. Os marinheiros pediram perdão a Deus e jogaram Jonas no mar."] },
  jonas2: { voz: 'Achird', estilo: ELENCO.jonas.estilo, falas: ["Eu fugi de Deus.","Joguem-me no mar, e vocês ficarão a salvo!"] },
  capitao: { voz: 'Gacrux', estilo: 'Você é o capitão de um navio antigo num desenho animado infantil, em português do Brasil. Senhor de bigode grisalho, voz grave, bondosa e aflita no meio da tempestade, sem gritar. Falando com crianças pequenas.', falas: ["Vou falar com o Jonas, que está dormindo!","Jonas, acorda! Como você consegue dormir?","Levante e clame ao seu Deus! O barco está afundando!"] },
  marujo: { voz: 'Orus', estilo: 'Você é um marinheiro ruivo e alegre num desenho animado infantil, em português do Brasil. Voz grave, animada e simpática. Falando com crianças pequenas.', falas: ["Vamos zarpar!"] },
  // Pastores sem estrela e o imperador (23/12/2026)
  jesusnarra4: { voz: 'Sulafat', estilo: ELENCO.jesusnarra.estilo, falas: ["Leve os pastores até o bebê Jesus! Toque no chão para eles andarem.","Os pastores foram depressa e chegaram ao estábulo!","Maria ia ter um bebê muito especial: o filho de Deus! Mas o imperador mandou todo mundo ir para a sua cidade, e José e Maria tiveram que viajar até Belém."] },
});

const dorme = ms => new Promise(r => setTimeout(r, ms));
let modelo = 0, TAXA = '24000';
async function falar(estilo, voz, texto) {
  for (let tent = 0; tent < 5; tent++) {
    const m = MODELOS[modelo];
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${m}:generateContent`, {
      method: 'POST', headers: { 'x-goog-api-key': KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: `## Style:\n${estilo}\n\n## Transcript:\n${texto}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voz } } } } }),
    });
    if ((r.status === 404 || r.status === 400) && modelo < MODELOS.length - 1) { console.log(`modelo ${m} indisponível (${r.status}), trocando`); modelo++; continue; }
    if (r.status === 429) { const t = await r.text(); if (/per ?day|PerDay|daily/i.test(t)) throw new Error('cota do dia acabou: ' + t.slice(0, 200)); console.log('limite por minuto, esperando 65s'); await dorme(65000); continue; }
    if (!r.ok) { console.log(`erro ${r.status}: ${(await r.text()).slice(0, 200)}`); await dorme(5000); continue; }
    const j = await r.json(), inl = j.candidates?.[0]?.content?.parts?.find(p => p.inlineData)?.inlineData;
    if (inl?.data) { const mm = /rate=(\d+)/.exec(inl.mimeType || ''); TAXA = mm ? mm[1] : '24000'; let b = Buffer.from(inl.data, 'base64'); if (b.slice(0, 4).toString() === 'RIFF') b = b.slice(44); return b; }
    console.log('resposta sem áudio, de novo'); await dorme(3000);
  }
  throw new Error('não consegui gerar');
}
const TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse';
function silencios(wav) {
  const txt = String(spawnSync(FF, ['-hide_banner', '-i', wav, '-af', 'silencedetect=noise=-40dB:d=0.45', '-f', 'null', '-']).stderr || ''); const res = []; let ini = null;
  for (const l of txt.split('\n')) { const a = l.match(/silence_start: ([\d.]+)/); if (a) ini = +a[1]; const b = l.match(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/); if (b && ini !== null) { res.push({ ini, d: +b[2] }); ini = null; } }
  return res;
}
// corta escolhendo, entre as pausas, as que ficam mais perto de onde cada fala "deveria" terminar
// (proporcional ao número de letras) — o narrador também faz pausas no meio das frases
function separar(pcm, destinos, textos, nome) {
  const p = path.join(TMP, 'brincar_voz.pcm'), w = path.join(TMP, `brincar_${nome}.wav`); fs.writeFileSync(p, pcm);
  execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', TAXA, '-ac', '1', '-i', p, w]);
  const r = silencios(w), precisa = destinos.length - 1;
  if (r.length < precisa) { console.log(`  achei ${r.length} pausas, precisava de ${precisa}`); return false; }
  const total = +execFileSync(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]).toString().trim();
  const peso = textos.map(t => t.length + 12), soma = peso.reduce((a, b) => a + b, 0);
  const alvo = []; let acc = 0; for (let i = 0; i < precisa; i++) { acc += peso[i]; alvo.push(total * acc / soma); }
  const cand = r.map(x => ({ t: x.ini + x.d / 2, d: x.d }));
  // programação dinâmica: escolhe 'precisa' pausas em ordem minimizando distância ao alvo (pausas longas ganham bônus)
  const n = cand.length, INF = 1e9, best = Array.from({ length: precisa + 1 }, () => new Array(n + 1).fill(INF)), from = Array.from({ length: precisa + 1 }, () => new Array(n + 1).fill(-1));
  for (let j = 0; j <= n; j++) best[0][j] = 0;
  for (let i = 1; i <= precisa; i++) for (let j = i; j <= n; j++) {
    const c = cand[j - 1], custo = Math.abs(c.t - alvo[i - 1]) - Math.min(c.d, 2.5) * 1.2;
    const usar = best[i - 1][j - 1] + custo, pular = best[i][j - 1];
    if (usar < pular) { best[i][j] = usar; from[i][j] = 1; } else { best[i][j] = pular; from[i][j] = 0; }
  }
  const cortes = []; for (let i = precisa, j = n; i > 0; j--) { if (from[i][j] === 1) { cortes.unshift(cand[j - 1].t); i--; } }
  const pts = [0, ...cortes, total];
  destinos.forEach((d, i) => execFileSync(FF, ['-y', '-loglevel', 'error', '-i', w, '-ss', String(pts[i]), '-to', String(pts[i + 1]), '-af', TRIM, '-codec:a', 'libmp3lame', '-b:a', '64k', d]));
  return true;
}

// LOTE=n: grava só as falas que FALTAM, n por pedido (rende n vezes mais com a mesma cota), cortando só nas pausas LONGAS
// (a voz é instruída a dar ~3s entre falas). Confere cada pedaço: duração proporcional ao texto; se não bater, descarta o lote
// inteiro (fica para o próximo dia) — nunca salva voz trocada.
function separarLongas(pcm, destinos, textos) {
  const p = path.join(TMP, 'brincar_lote.pcm'), w = path.join(TMP, 'brincar_lote.wav'); fs.writeFileSync(p, pcm);
  execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', TAXA, '-ac', '1', '-i', p, w]);
  const precisa = destinos.length - 1, r = silencios(w).filter(x => x.d >= .5).sort((a, b) => b.d - a.d); // 16/12: era .9 (descartava muito lote bom); o teste de tamanho abaixo barra corte errado
  if (r.length < precisa) { console.log(`  só ${r.length} pausas longas, precisava de ${precisa}`); return false; }
  const total = +execFileSync(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w]).toString().trim();
  const pz = r.slice(0, precisa).sort((a, b) => a.ini - b.ini); // corta na BORDA das pausas (com folguinha), não no meio
  const ini = [0, ...pz.map(x => Math.max(0, x.ini + x.d - .12))], fim = [...pz.map(x => x.ini + .18), total];
  const taxa = textos.map((t, i) => (fim[i] - ini[i]) / (t.length + 12)), med = taxa.slice().sort((a, b) => a - b)[Math.floor(taxa.length / 2)];
  if (taxa.some(x => x < med * .45 || x > med * 2.2)) { console.log('  cortes não batem com o tamanho das falas: ' + taxa.map(x => x.toFixed(3)).join(' ')); return false; }
  destinos.forEach((d, i) => execFileSync(FF, ['-y', '-loglevel', 'error', '-i', w, '-ss', String(ini[i]), '-to', String(fim[i]), '-af', TRIM, '-codec:a', 'libmp3lame', '-b:a', '64k', d]));
  return true;
}

// fala gravada SOZINHA: se durar muito mais que o texto, a voz leu junto o pedido ("você é uma voz narrativa...") → apaga
function confereUma(a, t) {
  const d = +execFileSync(FP, ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a]).toString().trim();
  if (d <= 3 + t.length * .12) return true;
  fs.unlinkSync(a); console.log(`  ✗ ${path.basename(a)} durou ${d.toFixed(1)}s p/ ${t.length} letras — veio texto a mais, descartado`); return false;
}
fs.mkdirSync(OUT, { recursive: true });
const SO = process.argv.slice(2);
const mapa = {};
let semCota = false; // cota do dia acabou: para de pedir, mas SEMPRE regrava o falas.json no fim (senão o que já gravou não toca no jogo)
for (let [quem, e] of Object.entries(ELENCO)) {
  const itens = e.falas.map((t, i) => [path.join(OUT, `${quem}_${i + 1}.mp3`), FALA(t), t]).filter(x => x[1]); e = { ...e, estilo: ESTILO(e.estilo) };
  const falta = itens.filter(([a]) => !fs.existsSync(a));
  const LOTE = +process.env.LOTE || 0;
  if (semCota) { } else if ((!SO.length || SO.includes(quem)) && falta.length && LOTE > 1) {
    // LOTE ADAPTATIVO (16/12/2026, usuário: 'render o máximo possível por dia'): lote que não confere NÃO é jogado fora para o dia
    // seguinte: é dividido ao meio e tentado de novo (6 → 3+3 → 1 por pedido). Cada pedido gasta cota, então só 1 tentativa por tamanho
    // (a 2ª tentativa só vale para 1 fala, que não tem corte).
    const fila = []; for (let k = 0; k < falta.length; k += LOTE) fila.push(falta.slice(k, k + LOTE));
    while (fila.length && !semCota) {
      const pedaco = fila.shift(), dests = pedaco.map(([a]) => a), textos = pedaco.map(([, t]) => t);
      let ok = false;
      for (let tent = 0; tent < (pedaco.length === 1 ? 2 : 1) && !ok; tent++) {
        let pcm; try { pcm = await falar(e.estilo + (pedaco.length > 1 ? ' Leia cada fala abaixo separadamente. Entre uma fala e a próxima, faça uma pausa LONGA de uns três segundos em silêncio total; dentro da mesma fala, só pausas curtas.' : ''), e.voz, textos.join('\n\n')); }
        catch (err) { if (/cota do dia/.test(err.message)) { console.log('⏸ cota do dia acabou — o resto fica para amanhã'); semCota = true; break; } throw err; }
        if (pedaco.length === 1) { const p = path.join(TMP, 'brincar_uma.pcm'), w = path.join(TMP, 'brincar_uma.wav'); fs.writeFileSync(p, pcm); execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', TAXA, '-ac', '1', '-i', p, w]); execFileSync(FF, ['-y', '-loglevel', 'error', '-i', w, '-af', TRIM, '-codec:a', 'libmp3lame', '-b:a', '64k', dests[0]]); ok = confereUma(dests[0], textos[0]); }
        else ok = separarLongas(pcm, dests, textos);
        if (!ok) await dorme(6000);
      }
      if (ok) pedaco.forEach(([a, t]) => console.log('✓', path.basename(a), t)); else if (!semCota && pedaco.length > 1) { const m = Math.ceil(pedaco.length / 2); fila.unshift(pedaco.slice(0, m), pedaco.slice(m)); console.log(`↘ ${quem}: lote de ${pedaco.length} não conferiu, dividido em ${m}+${pedaco.length - m}`); } else if (!semCota) console.log(`✗ ${quem}: ${path.basename(dests[0])} descartado (fica para depois)`);
      await dorme(4000);
    }
  } else if ((!SO.length || SO.includes(quem)) && falta.length && (process.env.UMA || (falta.length <= 4 && falta.length < itens.length))) { // poucas novas: uma por pedido, sem cortar
    for (const [a, t] of falta) {
      const p = path.join(TMP, 'brincar_uma.pcm'), w = path.join(TMP, 'brincar_uma.wav');
      let pcm; try { pcm = await falar(e.estilo, e.voz, t); } catch (err) { if (/cota do dia/.test(err.message)) { console.log('⏸ cota do dia acabou — o resto fica para amanhã'); semCota = true; break; } throw err; }
      fs.writeFileSync(p, pcm);
      execFileSync(FF, ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', TAXA, '-ac', '1', '-i', p, w]);
      execFileSync(FF, ['-y', '-loglevel', 'error', '-i', w, '-af', TRIM, '-codec:a', 'libmp3lame', '-b:a', '64k', a]); if (confereUma(a, t)) console.log('✓', path.basename(a), t); await dorme(4000);
    }
  } else if ((!SO.length || SO.includes(quem)) && falta.length) {
    const texto = itens.map(([, t]) => t).join('\n\n');
    let ok = false;
    for (let t = 0; t < 2 && !ok; t++) {
      ok = separar(await falar(e.estilo + ' Entre uma fala e a próxima, faça uma pausa longa de uns três segundos em silêncio; dentro da mesma fala, pausas curtas.', e.voz, texto), itens.map(([a]) => a), itens.map(([, t]) => t), quem);
      if (!ok) await dorme(8000);
    }
    console.log(ok ? `✓ ${quem}: ${itens.length} falas` : `✗ ${quem}: não consegui separar`);
    await dorme(8000);
  }
  for (const [a, , k] of itens) if (fs.existsSync(a)) mapa[k] = path.basename(a);
}
// tira o estalo/ruído que o Gemini deixa no fim das falas — só nas gravadas AGORA (rodar 2x poderia comer a última sílaba)
for (const a of fs.readdirSync(OUT).filter(x => x.endsWith('.mp3'))) { const p = path.join(OUT, a); if (fs.statSync(p).mtimeMs < INICIO) continue; if (cortaRuido(p)) console.log('  chiado do fim cortado:', a); if (limpaRabo(p)) console.log('  estalo do fim cortado:', a); }
fs.writeFileSync(path.join(OUT, 'falas.json'), JSON.stringify(mapa, null, 1));
console.log(`falas.json: ${Object.keys(mapa).length} falas com voz`);
const faltam = Object.entries(ELENCO).reduce((n, [q, e]) => n + e.falas.filter((t, i) => FALA(t) && !fs.existsSync(path.join(OUT, `${q}_${i + 1}.mp3`))).length, 0);
console.log(`faltam gravar: ${faltam} falas`);
