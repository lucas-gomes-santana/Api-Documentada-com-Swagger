const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const bodyParser = require('body-parser');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.json());

let users = [];
let nextId = 1;

// Configuração do Swagger
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API documentada com Swagger',
      version: '1.0.0',
      description: 'Uma API Express Javascript simples para cadastrar e listar usuários ',
      contact: {
        name: 'Suporte API',
        email: 'suporte@example.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Servidor de Desenvolvimento'
      }
    ],
    components: {
      schemas: {
        User: {
          type: 'object',
          required: ['name', 'email'],
          properties: {
            id: {
              type: 'integer',
              description: 'ID único do usuário',
              example: 1
            },
            name: {
              type: 'string',
              description: 'Nome completo do usuário',
              example: 'João Silva'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'E-mail do usuário',
              example: 'joao@example.com'
            },
            age: {
              type: 'integer',
              description: 'Idade do usuário',
              example: 30,
              minimum: 0
            }
          }
        },
        UserInput: {
          type: 'object',
          required: ['name', 'email'],
          properties: {
            name: {
              type: 'string',
              description: 'Nome completo do usuário',
              example: 'João Silva'
            },
            email: {
              type: 'string',
              format: 'email',
              description: 'E-mail do usuário',
              example: 'joao@example.com'
            },
            age: {
              type: 'integer',
              description: 'Idade do usuário',
              example: 30,
              minimum: 0
            }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Mensagem de erro'
            },
            details: {
              type: 'string',
              description: 'Detalhes do erro'
            }
          }
        }
      }
    }
  },
  apis: ['./server.js'] // Caminho para os arquivos que contêm as anotações
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Endpoint da documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

/**
 * @swagger
 * /users:
 *   post:
 *     summary: Cadastra um novo usuário
 *     description: Cria um novo usuário no banco de dados em memória
 *     tags: [Users]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UserInput'
 *           examples:
 *             exemploUsuario:
 *               summary: Exemplo de usuário
 *               value:
 *                 name: "Maria Santos"
 *                 email: "maria@example.com"
 *                 age: 25
 *     responses:
 *       201:
 *         description: Usuário cadastrado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *             example:
 *               id: 1
 *               name: "Maria Santos"
 *               email: "maria@example.com"
 *               age: 25
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *             examples:
 *               emailDuplicado:
 *                 summary: E-mail já cadastrado
 *                 value:
 *                   error: "E-mail já cadastrado"
 *                   details: "Já existe um usuário com este e-mail"
 *               dadosFaltantes:
 *                 summary: Dados obrigatórios faltando
 *                 value:
 *                   error: "Dados inválidos"
 *                   details: "Nome e e-mail são obrigatórios"
 */
app.post('/users', (req, res) => {
  try {
    const { name, email, age } = req.body;

    // Validação dos dados
    if (!name || !email) {
      return res.status(400).json({
        error: 'Dados inválidos',
        details: 'Nome e e-mail são obrigatórios'
      });
    }

    // Verificar se o e-mail já existe
    const emailExists = users.some(user => user.email === email);
    if (emailExists) {
      return res.status(400).json({
        error: 'E-mail já cadastrado',
        details: 'Já existe um usuário com este e-mail'
      });
    }

    const newUser = {
      id: nextId++,
      name,
      email,
      age: age || null
    };

    users.push(newUser);

    res.status(201).json(newUser);
  } catch (error) {
    res.status(500).json({
      error: 'Erro interno do servidor',
      details: error.message
    });
  }
});

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Lista todos os usuários
 *     description: Retorna uma lista com todos os usuários cadastrados
 *     tags: [Users]
 *     responses:
 *       200:
 *         description: Usuários listados com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/User'
 */
app.get('/users/getall', (req, res) => {
  res.json(users);
});

/**
 * @swagger
 * /users/{id}:
 *   get:
 *     summary: Busca um usuário pelo ID
 *     description: Retorna os dados de um usuário específico
 *     tags: [Users]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: ID do usuário
 *     responses:
 *       200:
 *         description: Usuário encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       404:
 *         description: Usuário não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.get('/users/getbyid/:id', (req, res) => {
  const userId = parseInt(req.params.id);
  const user = users.find(u => u.id === userId);

  if (!user) {
    return res.status(404).json({
      error: 'Usuário não encontrado',
      details: `Usuário com ID ${userId} não existe`
    });
  }

  res.json(user);
});

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log('Servidor está rodando');
  console.log(`Documentação Swagger disponível em: http://localhost:${PORT}/api-docs`);
});

module.exports = app;