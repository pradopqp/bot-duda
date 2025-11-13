// LINHA 1: Força o código a ler o arquivo .env
require('dotenv').config();

// 1. Configuração do WhatsApp
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');

// O qrcode-terminal vai desenhar a imagem do QR Code
const qrcode = require('qrcode-terminal'); 

// 2. Configuração da Gemini (Biblioteca estável)
const { GoogleGenerativeAI } = require('@google/generative-ai'); 
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const ai = new GoogleGenerativeAI(GEMINI_API_KEY);

// 3. Configuração de Sessão (Nome da sessão lido do .env)
const SESSION_NAME = process.env.WHATSAPP_SESSION_NAME || 'bot-default';

const client = new Client({
    authStrategy: new LocalAuth({ clientId: SESSION_NAME }),
    puppeteer: {
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox'
        ],
    }
});

// Mensagens de Status
client.on('qr', (qr) => {
    // ESTA FUNÇÃO FORÇA O QR CODE VISUAL A APARECER NO TERMINAL
    qrcode.generate(qr, { small: true }); 
    console.log('=============================================================');
    console.log('SCANEAR QR CODE: Use seu celular (WhatsApp > Aparelhos Conectados)');
    console.log('=============================================================');
});

client.on('ready', () => {
    console.log('✅ Cliente está pronto! Duda UNINTER Caratinga online.');
});

client.on('authenticated', () => {
    console.log('Autenticado com sucesso!');
});

client.on('auth_failure', msg => {
    console.error('Falha na autenticação. Verifique sua conexão e tente novamente.', msg);
});

client.on('disconnected', (reason) => {
    console.log('Client foi desconectado:', reason);
});

// 4. Lógica da Duda (Respostas da IA) - USANDO SINTAXE MAIS ESTÁVEL E MODELO BÁSICO
client.on('message', async (msg) => {
    if (msg.body && !msg.fromMe) {
        
        await msg.getChat().then(chat => chat.sendStateTyping());

        const pergunta = msg.body;

        try {
            // USANDO O MODELO MAIS ROBUSTO PARA EVITAR BLOQUEIOS
            const model = ai.getGenerativeModel({ model: "gemini-pro"}); 

            const response = await model.generateContent(
                `Como assistente virtual e de inteligência artificial do Polo UNINTER Caratinga. Sua função é responder a todas as perguntas sobre a UNINTER e o Polo Caratinga de forma simpática, informativa e acessível. Aqui está a pergunta do usuário: "${pergunta}"`
            );

            // Extrai a resposta de texto
            const resposta = response.text.trim();
            await msg.reply(resposta);

        } catch (error) {
            console.error('ERRO na resposta da Gemini:', error);
            // Mensagem de erro programada 
            await msg.reply('Ops! Tive um problema ao consultar a inteligência artificial. Isso pode ser um erro de rede ou, mais provavelmente, um problema com a chave da Gemini. Por favor, verifique se o token da Gemini está correto no arquivo .env.');
        }
    }
});

client.initialize();