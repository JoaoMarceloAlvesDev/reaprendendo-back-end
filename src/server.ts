import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

dotenv.config();

const app = express();  
app.use(cors());
app.use(express.json());

const prisma = new PrismaClient();

// Criando o servidor HTTP que o Socket.io precisa 
const httpServer = createServer(app);

// 1. CORREÇÃO DO CORS: Liberado para o front não tomar block
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});


app.use((req, res, next) => {
  req.io = io;
  return next();
});


io.on('connection', (socket) => {
  console.log(`🟢 Usuário conectado via Socket: ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`🔴 Usuário desconectado: ${socket.id}`);
  });
});


app.get('/health', (req, res) => {
  res.json({ status: "OK", message: "Backend rodando perfeitamente!" });
});


app.post('/entrar', async (req, res) => {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ error: "Nome obrigatório" });

  try {
    const jogador = await prisma.jogador.create({
      data: { nome, pontos: 0 }
    });
    return res.json(jogador);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao criar jogador no SQL" });
  }
});


app.get('/escolha', async (req, res) => {
  try {
    const escolha = await prisma.escolha.findFirst();
    if (!escolha) return res.status(404).json({ error: "Nenhuma escolha cadastrada no banco" });
    return res.json(escolha);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar escolha" });
  }
});

app.post("/criar-escolha", async (req, res) => {
  if (!req.body) {
    return res.status(400).json({ error: "Body da requisição não enviado." });
  }

  const { opcaoA, opcaoB } = req.body;
  try {
    const escolha = await prisma.escolha.create({
      data: { opcaoA, opcaoB }
    });


    req.io.emit('nova_escolha', escolha);

    return res.json(escolha);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao criar escolha" });
  }
});

app.post('/adicionar-voto/:id/:voto', async (req, res) => {
  const { id, voto } = req.params;

  try {
    const escolha = await prisma.escolha.update({
      where: { id },
      data: {
        [`votos${voto}`]: {
          increment: 1
        }
      }
    });

    
    req.io.emit('voto_updated', escolha);

    return res.json(escolha);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "deu o crlh no voto" });
  }
});


const PORT = process.env.PORT || 3001;
httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});


declare global {
  namespace Express {
    interface Request {
      io: Server;
    }
  }
}

app.get('/escolhas', async (req, res) => {
  try {
    const escolhas = await prisma.escolha.findMany();
    return res.json(escolhas);
  } catch (error) {
    return res.status(500).json({ error: "Erro ao buscar escolhas no SQL" });
  }
});