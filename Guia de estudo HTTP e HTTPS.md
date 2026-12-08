# Guia de estudo: HTTP e HTTPS

Resumo do que vimos, com exercícios feitos no DevTools e o plano da prática com login e CRUD em React.

## 1. O que é HTTP

HTTP (*HyperText Transfer Protocol*) é a “linguagem” que cliente e servidor usam para conversar na web.

- **Cliente** (navegador, app, front em React) envia uma **requisição**.
- **Servidor** processa e devolve uma **resposta**: o conteúdo (HTML, JSON, imagem) mais um código dizendo se deu certo.
- É **sem estado** (*stateless*): cada requisição é independente, o servidor não “lembra” da anterior por conta própria.
- Quem começa a conversa é sempre o cliente.

```
Cliente → GET /produtos
Servidor → 200 OK + lista de produtos
```

HTTP é um **padrão**: navegador, React, Python, Java, qualquer linguagem ou framework fala a mesma língua. Mudam as ferramentas, não o protocolo.

## 2. Anatomia de uma requisição e de uma resposta

**Requisição (cliente → servidor)**

```
POST /pedidos HTTP/1.1
Host: pinkmusic.com.br
Content-Type: application/json

{'produto': 'guitarra', 'qtd': 1}
```

1. **Linha inicial**: método, caminho e versão do protocolo.
2. **Headers**: informações extras, uma por linha.
3. **Corpo (body)**: os dados enviados. Opcional; um GET normalmente não tem.

**Resposta (servidor → cliente)**

```
HTTP/1.1 201 Created
Content-Type: application/json

{'id': 42, 'status': 'criado'}
```

1. **Linha de status**: versão, código e texto.
2. **Headers**: tipo do conteúdo, tamanho, cookies etc.
3. **Corpo**: o conteúdo devolvido.

**Uma página, várias requisições.** O primeiro pedido traz o HTML. Ao lê-lo, o navegador descobre que precisa pedir também JS, CSS, imagens e fontes. Cada um é um par requisição/resposta separado, por isso a aba Network tem tantas linhas.

## 3. Métodos e status codes

| Método | Para que serve | Exemplo |
| --- | --- | --- |
| GET | Buscar dados | Ver lista de produtos |
| POST | Criar algo novo | Cadastrar um pedido |
| PUT | Substituir/atualizar o recurso inteiro | Editar um produto |
| PATCH | Atualizar só parte do recurso | Mudar só o preço |
| DELETE | Remover | Apagar um produto |

Isso casa com o CRUD: Create (POST), Read (GET), Update (PUT/PATCH), Delete (DELETE).

**Status codes** (agrupados pela centena):

- **2xx, sucesso**: 200 OK, 201 Created, 204 No Content
- **3xx, redirecionamento**: 301 Moved Permanently, 304 Not Modified
- **4xx, erro do cliente**: 400 Bad Request, 401 Unauthorized (não autenticado), 403 Forbidden (sem permissão), 404 Not Found, 409 Conflict
- **5xx, erro do servidor**: 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable

Regra mental: **4xx = o problema foi no pedido**, **5xx = o problema foi no servidor**.

**Sobre o 304:** significa “o que você já tem no cache continua válido, não vou reenviar”. Por isso a resposta não traz corpo nem `Content-Type`. Para ver a resposta completa no DevTools, marque **Disable cache** na aba Network.

## 4. Headers, cookies e sessões

| Header | Direção | Para que serve |
| --- | --- | --- |
| Content-Type | ambos | Formato do corpo (application/json, text/html) |
| Authorization | requisição | Credenciais, ex: Bearer seu-token |
| Accept | requisição | Formato que o cliente aceita receber |
| Cache-Control | resposta | Regras de cache |
| Set-Cookie | resposta | Servidor manda o navegador guardar um cookie |
| Cookie | requisição | Navegador devolve os cookies guardados |

**O problema:** como o HTTP não guarda estado, o servidor não sabe que a requisição de agora vem da mesma pessoa que fez login há um minuto. A solução é um “crachá” que vai e volta a cada requisição.

```
1. Você faz login (POST /login)
2. Servidor responde:  Set-Cookie: sessao=abc123
3. Navegador guarda o cookie
4. Em toda requisição seguinte o navegador envia:  Cookie: sessao=abc123
5. Servidor reconhece abc123 e sabe quem é você
```

**Sessão** é esse mecanismo: o servidor guarda os dados do usuário e o cookie leva só o identificador.

**Alternativa com token (comum em APIs):** o front guarda um token (ex: JWT) e o envia no header a cada requisição:

```
Authorization: Bearer eyJhbGciOi...
```

|  | Cookie de sessão | Token (JWT) |
| --- | --- | --- |
| Quem guarda | Navegador (automático) | Seu código no front |
| Como viaja | Header Cookie, enviado sozinho | Header Authorization, enviado por você |
| Estado | Servidor guarda a sessão | Token carrega os dados (sem sessão no servidor) |
| Cuidado principal | CSRF, configurar CORS com credenciais | Onde guardar o token no front (XSS) |

**Onde ver no DevTools:** aba Network → Request Headers → `Cookie`; aba Application → Cookies.

## 5. HTTPS

**HTTPS = HTTP + TLS.** O protocolo é o mesmo (métodos, headers, status), mas a conversa viaja dentro de um túnel criptografado. O TLS resolve 3 problemas:

1. **Confidencialidade**: ninguém no meio do caminho consegue ler senhas, cookies ou dados.
2. **Integridade**: ninguém altera o conteúdo sem ser detectado.
3. **Autenticidade**: você tem certeza de que fala com o servidor verdadeiro e não com um impostor.

**Como a conexão é criada (simplificado)**

```
1. Cliente: quero conversar com site.com, estas são as criptografias que sei usar
2. Servidor: vamos usar esta aqui. Segue meu certificado
3. Cliente valida o certificado
4. Os dois combinam uma chave secreta temporária
5. Daí em diante, tudo vai criptografado com essa chave
```

**Certificado:** o “documento de identidade” do site, emitido por uma **Autoridade Certificadora (CA)**, como a Let’s Encrypt (gratuita). O navegador já vem com a lista de CAs confiáveis. Certificado vencido ou de outro domínio gera o aviso “Sua conexão não é particular”.

**Detalhes úteis**

- HTTP usa a porta **80**, HTTPS usa a **443**.
- O cadeado no navegador indica certificado válido.
- Hoje o padrão é HTTPS em tudo, inclusive em APIs.
- Cookies com a flag `Secure` só viajam por HTTPS.

## 6. Exercícios feitos no DevTools

API de teste usada: `https://jsonplaceholder.typicode.com` (aceita GET e POST, mas não grava nada de verdade).

**GET** (no Console, com a aba Network aberta):

```js
const r = await fetch('https://jsonplaceholder.typicode.com/posts/1');
console.log(r.status);
console.log(await r.json());
```

**POST:**

```js
async function apiPost() {
  const dados = await fetch('https://jsonplaceholder.typicode.com/posts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      userId: 104,
      title: 'Estamos testando',
      body: 'Aqui é a descrição do post',
    }),
  });

  console.log(dados.status);        // 201
  const resultado = await dados.json();
  console.log(resultado);           // objeto com id novo
}

apiPost();
```

**Lições importantes**

- `console.log(dados)` mostra o objeto Response inteiro. Para ler o **corpo**, é preciso `await dados.json()`.
- `fetch` só vai para o `catch` se a rede falhar. Um 404 ou 500 **não** gera erro sozinho: confira `dados.ok` ou `dados.status`.
- `JSON.stringify` transforma o objeto em texto para ir no corpo; o header `Content-Type: application/json` avisa o servidor do formato.
- No DevTools, a aba **Payload** mostra o que você enviou e a aba **Response** mostra o que voltou.

## 7. Como o React entra nessa história

O React (front-end) fala HTTP com a API. Normalmente **não** fala direto com o banco. O banco é acessado pelo servidor, usando o protocolo do próprio banco.

```
React --HTTP--> API (servidor) --protocolo do banco--> Banco de dados
```

## 8. Próximo passo: praticar com o seu backend

### 8.1 O backend que já existe

Express + SQLite, rodando em `http://localhost:3001`, com CORS liberado para `http://localhost:5173` (o Vite).

| Método | Rota | O que faz | Status possíveis |
| --- | --- | --- | --- |
| GET | /health | Testa API e banco | 200 |
| GET | /pessoas | Lista todas | 200 |
| GET | /pessoas/:id | Busca uma | 200, 400, 404 |
| POST | /pessoas | Cria (nome, telefone, email) | 201, 400, 409, 500 |
| PUT | /pessoas/:id | Atualiza os três campos | 200, 400, 404, 409, 500 |
| DELETE | /pessoas/:id | Apaga | 204, 400, 404 |

O 409 aparece quando o e-mail já está cadastrado. É um bom caso para tratar no formulário.

### 8.2 O que falta no backend

Hoje a API **não tem login**: qualquer um acessa todas as rotas. Vamos adicionar autenticação, e isso exige mudanças no servidor e no front.

### 8.3 Plano em etapas (uma de cada vez, com confirmação)

**Parte A: CRUD no React**

1. **Testar a API pelo Console**: rodar o backend e fazer GET /health, GET /pessoas, POST /pessoas, POST com e-mail repetido (409) e GET de um id inexistente (404).
2. **Listar** pessoas no React (`useEffect` + `fetch`, estados de carregando e erro).
3. **Criar**: formulário que faz POST, tratando 400 e 409.
4. **Editar**: formulário que faz PUT.
5. **Apagar**: botão que faz DELETE (resposta 204 não tem corpo).

Modelo de chamadas que vamos usar:

```js
const API = 'http://localhost:3001';

// LISTAR
const res = await fetch(`${API}/pessoas`);
const pessoas = await res.json();

// CRIAR
const res = await fetch(`${API}/pessoas`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome, telefone, email }),
});
if (!res.ok) {
  const { erro } = await res.json();
  // mostrar o erro na tela
}

// ATUALIZAR
await fetch(`${API}/pessoas/${id}`, {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome, telefone, email }),
});

// APAGAR
await fetch(`${API}/pessoas/${id}`, { method: 'DELETE' });
```

**Parte B: Login**

6. **Backend**: criar a tabela `usuarios` (senha guardada com hash, nunca em texto puro) e a rota `POST /login`.
7. **Proteger** as rotas de `/pessoas` com um middleware que devolve **401** quando não há login.
8. **Front**: tela de login e tratamento de 401 (redirecionar para o login).
9. **Comparar as duas abordagens**: primeiro cookie de sessão, depois token JWT no header `Authorization`.

### 8.4 Pontos de atenção da Parte B

- **CORS com cookies:** o servidor precisa de `cors({ origin: 'http://localhost:5173', credentials: true })`, e o front precisa de `fetch(url, { credentials: 'include' })`. Sem isso o navegador não envia nem guarda o cookie entre `5173` e `3001`.
- **Flags do cookie:** `httpOnly` (JavaScript não consegue ler, protege contra roubo por XSS), `sameSite` (ajuda contra CSRF) e `secure` (só HTTPS, obrigatório em produção).
- **Senhas:** usar hash com bcrypt (ou similar).
- **Token no front:** evitar guardar JWT em `localStorage` em produção, porque scripts maliciosos conseguem ler.
- **Mensagens de erro de login:** usar uma mensagem genérica (“e-mail ou senha inválidos”), sem dizer qual dos dois errou.

### 8.5 Como verificar no DevTools

- Após o login, na aba Network, procure o header `Set-Cookie` na resposta de `/login`.
- Na aba Application → Cookies, confira o cookie guardado e suas flags.
- Nas requisições seguintes, confira o header `Cookie` (ou `Authorization`).
- Sem login, uma chamada a `/pessoas` deve retornar **401**.

## 9. Resumo rápido para revisão

- HTTP é um padrão de pedido e resposta, sem estado.
- Requisição e resposta têm: linha inicial, headers, corpo.
- Métodos dizem o que fazer; status codes dizem como foi (4xx = culpa do pedido, 5xx = culpa do servidor).
- Cookies e tokens resolvem a falta de estado.
- HTTPS = HTTP dentro de TLS: confidencialidade, integridade e autenticidade, porta 443.
- `fetch` não falha em 404/500: confira `res.ok`.
- React fala com a API por HTTP; a API fala com o banco.

## 10. Atualização: o backend que construímos

Nota: a seção 8 era o plano inicial. As seções 10 a 16 registram o que foi feito de fato e o que ainda falta.

### 10.1 Estrutura de arquivos

```
src/
  index.ts              app, middlewares, rotas, listen
  db.ts                 conexão com o SQLite
  utils.ts              lerId, emailDuplicado, chaveEstrangeiraInvalida
  sessao.ts             criar, buscar e apagar sessões
  middleware/
    requireLogin.ts     exige login (responde 401)
  routes/
    auth.ts             register, login, me, logout
    users.ts            CRUD de usuários
    products.ts         CRUD de produtos
```

Um arquivo por recurso. Cada arquivo cria um `Router`, e o `index.ts` decide o prefixo com `app.use('/users', ...)`. Dentro do arquivo as rotas não repetem o nome: `router.get('/')` vira `GET /users`.

### 10.2 A ordem no index.ts importa

O Express executa os middlewares **na ordem em que aparecem no arquivo**.

```typescript
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import db from './db.js';
import usersRouter from './routes/users.js';
import productsRouter from './routes/products.js';
import authRouter from './routes/auth.js';
import { requireLogin } from './middleware/requireLogin.js';

const app = express();
const PORT = 3001;

// 1. middlewares (sempre antes das rotas)
app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());

// 2. rotas públicas
app.get('/health', (_req, res) => {
  db.prepare('SELECT 1').get();
  res.json({ api: 'ok', banco: 'ok' });
});
app.use('/auth', authRouter);

// 3. rotas protegidas (exigem login)
app.use('/users', requireLogin, usersRouter);
app.use('/products', requireLogin, productsRouter);

// 4. subir o servidor (sempre por último)
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
```

Regras: middlewares antes das rotas, cada um **uma vez só**, e o `listen` por último. Quando o `cors` com `credentials` e o `cookieParser` ficaram no fim do arquivo, o servidor continuou respondendo sem o header de CORS e sem `req.cookies`.

## 11. Tabelas e CRUD

### 11.1 Tabelas

```sql
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  telefone TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT,
  price REAL NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  user_id INTEGER NOT NULL,
  created DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

A coluna `senha_hash` foi criada depois, com `ALTER TABLE users ADD COLUMN senha_hash TEXT;`. Ela fica sem `NOT NULL` porque o SQLite não permite adicionar uma coluna `NOT NULL` sem valor padrão em uma tabela que já tem dados.

**Chaves estrangeiras:** o SQLite só respeita `FOREIGN KEY` e `ON DELETE CASCADE` com `PRAGMA foreign_keys = ON` na conexão (no `db.ts`). Sem isso, um produto pode apontar para um usuário que não existe. Com o cascade, apagar um usuário apaga os produtos e as sessões dele.

### 11.2 Rotas

| Método | Rota | O que faz | Status possíveis |
| --- | --- | --- | --- |
| GET | /users | Lista usuários (sem senha\_hash) | 200 |
| GET | /users/:id | Busca um | 200, 400, 404 |
| PUT | /users/:id | Substitui nome, telefone, email | 200, 400, 404, 409 |
| PATCH | /users/:id | Altera só os campos enviados | 200, 400, 404, 409 |
| DELETE | /users/:id | Apaga | 204, 400, 404 |
| GET | /products | Lista produtos | 200 |
| GET | /products/:id | Busca um | 200, 400, 404 |
| POST | /products | Cria (title, price, stock, user\_id) | 201, 400 |
| PUT | /products/:id | Substitui title, description, price, stock | 200, 400, 404 |
| PATCH | /products/:id | Altera só os campos enviados | 200, 400, 404 |
| DELETE | /products/:id | Apaga | 204, 400, 404 |

O cadastro de usuário não é mais `POST /users`: passou para `POST /auth/register`, porque um usuário sem senha nunca conseguiria logar.

Significado dos status usados: **400** dados inválidos, **401** sem login, **404** não encontrou, **409** conflito (e-mail repetido), **500** erro do servidor.

### 11.3 PUT e PATCH na prática

|  | PUT | PATCH |
| --- | --- | --- |
| Ideia | Substitui o recurso inteiro | Altera só o que foi enviado |
| Campo não enviado | É sobrescrito (vira null ou padrão) | Fica como estava |
| Quando usar | Formulário de edição completo | Mudar só o preço, o estoque, um campo |
| Idempotente | Sim | Depende da operação |

Na vida real é comum ter só um dos dois, conforme a necessidade do front. Aqui mantivemos os dois para ver a diferença.

O PATCH monta o `UPDATE` só com as colunas que vieram no corpo:

```typescript
const campos: string[] = [];
const valores: string[] = [];

if (nome !== undefined) {
  campos.push('nome = ?');
  valores.push(nome);
}
// ...o mesmo para telefone e email

db.prepare(`UPDATE users SET ${campos.join(', ')} WHERE id = ?`).run(...valores, id);
```

Os nomes das colunas são textos escritos por nós, e os valores vão separados pelos `?`. Nada que o usuário envia entra na montagem do SQL, o que evita **SQL injection**.

## 12. Cadastro com senha (bcrypt)

Fluxo do `POST /auth/register`:

```
1. Front envia { nome, telefone, email, senha }
2. Servidor valida os campos e o tamanho da senha (8 a 72 caracteres)
3. bcrypt.hash(senha, 10) gera o hash
4. Servidor grava nome, telefone, email e senha_hash
5. Responde 201 com id, nome, telefone e email (nunca a senha nem o hash)
```

- **Hash** é uma transformação de mão única: não existe conta para voltar do hash para a senha.
- O bcrypt mistura um valor aleatório (**salt**), então senhas iguais geram hashes diferentes.
- **Custo 10** = 2 elevado a 10 rodadas. É propositalmente lento, para dificultar força bruta, e por isso `bcrypt.hash` é `async`.
- **Limite de 72 caracteres:** o bcrypt só considera os primeiros 72 bytes da senha.
- O e-mail é normalizado com `trim().toLowerCase()` antes de gravar, para o login encontrar o usuário independente de maiúsculas.
- Em produção, a senha só pode trafegar por **HTTPS**.

Para conferir no banco: `SELECT id, email, senha_hash FROM users;` deve mostrar hashes começando com `$2b$10$`, nunca a senha.

## 13. Login com cookie de sessão

```
POST /auth/login   → confere e-mail e senha com bcrypt.compare
                   → cria a sessão no banco (id aleatório de 32 bytes)
                   → responde com Set-Cookie: sid=<id>
GET  /auth/me      → lê o cookie, acha a sessão, devolve o usuário (ou 401)
POST /auth/logout  → apaga a sessão no banco e o cookie (204)
```

**Flags do cookie**

| Flag | Efeito |
| --- | --- |
| httpOnly | O JavaScript da página não lê o cookie (protege contra XSS). `document.cookie` não mostra o `sid` |
| sameSite lax | O navegador não envia o cookie em requisições disparadas por outros sites (ajuda contra CSRF) |
| secure | Só trafega por HTTPS. Ligado em produção |
| maxAge | Duração do cookie. A sessão também expira no banco (`expires_at`) |

**Detalhes de segurança**

- O id da sessão vem de `crypto.randomBytes(32)`: precisa ser impossível de adivinhar.
- O erro de login é genérico (`E-mail ou senha inválidos`), sem dizer qual dos dois errou.
- A senha é comparada mesmo quando o e-mail não existe (contra um hash falso), para o tempo de resposta não revelar quais e-mails estão cadastrados.

**Para o cookie funcionar entre origens diferentes (5173 e 3001)**

1. No servidor: `cors({ origin: 'http://localhost:5173', credentials: true })` e `cookieParser()`.
2. No front: `credentials: 'include'` em **toda** requisição à API.

Sem o `credentials: 'include'`, o navegador descarta o `Set-Cookie` e não envia o `Cookie`. Um erro real que apareceu: escrever `cred: { credentials: 'include' }` dentro das opções do `fetch`. O `fetch` **ignora em silêncio** opções com nome desconhecido; o nome certo é `credentials`.

Para não esquecer, centralize em uma função:

```javascript
const API = 'http://localhost:3001';

async function api(caminho, opcoes = {}) {
  return fetch(`${API}${caminho}`, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    ...opcoes,
  });
}

const r = await api('/products');
```

**Como ver na prática (DevTools)**

- Network, requisição `login`, Response Headers: `Set-Cookie: sid=...; HttpOnly; SameSite=Lax`.
- Application, Cookies: o cookie `sid` com a coluna HttpOnly marcada.
- Nas requisições seguintes, Request Headers: `Cookie: sid=...`, enviado pelo navegador sozinho.

## 14. Middleware requireLogin

Um **middleware** é uma função que roda antes da rota. Ele recebe `req`, `res` e `next`: ou **responde** (e encerra), ou chama **`next()`** (e libera a requisição).

```
Requisição → [requireLogin] → rota (/users, /products)
                  │
                  └─ sem sessão válida → responde 401 e para aqui
```

```typescript
import type { Request, Response, NextFunction } from 'express';
import { NOME_COOKIE, buscarUsuarioDaSessao } from '../sessao.js';

export function requireLogin(req: Request, res: Response, next: NextFunction) {
  const user = buscarUsuarioDaSessao(req.cookies?.[NOME_COOKIE]);

  if (!user) {
    res.status(401).json({ erro: 'Não autenticado' });
    return;
  }

  res.locals.user = user; // disponível para as rotas seguintes
  next();
}
```

Ele entra entre o caminho e o router: `app.use('/products', requireLogin, productsRouter)`. `/health` e `/auth` ficam públicos, senão ninguém conseguiria entrar.

**401 ou 403?** `401` significa que a pessoa não está autenticada (não fez login). `403` significa que está autenticada, mas não tem permissão para aquela ação (por exemplo, editar o produto de outro usuário).

## 15. Erros que apareceram e como foram resolvidos

| Sintoma | Causa | Solução |
| --- | --- | --- |
| CORS: Access-Control-Allow-Credentials vazio | `credentials: true` ausente no `cors`, ou ele estava depois de outro `cors` na ordem do arquivo | Um único `cors` com `credentials: true`, antes das rotas, e reiniciar o servidor |
| TypeError: Cannot read properties of undefined (reading 'sid') | `cookieParser()` ausente ou depois das rotas, então `req.cookies` fica undefined | `cookieParser()` antes das rotas |
| Identifier 'r' has already been declared | O Console guarda as variáveis `const` de execuções anteriores | Colocar o código entre chaves, trocar o nome da variável ou recarregar a página |
| 500 em um PATCH copiado de outra tabela | O SQL ainda dizia `UPDATE products` | Trocar a tabela no `UPDATE`, no `SELECT` final e nas mensagens |
| PATCH de e-mail sempre dava 400 | `email !== 'string'` sem o `typeof` | `typeof email !== 'string'` |
| Login 200, mas rotas privadas davam 401 | Sem `credentials: 'include'` (nome errado, `cred`), o cookie não foi guardado | Usar o nome correto `credentials` |
| Servidor não subia | `app.get('/health', ...)` com reticências copiadas do exemplo, e rotas duplicadas | Código completo, cada rota montada uma vez |

**Ferramentas de depuração**

- Quando a API responde **500**, a causa real aparece no **terminal do servidor** (`console.error`). O navegador só mostra a mensagem genérica.
- `curl.exe -i -H 'Origin: http://localhost:5173' http://localhost:3001/health` mostra os headers de resposta (no Windows, use `curl.exe` com o `.exe`). Serve para conferir o `Access-Control-Allow-Credentials`.
- Marcar o log do `listen` com uma versão (por exemplo, `Servidor v2`) confirma que o código novo é o que está rodando.
- Se o servidor antigo continuar ocupando a porta, descubra o processo com `netstat -ano | findstr :3001` e encerre com `taskkill /PID <número> /F`.

## 16. Próximos passos

1. **Dono do produto:** o `user_id` deixa de vir no corpo e passa a vir da sessão (`res.locals.user`). Só o dono edita ou apaga o próprio produto (`403` para os outros).
2. **Variante com token JWT** no header `Authorization`, para comparar com o cookie de sessão.
3. **Front em React:** função `api()` com `credentials: 'include'`, listagem, formulário de criar e editar, apagar, tela de login e tratamento de 401.
4. **Melhorias da API:** validar o formato do e-mail, rota para trocar senha, limpar sessões expiradas do banco, e HTTPS com cookie `secure` em produção.
