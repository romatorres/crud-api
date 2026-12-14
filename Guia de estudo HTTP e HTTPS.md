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

## 17. Papéis (RBAC): admin e usuário comum

Nota: esta seção substitui a ideia de “dono do produto” (item 1 da seção 16). Em vez de checar quem é o dono do registro, a API checa o **papel** de quem pede. Isso se chama RBAC (*role-based access control*).

### 17.1 A regra

| Ação | Sem login | Usuário comum | Admin |
| --- | --- | --- | --- |
| Ler products (GET) | 401 | permitido | permitido |
| Criar, editar, apagar products | 401 | 403 | permitido |
| Ver o próprio perfil (GET /auth/me) | 401 | permitido | permitido |
| Ler users (lista e um usuário) | 401 | 403 | permitido |
| Criar, editar, apagar users e alterar papéis | 401 | 403 | permitido |
| Cadastrar-se (POST /auth/register) | permitido | permitido | permitido |

**401** significa quem é você? (não autenticado). **403** significa sei quem você é, mas seu papel não permite.

O cadastro é **público**, e quem se cadastra sempre vira `user`. O comum não enxerga a lista de usuários porque, com cadastro público, qualquer pessoa poderia criar uma conta e ver e-mail e telefone de todos.

### 17.2 A coluna role

```sql
ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user'));

UPDATE users SET role = 'admin' WHERE email = 'seu@email.com';
```

- `DEFAULT 'user'`: o padrão seguro é o mínimo de acesso (**princípio do menor privilégio**). Quem precisa de mais recebe de forma explícita.
- `CHECK`: o banco só aceita `admin` ou `user`. Um erro de digitação é recusado em vez de criar um papel fantasma.
- O `INSERT` do `/auth/register` lista as colunas explicitamente e não inclui `role`, então todo cadastro cai no padrão `user`. **O papel nunca pode vir do corpo da requisição**, senão qualquer pessoa se cadastraria como admin.
- O **primeiro admin** é definido direto no banco, por SQL.

### 17.3 O papel na sessão

A função `buscarUsuarioDaSessao` passou a trazer o `role`:

```typescript
export type Usuario = {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  role: 'admin' | 'user';
};

export function buscarUsuarioDaSessao(sid: unknown): Usuario | undefined {
  if (typeof sid !== 'string') return undefined;

  return db
    .prepare(
      `SELECT u.id, u.nome, u.telefone, u.email, u.role
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > ?`,
    )
    .get(sid, Date.now()) as Usuario | undefined;
}
```

O login e o `/auth/me` passam a devolver o `role`.

Como o papel é lido do **banco a cada requisição** (pelo JOIN com `users`), promover ou rebaixar alguém vale na hora, sem precisar deslogar. Com **JWT** seria diferente: o papel iria dentro do token e ficaria desatualizado até o token expirar.

### 17.4 O middleware requireRole

```typescript
import type { Request, Response, NextFunction } from 'express';

export function requireRole(...roles: string[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    const user = res.locals.user;

    // sem usuário ou papel não permitido: nega (na dúvida, bloqueia)
    if (!user || !roles.includes(user.role)) {
      res.status(403).json({ erro: 'Você não tem permissão para esta ação' });
      return;
    }

    next();
  };
}
```

- É uma **factory**: uma função que devolve o middleware. Por isso se escreve `requireRole('admin')`, com parênteses, e dá para reaproveitar com outros papéis (`requireRole('admin', 'gerente')`).
- Ele **depende do `requireLogin`**, que preenche `res.locals.user`. A ordem é sempre `requireLogin`, depois `requireRole`, depois a rota.
- Ele roda antes da validação da rota: quem não tem permissão recebe 403 mesmo mandando um corpo inválido, sem saber nada das regras internas.

### 17.5 Onde foi aplicado

Em `products`, só nas rotas que alteram dados (o GET fica liberado para qualquer logado):

```typescript
router.post('/', requireRole('admin'), (req, res) => { /* ... */ });
router.put('/:id', requireRole('admin'), (req, res) => { /* ... */ });
router.patch('/:id', requireRole('admin'), (req, res) => { /* ... */ });
router.delete('/:id', requireRole('admin'), (req, res) => { /* ... */ });
```

O `user_id` do produto deixou de vir do corpo: `const user_id = res.locals.user.id;`. O produto fica registrado em nome do admin logado, e qualquer `user_id` enviado no corpo é ignorado.

Em `users`, **todas** as rotas são do admin, então o middleware entra uma vez só, no `index.ts`:

```typescript
app.use('/users', requireLogin, requireRole('admin'), usersRouter);
app.use('/products', requireLogin, productsRouter);
```

Isso é **seguro por padrão**: qualquer rota nova criada em `users.ts` já nasce protegida.

### 17.6 Regras de segurança adotadas

- O papel nunca vem do corpo de um cadastro.
- O admin **não apaga a própria conta** (`400`), para o sistema nunca ficar sem admin:

```typescript
if (id === res.locals.user.id) {
  res.status(400).json({ erro: 'Você não pode apagar a própria conta' });
  return;
}
```

- O admin **não altera o próprio papel**. Quem rebaixa outra pessoa continua sendo admin, então sempre sobra pelo menos um.
- A alteração de papel é uma **rota separada**, e não um campo do PATCH comum, para que as rotas de edição de dados nunca consigam mudar o papel por engano ou por um corpo malicioso (**mass assignment**).
- A regra vive no **backend**. Esconder botões no React é só conforto visual.

### 17.7 Modelos de cadastro

| Modelo | Onde se usa | Como funciona |
| --- | --- | --- |
| Cadastro público | Lojas online, redes sociais, SaaS | Qualquer pessoa cria conta e vira usuário comum. Só o admin muda papéis |
| Cadastro só por admin | Sistemas internos: painel da loja, CRM, ERP | Não há cadastro público. O admin cria as contas |
| Convite ou aprovação | Meio-termo | O admin convida, ou libera quem pediu acesso |

Os modelos podem conviver no mesmo sistema. Aqui usamos o **público**.

## 18. Rota para alterar papéis

```typescript
// ALTERAR PAPEL (o router inteiro já exige admin)
router.patch('/:id/role', (req, res) => {
  const id = lerId(req.params.id);
  if (id === null) {
    res.status(400).json({ erro: 'Id inválido' });
    return;
  }

  if (id === res.locals.user.id) {
    res.status(400).json({ erro: 'Você não pode alterar o seu próprio papel' });
    return;
  }

  const role = req.body?.role;
  if (role !== 'admin' && role !== 'user') {
    res.status(400).json({ erro: 'role deve ser admin ou user' });
    return;
  }

  const resultado = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);

  if (resultado.changes === 0) {
    res.status(404).json({ erro: 'Usuário não encontrado' });
    return;
  }

  const atualizado = db
    .prepare('SELECT id, nome, telefone, email, role FROM users WHERE id = ?')
    .get(id);
  res.json(atualizado);
});
```

- `req.body?.role` evita um crash quando a requisição chega sem corpo.
- O valor só é aceito se for exatamente `admin` ou `user`. É a mesma regra do `CHECK` do banco, mas a API responde com um `400` claro, em vez de deixar o banco gerar um erro que viraria `500`.
- A ordem das verificações: id válido, não é você mesmo, papel válido, usuário existe.
- Nas leituras de `users`, o `SELECT` agora inclui `role`, e **nunca** `senha_hash`.

## 19. Novos erros e lições

| Sintoma | Causa | Solução |
| --- | --- | --- |
| TypeScript: o tipo string ou string\[\] não é atribuível ao tipo string | Ao colocar um middleware antes da função da rota, `req.params.id` deixa de ser deduzido como `string` | `lerId(valor: unknown)`, validando `typeof valor === 'string'` por dentro |
| POST /products dava 400 depois do requireRole | A rota ainda lia `user_id` do corpo | `const user_id = res.locals.user.id` e apagar a validação antiga |
| ERR\_CONNECTION\_REFUSED | Nada escutava na porta 3001: o servidor caiu (erro de código) ou estava reiniciando | Olhar o terminal do servidor, corrigir o erro e subir de novo |
| Unexpected end of JSON input | A resposta era `204`, sem corpo, e `r.json()` quebra | Ler com `await r.text()` quando o corpo pode estar vazio |
| A conta de admin foi apagada num teste | A proteção contra apagar a própria conta ainda não existia | Incluir a proteção e testar ações destrutivas com uma conta descartável |
| Alterações na API só valem ao reiniciar | O Node lê o código uma vez ao iniciar | Modo watch (seção 20) |

## 20. Modo watch: o servidor reinicia sozinho

O Node carrega o código na memória **uma vez**, quando o servidor inicia. O front (Vite) recarrega sozinho porque o Vite tem isso embutido, mas na API é preciso ligar o **modo watch**, que vigia os arquivos e reinicia a cada salvamento.

```json
"scripts": {
  "dev": "tsx watch src/index.ts"
}
```

Com `npm run dev`, qualquer arquivo salvo reinicia o servidor.

- Se uma requisição cair exatamente durante o reinício, ela falha com `Failed to fetch`: é só repetir.
- As sessões ficam no **banco** (tabela `sessions`), então o login continua valendo depois de cada reinício.
- Mudanças no `package.json` ou em arquivos `.env` normalmente exigem parar e iniciar de novo.
- A alternativa mais conhecida é o `nodemon`.

## 21. Dicas para testar no Console

- O Console guarda as variáveis `const` entre execuções. Para evitar `Identifier has already been declared`, coloque o teste entre chaves `{ ... }` ou numa função `async` que se executa sozinha: `(async () => { ... })();`. O `return` só é permitido dentro de função.
- Centralize as opções do `fetch` em uma função (`api(caminho, opcoes)`) que sempre inclui `credentials: 'include'`.
- Imprima o **status e o corpo**, e não só o status, para ver a mensagem de erro da API.
- Use `r.text()` quando o corpo pode vir vazio (204).
- Teste ações destrutivas (apagar, rebaixar) com **dados descartáveis**, nunca com a sua conta principal.
- Antes de cada teste, preveja o status esperado. Acertar a previsão mostra que o protocolo foi entendido.
- Quando a API responde 500, a causa aparece no **terminal do servidor**.

## 22. Próximos passos (atualizado)

A API desta fase está completa e testada: CRUD de users e products, cadastro com senha em hash, login com cookie de sessão, middleware `requireLogin`, papéis com `requireRole` e rota para alterar papéis.

1. **Front em React** consumindo a API:
   - função `api()` com `credentials: 'include'`;
   - tela de login e uso do `/auth/me` para saber quem está logado e qual é o papel;
   - listagem de produtos para todos;
   - formulários de criar, editar e apagar visíveis só para o admin (a API continua sendo quem barra de verdade);
   - tratamento de 401 (voltar ao login) e de 403 (mensagem de sem permissão).
2. **Variante com JWT** no header `Authorization`, para comparar com o cookie de sessão.
3. **Melhorias da API:** validar o formato do e-mail, rota para trocar a própria senha, limpar sessões expiradas do banco, limitar tentativas de login (força bruta), proteção contra CSRF e HTTPS com cookie `secure` em produção.

## 23. JWT: sessão com cookie x token (só documentado, não implementado)

Nota: decidimos apenas **documentar** o JWT por enquanto. A API continua usando sessão com cookie (seções 13 e 14). Esta seção serve para estudo e para uma implementação futura.

### 23.1 O que é

JWT (*JSON Web Token*) é um token que **carrega os dados dentro dele** e é **assinado** pelo servidor com uma chave secreta. Tem três partes separadas por pontos:

```
cabeçalho.dados.assinatura

dados decodificados: { 'sub': 21, 'role': 'admin', 'exp': 1765400000 }
```

- **Cabeçalho:** o algoritmo de assinatura (por exemplo, HS256).
- **Dados (payload):** as *claims*. As mais comuns: `sub` (id do usuário), `role`, `iat` (quando foi criado) e `exp` (quando expira).
- **Assinatura:** gerada com a chave secreta do servidor sobre o cabeçalho e os dados. Se alguém alterar os dados (por exemplo, trocar `user` por `admin`), a assinatura deixa de bater e o token é recusado.

O token é **assinado, mas não criptografado**: qualquer pessoa consegue ler o conteúdo. Por isso nunca se coloca senha nem dado sensível dentro dele.

### 23.2 Fluxo

```
1. POST /auth/login → o servidor confere a senha e gera o token assinado
2. Responde com o token (no corpo da resposta, ou em um cookie httpOnly)
3. O cliente guarda o token
4. Em cada requisição envia:  Authorization: Bearer <token>
5. O servidor confere a assinatura e a expiração, sem consultar o banco
```

### 23.3 Comparação com a sessão que usamos

|  | Sessão com cookie (a nossa) | JWT |
| --- | --- | --- |
| Onde fica o estado | No servidor (tabela sessions) | No próprio token |
| O que o cliente guarda | Um id aleatório sem significado | Os dados assinados |
| Como é enviado | Header Cookie, o navegador faz sozinho | Header Authorization, o seu código faz |
| Cada requisição | Consulta o banco | Só confere a assinatura |
| Logout | Apaga a sessão, vale na hora | O token continua válido até expirar |
| Mudou o papel (role) | Vale na próxima requisição | Fica desatualizado até o token expirar |
| Vários servidores | Precisam compartilhar o banco de sessões | Qualquer servidor com a chave valida |
| Riscos principais | CSRF (mitigado com sameSite) | XSS, se o token ficar em localStorage |

### 23.4 O ponto fraco: revogar

Como o servidor não guarda nada, ele não consegue invalidar um token antes do vencimento. As soluções comuns:

- **Token de vida curta** (por exemplo, 15 minutos) com um **refresh token** para renovar.
- **Lista de tokens bloqueados** no servidor, o que traz de volta um pouco de estado.
- **Versão do token** guardada no usuário: ao trocar a senha ou o papel, a versão sobe e os tokens antigos deixam de valer. Isso exige consultar o banco, o que reduz a vantagem de não ter estado.

### 23.5 Onde guardar o token no front

| Local | Vantagem | Risco |
| --- | --- | --- |
| localStorage | Simples e sobrevive ao recarregar | Qualquer script malicioso (XSS) consegue ler |
| Memória (estado do React) | Não fica gravado em disco | Some ao recarregar a página |
| Cookie httpOnly | O JavaScript não consegue ler | Volta a necessidade de proteger contra CSRF (sameSite) |

### 23.6 Como seria implementado neste projeto (esboço, não testado)

- Instalar a biblioteca: `npm install jsonwebtoken` e `npm install -D @types/jsonwebtoken`.
- Guardar a chave em um arquivo `.env` (`JWT_SECRET`): longa, aleatória e **nunca** no Git.
- No login, gerar o token no lugar de criar a sessão.
- Trocar o `requireLogin` por uma versão que lê o header `Authorization`.
- Se o token for enviado por header, o CORS não precisa de `credentials: true`, mas precisa permitir o header `Authorization`.
- O logout passa a ser só descartar o token no front (a menos que exista lista de bloqueio).

```typescript
import jwt from 'jsonwebtoken';

// no login
const token = jwt.sign(
  { sub: user.id, role: user.role },
  process.env.JWT_SECRET as string,
  { expiresIn: '15m' },
);

// no middleware
const cabecalho = req.headers.authorization; // 'Bearer <token>'
const token = cabecalho?.startsWith('Bearer ') ? cabecalho.slice(7) : null;

if (!token) {
  res.status(401).json({ erro: 'Não autenticado' });
  return;
}

try {
  const dados = jwt.verify(token, process.env.JWT_SECRET as string, {
    algorithms: ['HS256'],
  });
  res.locals.user = dados;
  next();
} catch {
  res.status(401).json({ erro: 'Token inválido ou expirado' });
}
```

Ao verificar, **fixe o algoritmo esperado** (`algorithms: ['HS256']`). Assim o servidor não aceita um token que declare outro algoritmo, nem um sem assinatura.

Um efeito importante no nosso sistema: o `role` viria dentro do token, então promover ou rebaixar alguém só valeria quando o token expirasse. Para o papel valer na hora, seria preciso consultar o banco a cada requisição, e aí já se perdeu parte da vantagem do JWT.

### 23.7 Quando escolher cada um

- **Sessão com cookie:** aplicações web em que o front e a API são do mesmo time, como o nosso projeto. O logout e a mudança de papel valem na hora, e o `httpOnly` protege contra roubo por scripts.
- **JWT:** apps mobile, APIs consumidas por terceiros e sistemas com vários serviços que precisam validar o login sem consultar um banco central.

### 23.8 Mal-entendidos comuns

- JWT **não é mais seguro** que sessão: é uma troca de vantagens e riscos.
- JWT **não é criptografado**: qualquer pessoa lê os dados.
- Dá para guardar um JWT dentro de um cookie `httpOnly`. O que diferencia os dois modelos não é o transporte, e sim **quem guarda o estado**.
- Um token vazado vale até expirar. Por isso o tempo de vida curto é parte do desenho, não um detalhe.

## 24. Tratamento profissional de erros no frontend

No projeto, `fetch` foi centralizado em `frontend/src/services/api.ts`. Essa função sempre inclui
`credentials: "include"` e mantém o mesmo formato de headers para todas as chamadas.

Há duas situações diferentes:

1. **Erro de rede**: o servidor não respondeu, por exemplo `ERR_CONNECTION_REFUSED`. Nesse caso `fetch`
   lança `TypeError` e o front transforma isso em `ApiError` do tipo `"network"`.
2. **Resposta HTTP não OK**: o servidor respondeu, mas `response.ok` é `false`. Nesse caso o código
   lê o JSON quando ele existe e cria um `ApiError` do tipo `"http"` com o `status`.

A API responde neste formato:

```json
{ "erro": "Mensagem clara do problema" }
```

O `frontend/src/types/erro-api.ts` representa esse formato e contém o `isErroApi`, que valida o JSON
antes de usar `corpo.erro`. Isso evita confiar cegamente em dados externos.

```typescript
export type ErroApi = {
  erro: string;
};

export function isErroApi(value: unknown): value is ErroApi {
  return (
    typeof value === "object" &&
    value !== null &&
    "erro" in value &&
    typeof value.erro === "string"
  );
}
```

### Por que não criar um `lerErro` separado em cada serviço

Antes, `users.ts` tinha uma função própria de leitura de erro e `api.ts` tinha outra. Isso fazia
listas, cadastro e login interpretar respostas iguais de formas diferentes.

Agora os serviços usam a função compartilhada:

```typescript
if (!response.ok) {
  throw await lerErro(response);
}
```

Consequências práticas:

- a leitura do corpo é feita só em um lugar;
- respostas sem JSON ou com formato inesperado recebem `Erro HTTP 404`, por exemplo;
- respostas `204 No Content` continuam não chamando `response.json()`;
- cada camada sabe sua responsabilidade.

### Fluxo completo

```text
Componente
  -> chama serviço
  -> api() faz fetch
  -> erro de rede vira ApiError(network)
  -> resposta não OK vira ApiError(http, status)
  -> messageError() transforma em texto amigável
  -> React guarda o texto em estado e mostra na tela
```

No login, o contexto não usa mais `Promise<boolean>`. Ele lança um `ApiError` em caso de falha e
atualiza o usuário somente em caso de sucesso:

```typescript
const resposta = await api("/auth/login", {
  method: "POST",
  body: JSON.stringify({ email, senha }),
});

if (!resposta.ok) {
  throw await lerErro(resposta);
}
```

Isso permite distinguir credenciais inválidas, falha de rede e outros erros HTTP na tela.

### Regras importantes

- `fetch` não considera `404` ou `500` uma falha automaticamente: o código precisa conferir `response.ok`.
- Não use `alert()` para erros: mantenha a mensagem em estado React e associe ao formulário.
- Evite tratar qualquer `TypeError` como erro de servidor; `TypeError` pode representar outros bugs.
- Não mostre a implementação técnica para o usuário; use mensagens claras e acionáveis.
- APIs podem mudar: o front deve validar o formato retornado em runtime, não apenas declarar um tipo.
